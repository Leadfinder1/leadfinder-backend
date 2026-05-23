import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";
export function ownerMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== "OWNER") return res.status(403).json({ error: "Accesso solo owner" });
  next();
}
