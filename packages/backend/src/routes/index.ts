import { Router } from 'express';
import { router as authRouter } from './auth.js';
import { router as healthRouter } from './health.js';
import { requireAuth } from '../middleware/auth.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);

// Placeholder routers for scaffolding
const notImplemented = () => (req: any, res: any) =>
  res.status(501).json({ error: 'Not implemented' });

const clients = Router();
clients.get('/', notImplemented());
apiRouter.use('/clients', requireAuth(), clients);

const products = Router();
products.get('/', notImplemented());
apiRouter.use('/products', requireAuth(), products);

const sales = Router();
sales.get('/', notImplemented());
apiRouter.use('/sales', requireAuth(), sales);

const sync = Router();
sync.get('/', notImplemented());
apiRouter.use('/sync', requireAuth(), sync);

const admin = Router();
admin.get('/', notImplemented());
apiRouter.use('/admin', requireAuth(), admin);
