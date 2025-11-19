import { Router } from 'express';
import ideasRouter from './ideas';
import connectionsRouter from './connections';
import incubatorsRouter from './incubators';
import vcFundsRouter from './vc-funds';

const router = Router();

// Mount all MindShare routes
router.use('/ideas', ideasRouter);
router.use('/connections', connectionsRouter);
router.use('/incubators', incubatorsRouter);
router.use('/vc-funds', vcFundsRouter);

export default router;
