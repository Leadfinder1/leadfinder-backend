import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
export interface AuthRequest extends Request { user?: { userId: string; role: "OWNER" | "USER"; }; }
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ error: "Token mancante" });
  try { req.user = jwt.verify(header.replace("Bearer ", ""), process.env.JWT_SECRET!) as AuthRequest["user"]; next(); }
  catch { res.status(401).json({ error: "Token scaduto o non valido" }); }
}
