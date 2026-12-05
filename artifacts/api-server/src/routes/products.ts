import {
  CreateProductBody,
  CreateProductResponse,
  DeleteProductParams,
  GetProductParams,
  GetProductResponse,
  ListAdminProductsResponse,
  ListProductsQueryParams,
  ListProductsResponse,
  UpdateProductBody,
  UpdateProductParams,
  UpdateProductResponse,
} from "@workspace/api-zod";
import { db, productsTable } from "@workspace/db";
import { and, desc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { requireStoreAdmin } from "../middlewares/storeAdmin";

const router: IRouter = Router();

function imagesAreAllowed(images: string[]): boolean {
  return images.every((image) => {
    if (/^\/objects\/uploads\/[A-Za-z0-9-]+$/.test(image)) return true;
    try {
      return new URL(image).protocol === "https:";
    } catch {
      return false;
    }
  });
}

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid product filters." });
    return;
  }

  const category = parsed.data.category;
  const products = await db
    .select()
    .from(productsTable)
    .where(
      category
        ? and(
            eq(productsTable.isActive, true),
            eq(productsTable.category, category),
          )
        : eq(productsTable.isActive, true),
    )
    .orderBy(desc(productsTable.createdAt));

  res.json(ListProductsResponse.parse(products));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid product id." });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(
      and(
        eq(productsTable.id, params.data.id),
        eq(productsTable.isActive, true),
      ),
    );

  if (!product) {
    res.status(404).json({ error: "Product not found." });
    return;
  }

  res.json(GetProductResponse.parse(product));
});

router.get(
  "/admin/products",
  requireStoreAdmin,
  async (_req, res): Promise<void> => {
    const products = await db
      .select()
      .from(productsTable)
      .orderBy(desc(productsTable.createdAt));
    res.json(ListAdminProductsResponse.parse(products));
  },
);

router.post(
  "/admin/products",
  requireStoreAdmin,
  async (req, res): Promise<void> => {
    const parsed = CreateProductBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Check the product details and try again." });
      return;
    }
    if (!imagesAreAllowed(parsed.data.images)) {
      res.status(400).json({ error: "Product images must use HTTPS URLs or uploaded image paths." });
      return;
    }

    const [product] = await db
      .insert(productsTable)
      .values(parsed.data)
      .returning();
    res.status(201).json(CreateProductResponse.parse(product));
  },
);

router.patch(
  "/admin/products/:id",
  requireStoreAdmin,
  async (req, res): Promise<void> => {
    const params = UpdateProductParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid product id." });
      return;
    }

    const parsed = UpdateProductBody.safeParse(req.body);
    if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
      res.status(400).json({ error: "Provide at least one valid product field." });
      return;
    }
    if (parsed.data.images && !imagesAreAllowed(parsed.data.images)) {
      res.status(400).json({ error: "Product images must use HTTPS URLs or uploaded image paths." });
      return;
    }

    const [product] = await db
      .update(productsTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(productsTable.id, params.data.id))
      .returning();

    if (!product) {
      res.status(404).json({ error: "Product not found." });
      return;
    }

    res.json(UpdateProductResponse.parse(product));
  },
);

router.delete(
  "/admin/products/:id",
  requireStoreAdmin,
  async (req, res): Promise<void> => {
    const params = DeleteProductParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: "Invalid product id." });
      return;
    }

    const [product] = await db
      .delete(productsTable)
      .where(eq(productsTable.id, params.data.id))
      .returning({ id: productsTable.id });

    if (!product) {
      res.status(404).json({ error: "Product not found." });
      return;
    }

    res.sendStatus(204);
  },
);

export default router;
