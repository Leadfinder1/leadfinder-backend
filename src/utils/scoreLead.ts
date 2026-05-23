export function scoreLead(input: { website?: string | null; phone?: string | null; rating?: number | null; reviews?: number | null; }) {
  let score = 0;
  if (!input.website) score += 45;
  if (input.phone) score += 15;
  if ((input.rating || 0) >= 4.3) score += 20;
  if ((input.reviews || 0) >= 30) score += 20;
  const tag = score >= 75 ? "ALTA" : score >= 45 ? "MEDIA" : "BASSA";
  return { score, tag };
}
