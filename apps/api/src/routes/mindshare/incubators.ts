import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import { CreateIncubatorSessionSchema, INCUBATOR_PRICING } from '@humanos/types';

const router = Router();

// Get incubator pricing
router.get('/pricing', async (req, res, next) => {
  try {
    res.json({ success: true, data: INCUBATOR_PRICING });
  } catch (error) {
    next(error);
  }
});

// Get user's incubator sessions
router.get('/sessions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    const sessions = await prisma.incubatorSession.findMany({
      where: {
        userId: req.userId,
        ...(status && { status: status as string }),
      },
      include: {
        ideas: {
          include: {
            idea: {
              select: {
                id: true,
                content: true,
                category: true,
                tags: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
});

// Get single incubator session
router.get('/sessions/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const session = await prisma.incubatorSession.findFirst({
      where: {
        id,
        userId: req.userId,
      },
      include: {
        ideas: {
          include: {
            idea: true,
          },
        },
      },
    });

    if (!session) {
      throw new AppError('Incubator session not found', 404);
    }

    res.json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
});

// Create incubator session
router.post('/sessions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validatedData = CreateIncubatorSessionSchema.parse(req.body);

    // Validate plan and idea count
    const pricing = INCUBATOR_PRICING[validatedData.plan];
    if (!pricing) {
      throw new AppError('Invalid plan', 400);
    }

    if (validatedData.ideaIds.length > pricing.maxIdeas) {
      throw new AppError(
        `Plan ${validatedData.plan} allows maximum ${pricing.maxIdeas} idea(s)`,
        400
      );
    }

    // Verify all ideas exist and belong to user
    const ideas = await prisma.idea.findMany({
      where: {
        id: { in: validatedData.ideaIds },
        userId: req.userId,
      },
    });

    if (ideas.length !== validatedData.ideaIds.length) {
      throw new AppError('Some ideas not found or access denied', 404);
    }

    // Create session
    const session = await prisma.incubatorSession.create({
      data: {
        userId: req.userId,
        name: validatedData.name,
        description: validatedData.description,
        plan: validatedData.plan,
        price: pricing.price,
        currency: 'USD',
        isPaid: false, // Will be updated after payment
        status: 'active',
      },
    });

    // Link ideas to session
    await prisma.incubatorIdea.createMany({
      data: validatedData.ideaIds.map(ideaId => ({
        incubatorSessionId: session.id,
        ideaId,
      })),
    });

    // TODO: Integrate payment processing (Stripe)
    // TODO: Trigger AI analysis after payment confirmation

    const fullSession = await prisma.incubatorSession.findUnique({
      where: { id: session.id },
      include: {
        ideas: {
          include: {
            idea: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: fullSession,
      message: 'Incubator session created. Please proceed to payment.',
    });
  } catch (error) {
    next(error);
  }
});

// Process payment and start incubator (webhook endpoint)
router.post('/sessions/:id/confirm-payment', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const session = await prisma.incubatorSession.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.isPaid) {
      throw new AppError('Session already paid', 400);
    }

    // TODO: Verify payment with Stripe
    // For now, we'll mark as paid (in production, this would be done via webhook)

    await prisma.incubatorSession.update({
      where: { id },
      data: { isPaid: true },
    });

    // TODO: Trigger AI analysis
    // This should call the AI engine to analyze all ideas in the session

    res.json({
      success: true,
      message: 'Payment confirmed. AI analysis will begin shortly.',
    });
  } catch (error) {
    next(error);
  }
});

// Get AI analysis results for an idea in incubator
router.get('/sessions/:sessionId/ideas/:ideaId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { sessionId, ideaId } = req.params;

    // Verify session ownership
    const session = await prisma.incubatorSession.findFirst({
      where: {
        id: sessionId,
        userId: req.userId,
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    const incubatorIdea = await prisma.incubatorIdea.findFirst({
      where: {
        incubatorSessionId: sessionId,
        ideaId,
      },
      include: {
        idea: true,
      },
    });

    if (!incubatorIdea) {
      throw new AppError('Idea not found in this session', 404);
    }

    res.json({ success: true, data: incubatorIdea });
  } catch (error) {
    next(error);
  }
});

// Complete incubator session
router.post('/sessions/:id/complete', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const session = await prisma.incubatorSession.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    if (session.status === 'completed') {
      throw new AppError('Session already completed', 400);
    }

    const updatedSession = await prisma.incubatorSession.update({
      where: { id },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
      include: {
        ideas: {
          include: {
            idea: true,
          },
        },
      },
    });

    res.json({ success: true, data: updatedSession });
  } catch (error) {
    next(error);
  }
});

// Archive incubator session
router.delete('/sessions/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const session = await prisma.incubatorSession.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!session) {
      throw new AppError('Session not found', 404);
    }

    await prisma.incubatorSession.update({
      where: { id },
      data: { status: 'archived' },
    });

    res.json({ success: true, message: 'Session archived' });
  } catch (error) {
    next(error);
  }
});

export default router;
