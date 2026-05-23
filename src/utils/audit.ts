import { prisma } from "../config/prisma";
export async function auditLog(input: { actorId?: string; action: string; targetId?: string; metadata?: Record<string, unknown>; }) {
  await prisma.auditLog.create({ data: { actorId: input.actorId, action: input.action, targetId: input.targetId, metadata: input.metadata || {} } });
}
