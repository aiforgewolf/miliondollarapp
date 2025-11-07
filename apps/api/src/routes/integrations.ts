import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all integrations
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const integrations = await prisma.integration.findMany({
      where: { userId: req.userId },
      select: {
        id: true,
        type: true,
        name: true,
        enabled: true,
        settings: true,
        syncFrequency: true,
        lastSyncAt: true,
        lastSyncStatus: true,
        createdAt: true,
        updatedAt: true,
        // Don't send credentials
      },
    });

    res.json({ success: true, data: integrations });
  } catch (error) {
    next(error);
  }
});

// Create/update integration
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { type, name, credentials, settings } = req.body;

    const integration = await prisma.integration.create({
      data: {
        userId: req.userId,
        type,
        name,
        credentials, // Should be encrypted in production
        settings,
      },
    });

    res.status(201).json({ success: true, data: integration });
  } catch (error) {
    next(error);
  }
});

// Toggle integration
router.patch('/:id/toggle', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const integration = await prisma.integration.findFirst({
      where: { id, userId: req.userId },
    });

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    const updated = await prisma.integration.update({
      where: { id },
      data: { enabled: !integration.enabled },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
