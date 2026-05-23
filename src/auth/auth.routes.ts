import { Router } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { createAccessToken, createRefreshToken, hashToken, compareToken } from "../utils/tokens";
const router = Router();
const registerSchema = z.object({ email: z.string().email().toLowerCase(), password: z.string().min(8).max(100), fullName: z.string().min(2).max(80).optional() });
const loginSchema = registerSchema.omit({ fullName: true });
async function issueTokens(userId: string, role: string) {
  const accessToken = createAccessToken(userId, role);
  const refreshToken = createRefreshToken();
  await prisma.refreshToken.create({ data: { userId, tokenHash: await hashToken(refreshToken), expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) } });
  return { accessToken, refreshToken };
}
router.post("/register", async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) return res.status(409).json({ error: "Email già registrata" });
    const role = data.email === process.env.OWNER_EMAIL?.toLowerCase() ? "OWNER" : "USER";
    const user = await prisma.user.create({ data: { email: data.email, password: await bcrypt.hash(data.password, 12), fullName: data.fullName, role }, select: { id: true, email: true, fullName: true, role: true, plan: true } });
    res.json({ user, ...(await issueTokens(user.id, user.role)) });
  } catch { res.status(400).json({ error: "Registrazione non valida" }); }
});
router.post("/login", async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !(await bcrypt.compare(data.password, user.password))) return res.status(401).json({ error: "Credenziali non valide" });
    res.json({ user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, plan: user.plan }, ...(await issueTokens(user.id, user.role)) });
  } catch { res.status(400).json({ error: "Login non valido" }); }
});
router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = z.object({ refreshToken: z.string().min(20) }).parse(req.body);
    const tokens = await prisma.refreshToken.findMany({ where: { revoked: false, expiresAt: { gt: new Date() } }, include: { user: true } });
    for (const stored of tokens) {
      if (!(await compareToken(refreshToken, stored.tokenHash))) continue;
      await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });
      return res.json({ user: { id: stored.user.id, email: stored.user.email, fullName: stored.user.fullName, role: stored.user.role, plan: stored.user.plan }, ...(await issueTokens(stored.user.id, stored.user.role)) });
    }
    return res.status(401).json({ error: "Refresh token non valido" });
  } catch { res.status(400).json({ error: "Refresh non valido" }); }
});
router.post("/logout", async (req, res) => { res.json({ ok: true }); });
export default router;
