import { sql } from "drizzle-orm";
import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const productCategoryEnum = pgEnum("mobi_product_category", [
  "shoes",
  "caps",
  "apparel",
  "accessories",
]);

export const productsTable = pgTable("mobi_store_products", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priceRwf: integer("price_rwf").notNull(),
  category: productCategoryEnum("category").notNull(),
  sizes: text("sizes")
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
  colors: text("colors")
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
  images: text("images")
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
  stock: integer("stock"),
  isNew: boolean("is_new").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;
