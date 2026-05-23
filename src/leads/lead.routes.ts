import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth.middleware";
import { searchPlaces } from "../google/google.service";
import { scoreLead } from "../utils/scoreLead";
import { canSearch } from "../utils/planLimits";
const router = Router();
const searchSchema = z.object({ category: z.string().min(2).max(80), city: z.string().min(2).max(80), saveName: z.string().min(2).max(80) });
router.post("/search", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const data = searchSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) return res.status(404).json({ error: "Utente non trovato" });
    if (!canSearch(user.plan, user.searchesCount)) return res.status(403).json({ error: "Limite piano raggiunto. Effettua upgrade." });
    const places = await searchPlaces(data.category, data.city);
    const withoutWebsite = places.filter((p: any) => !p.websiteUri);
    const search = await prisma.search.create({ data: { userId: user.id, name: data.saveName, category: data.category, city: data.city } });
    const leads = await Promise.all(withoutWebsite.map((place: any) => {
      const rating = place.rating || null, reviews = place.userRatingCount || 0, phone = place.nationalPhoneNumber || null, website = place.websiteUri || null;
      const result = scoreLead({ website, phone, rating, reviews });
      return prisma.lead.create({ data: { searchId: search.id, businessName: place.displayName?.text || "Nome non disponibile", address: place.formattedAddress || null, phone, website, placeId: place.id, mapsUrl: place.googleMapsUri || null, rating, reviews, opportunity: result.score, opportunityTag: result.tag, aiMessage: `Ciao, ho notato che la vostra attività ha ottime potenzialità ma non risulta avere un sito web professionale. Un sito moderno può portarvi più richieste, più fiducia e più clienti locali. Mi piacerebbe mostrarvi una soluzione semplice e concreta per migliorare la vostra presenza online.` } });
    }));
    await prisma.user.update({ where: { id: user.id }, data: { searchesCount: { increment: 1 } } });
    res.json({ searchId: search.id, totalFound: leads.length, leads });
  } catch { res.status(400).json({ error: "Ricerca non valida" }); }
});
router.get("/saved", authMiddleware, async (req: AuthRequest, res) => {
  const searches = await prisma.search.findMany({ where: { userId: req.user!.userId }, include: { leads: true }, orderBy: { createdAt: "desc" } });
  res.json(searches);
});
export default router;
