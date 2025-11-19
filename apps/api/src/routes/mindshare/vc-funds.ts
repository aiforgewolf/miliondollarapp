import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';

const router = Router();

// Get all active VC funds
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { focusArea, stage, verified } = req.query;

    const where: any = {
      isActive: true,
    };

    if (verified === 'true') {
      where.isVerified = true;
    }

    if (focusArea) {
      where.focusAreas = { has: focusArea as string };
    }

    if (stage) {
      where.stage = stage as string;
    }

    const vcFunds = await prisma.vCFund.findMany({
      where,
      orderBy: [
        { isVerified: 'desc' },
        { name: 'asc' },
      ],
    });

    res.json({ success: true, data: vcFunds });
  } catch (error) {
    next(error);
  }
});

// Get single VC fund
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const vcFund = await prisma.vCFund.findUnique({
      where: { id },
    });

    if (!vcFund) {
      throw new AppError('VC fund not found', 404);
    }

    res.json({ success: true, data: vcFund });
  } catch (error) {
    next(error);
  }
});

// Get user's VC interests/connections
router.get('/my/interests', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    const interests = await prisma.vCInterest.findMany({
      where: {
        userId: req.userId,
        ...(status && { status: status as string }),
      },
      include: {
        vcFund: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: interests });
  } catch (error) {
    next(error);
  }
});

// Express interest to VC fund
router.post('/:vcFundId/express-interest', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { vcFundId } = req.params;
    const { ideaId, message } = req.body;

    // Verify VC fund exists
    const vcFund = await prisma.vCFund.findUnique({
      where: { id: vcFundId },
    });

    if (!vcFund) {
      throw new AppError('VC fund not found', 404);
    }

    if (!vcFund.isActive) {
      throw new AppError('VC fund is not currently accepting submissions', 400);
    }

    // If ideaId provided, verify it belongs to user
    if (ideaId) {
      const idea = await prisma.idea.findFirst({
        where: {
          id: ideaId,
          userId: req.userId,
        },
      });

      if (!idea) {
        throw new AppError('Idea not found or access denied', 404);
      }
    }

    // Check if interest already exists
    const existingInterest = await prisma.vCInterest.findFirst({
      where: {
        vcFundId,
        userId: req.userId,
        ...(ideaId && { ideaId }),
      },
    });

    if (existingInterest) {
      throw new AppError('Interest already expressed', 400);
    }

    const interest = await prisma.vCInterest.create({
      data: {
        vcFundId,
        userId: req.userId,
        ideaId,
        message,
        status: 'interested',
      },
      include: {
        vcFund: true,
      },
    });

    // TODO: Send notification to VC fund
    // TODO: Send confirmation email to user

    res.status(201).json({
      success: true,
      data: interest,
      message: 'Interest expressed. The VC fund will review your submission.',
    });
  } catch (error) {
    next(error);
  }
});

// Update VC interest status
router.patch('/interests/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { status, metadata } = req.body;

    const interest = await prisma.vCInterest.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!interest) {
      throw new AppError('Interest not found', 404);
    }

    const validStatuses = ['interested', 'meeting_scheduled', 'passed', 'invested'];
    if (status && !validStatuses.includes(status)) {
      throw new AppError('Invalid status', 400);
    }

    const updatedInterest = await prisma.vCInterest.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(metadata && { metadata }),
      },
      include: {
        vcFund: true,
      },
    });

    res.json({ success: true, data: updatedInterest });
  } catch (error) {
    next(error);
  }
});

// Get recommended VC funds based on user's ideas
router.get('/recommendations/for-me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    // Get user's ideas with categories
    const userIdeas = await prisma.idea.findMany({
      where: {
        userId: req.userId,
        status: 'active',
      },
      select: {
        category: true,
        aiCategory: true,
      },
    });

    // Extract unique categories
    const categories = new Set<string>();
    userIdeas.forEach(idea => {
      if (idea.category) categories.add(idea.category);
      if (idea.aiCategory) categories.add(idea.aiCategory);
    });

    const categoryArray = Array.from(categories);

    // Find VC funds that match these categories
    const recommendedFunds = await prisma.vCFund.findMany({
      where: {
        isActive: true,
        focusAreas: {
          hasSome: categoryArray,
        },
      },
      orderBy: [
        { isVerified: 'desc' },
        { name: 'asc' },
      ],
      take: 10,
    });

    // Check which funds user has already expressed interest in
    const userInterests = await prisma.vCInterest.findMany({
      where: {
        userId: req.userId,
        vcFundId: { in: recommendedFunds.map(f => f.id) },
      },
      select: { vcFundId: true },
    });

    const interestedFundIds = new Set(userInterests.map(i => i.vcFundId));

    const fundsWithInterestStatus = recommendedFunds.map(fund => ({
      ...fund,
      hasExpressedInterest: interestedFundIds.has(fund.id),
    }));

    res.json({
      success: true,
      data: fundsWithInterestStatus,
      matchedCategories: categoryArray,
    });
  } catch (error) {
    next(error);
  }
});

// Search VC funds
router.get('/search', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { query } = req.query;

    if (!query) {
      throw new AppError('Search query is required', 400);
    }

    const vcFunds = await prisma.vCFund.findMany({
      where: {
        isActive: true,
        OR: [
          {
            name: {
              contains: query as string,
              mode: 'insensitive',
            },
          },
          {
            description: {
              contains: query as string,
              mode: 'insensitive',
            },
          },
        ],
      },
      orderBy: [
        { isVerified: 'desc' },
        { name: 'asc' },
      ],
      take: 20,
    });

    res.json({ success: true, data: vcFunds });
  } catch (error) {
    next(error);
  }
});

export default router;
