import { Router } from "express";
import Stripe from "stripe";
import { stripe } from "./stripe";
import { prisma } from "../config/prisma";
import { planSchema } from "../validators/plan.validator";
const router = Router();
router.post("/", async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET!); }
  catch { return res.status(400).send("Webhook signature error"); }
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.userId && session.metadata?.plan) {
      await prisma.user.update({ where: { id: session.metadata.userId }, data: { plan: planSchema.parse(session.metadata.plan), searchesCount: 0 } });
    }
  }
  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    await prisma.user.updateMany({ where: { stripeCustomerId: subscription.customer as string }, data: { plan: "FREE", searchesCount: 0 } });
  }
  res.json({ received: true });
});
export default router;
