import { Plan } from "@prisma/client";
export const PLAN_LIMITS: Record<Plan, number> = { FREE: 3, BASIC: 50, PRO: 250, MASTER: 999999, PERSONALIZE: 999999 };
export function canSearch(plan: Plan, searchesCount: number) { return searchesCount < PLAN_LIMITS[plan]; }
