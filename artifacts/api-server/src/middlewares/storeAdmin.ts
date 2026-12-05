import { type NextFunction, type Request, type Response } from "express";

export function requireStoreAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Sign in to manage the store." });
    return;
  }

  const configuredAdminEmail = process.env.MOBI_STORE_ADMIN_EMAIL
    ?.trim()
    .toLowerCase();

  if (!configuredAdminEmail) {
    res
      .status(403)
      .json({ error: "Store admin access has not been configured." });
    return;
  }

  if (req.user.email?.trim().toLowerCase() !== configuredAdminEmail) {
    res.status(403).json({ error: "Store owner access is required." });
    return;
  }

  next();
}
