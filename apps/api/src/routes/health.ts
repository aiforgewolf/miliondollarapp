import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get health summary
router.get('/summary', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get today's steps
    const stepsToday = await prisma.healthMetric.findFirst({
      where: {
        userId: req.userId,
        type: 'steps',
        timestamp: { gte: today },
      },
      orderBy: { timestamp: 'desc' },
    });

    // Get today's sleep
    const sleepToday = await prisma.sleepData.findFirst({
      where: {
        userId: req.userId,
        date: { gte: today },
      },
    });

    res.json({
      success: true,
      data: {
        today: {
          steps: stepsToday?.value || 0,
          sleep: sleepToday?.duration || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get health metrics
router.get('/metrics', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { type, from, to } = req.query;

    const metrics = await prisma.healthMetric.findMany({
      where: {
        userId: req.userId,
        ...(type && { type: type as string }),
        ...(from && to && {
          timestamp: {
            gte: new Date(from as string),
            lte: new Date(to as string),
          },
        }),
      },
      orderBy: { timestamp: 'desc' },
    });

    res.json({ success: true, data: metrics });
  } catch (error) {
    next(error);
  }
});

export default router;
