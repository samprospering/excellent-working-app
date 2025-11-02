import type { Request, Response, NextFunction } from 'express';
import { parseBearerToken, verifyAccessToken } from '../lib/jwt.js';
import { prisma } from '../prismaClient.js';

export interface AuthenticatedRequest extends Request {
  user?: { id: string; clientId?: string; role?: string };
}

export function requireAuth() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const token = parseBearerToken(req.headers.authorization);
      if (!token) return res.status(401).json({ error: 'Missing Authorization header' });

      const payload = verifyAccessToken(token);
      const userId = payload.sub as string;
      if (!userId) return res.status(401).json({ error: 'Invalid token' });

      req.user = { id: userId, clientId: (payload as any).clientId, role: (payload as any).role };
      res.locals.userId = userId;

      // Best-effort: set session-local user id for RLS policies
      try {
        await prisma.$executeRaw`SELECT set_config('app.user_id', ${userId}, true)`;
      } catch {}

      return next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
}
