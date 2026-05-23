import { Router } from "express";
import { prisma } from "../config/prisma";
import { stripe } from "./stripe";
import { authMiddleware, AuthRequest } from "../middleware/auth.middleware";
const router = Router();
const PRICE_MAP: Record<string, string | undefined> = {
  BASIC_MONTHLY: process.env.STRIPE_BASIC_MONTHLY, BASIC_YEARLY: process.env.STRIPE_BASIC_YEARLY,
  PRO_MONTHLY: process.env.STRIPE_PRO_MONTHLY, PRO_YEARLY: process.env.STRIPE_PRO_YEARLY,
  MASTER_MONTHLY: process.env.STRIPE_MASTER_MONTHLY, MASTER_YEARLY: process.env.STRIPE_MASTER_YEARLY
};
router.post("/checkout", authMiddleware, async (req: AuthRequest, res) => {
  const key = `${req.body.plan}_${req.body.billingCycle}`.toUpperCase();
  const priceId = PRICE_MAP[key];
  if (!priceId) return res.status(400).json({ error: "Piano non valido" });
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!user) return res.status(404).json({ error: "Utente non trovato" });
  let customerId = user.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, metadata: { userId: user.id } });
    customerId = customer.id;
    await prisma.user.update({ where: { id: user.id }, data: { stripeCustomerId: customerId } });
  }
  const session = await stripe.checkout.sessions.create({ mode: "subscription", customer: customerId, line_items: [{ price: priceId, quantity: 1 }], success_url: `${process.env.APP_URL}/success`, cancel_url: `${process.env.APP_URL}/cancel`, metadata: { userId: user.id, plan: req.body.plan } });
  res.json({ url: session.url });
});
router.get("/discord", authMiddleware, (_, res) => res.json({ url: process.env.DISCORD_INVITE }));
export default router;
