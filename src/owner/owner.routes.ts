import { Router } from "express";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth.middleware";
import { ownerMiddleware } from "../middleware/owner.middleware";
import { planSchema } from "../validators/plan.validator";
import { auditLog } from "../utils/audit";
const router = Router();
router.get("/users", authMiddleware, ownerMiddleware, async (_, res) => {
  const users = await prisma.user.findMany({ select: { id: true, email: true, fullName: true, role: true, plan: true, searchesCount: true, createdAt: true }, orderBy: { createdAt: "desc" } });
  res.json(users);
});
router.patch("/users/:id/plan", authMiddleware, ownerMiddleware, async (req: AuthRequest, res) => {
  try {
    const plan = planSchema.parse(req.body.plan);
    const user = await prisma.user.update({ where: { id: req.params.id }, data: { plan } });
    await auditLog({ actorId: req.user!.userId, action: "OWNER_CHANGE_PLAN", targetId: user.id, metadata: { plan } });
    res.json({ id: user.id, email: user.email, plan: user.plan });
  } catch { res.status(400).json({ error: "Piano non valido" }); }
});
router.get("/audit", authMiddleware, ownerMiddleware, async (_, res) => {
  res.json(await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 }));
});
export default router;
