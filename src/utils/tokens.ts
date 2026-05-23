import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
export function createAccessToken(userId: string, role: string) {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET!, { expiresIn: "15m" });
}
export function createRefreshToken() { return crypto.randomBytes(64).toString("hex"); }
export async function hashToken(token: string) { return bcrypt.hash(token, 12); }
export async function compareToken(token: string, hash: string) { return bcrypt.compare(token, hash); }
