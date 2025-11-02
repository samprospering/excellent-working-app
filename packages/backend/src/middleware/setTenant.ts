import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../prismaClient.js';

export function withTenant() {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Prefer explicit header; fallback to value set by auth token
    const headerClientId = (req.headers['x-client-id'] as string | undefined)?.trim();
    const tokenClientId = (res.locals?.userId && (req as any).user?.clientId) || undefined;
    const clientId = headerClientId || tokenClientId;

    if (clientId) {
      res.locals.clientId = clientId;
      try {
        await prisma.$executeRaw`SELECT set_config('app.client_id', ${clientId}, true)`;
      } catch {}
    }
    next();
  };
}
