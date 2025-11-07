import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get AI decisions/recommendations
router.get('/decisions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const decisions = await prisma.aIDecision.findMany({
      where: {
        userId: req.userId,
        expiresAt: { gt: new Date() },
        acceptedAt: null,
        rejectedAt: null,
      },
      orderBy: [
        { urgency: 'desc' },
        { confidence: 'desc' },
      ],
      take: 10,
    });

    res.json({ success: true, data: decisions });
  } catch (error) {
    next(error);
  }
});

// Accept AI decision
router.post('/decisions/:id/accept', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const decision = await prisma.aIDecision.update({
      where: { id },
      data: { acceptedAt: new Date() },
    });

    res.json({ success: true, data: decision });
  } catch (error) {
    next(error);
  }
});

// Reject AI decision
router.post('/decisions/:id/reject', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const decision = await prisma.aIDecision.update({
      where: { id },
      data: { rejectedAt: new Date() },
    });

    res.json({ success: true, data: decision });
  } catch (error) {
    next(error);
  }
});

// Get goals
router.get('/goals', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const goals = await prisma.goal.findMany({
      where: {
        userId: req.userId,
        status: 'active',
      },
      orderBy: { priority: 'desc' },
    });

    res.json({ success: true, data: goals });
  } catch (error) {
    next(error);
  }
});

export default router;
