import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import { CreateIdeaSchema, UpdateIdeaSchema } from '@humanos/types';

const router = Router();

// Get ideas feed
router.get('/feed', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const {
      category,
      tags,
      sortBy = 'recent',
      limit = 20,
      offset = 0,
      search
    } = req.query;

    const where: any = {
      status: 'active',
      visibility: 'public',
    };

    if (category) {
      where.category = category;
    }

    if (tags) {
      const tagArray = typeof tags === 'string' ? tags.split(',') : tags;
      where.tags = { hasSome: tagArray };
    }

    if (search) {
      where.content = { contains: search as string, mode: 'insensitive' };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'popular') {
      orderBy = { likesCount: 'desc' };
    } else if (sortBy === 'trending') {
      // Trending = high engagement in recent time
      orderBy = [
        { likesCount: 'desc' },
        { commentsCount: 'desc' },
        { createdAt: 'desc' },
      ];
    }

    const ideas = await prisma.idea.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy,
      take: Number(limit),
      skip: Number(offset),
    });

    // Check if user has liked each idea
    const ideaIds = ideas.map(idea => idea.id);
    const userLikes = await prisma.ideaLike.findMany({
      where: {
        userId: req.userId,
        ideaId: { in: ideaIds },
      },
      select: { ideaId: true },
    });

    const likedIdeaIds = new Set(userLikes.map(like => like.ideaId));

    const ideasWithUserData = ideas.map(idea => ({
      ...idea,
      hasLiked: likedIdeaIds.has(idea.id),
    }));

    res.json({ success: true, data: ideasWithUserData });
  } catch (error) {
    next(error);
  }
});

// Get user's own ideas
router.get('/my-ideas', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    const ideas = await prisma.idea.findMany({
      where: {
        userId: req.userId,
        ...(status && { status: status as string }),
      },
      include: {
        _count: {
          select: {
            likes: true,
            comments: true,
            matchesFrom: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: ideas });
  } catch (error) {
    next(error);
  }
});

// Get single idea
router.get('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const idea = await prisma.idea.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    if (!idea) {
      throw new AppError('Idea not found', 404);
    }

    // Check if user has access
    if (idea.visibility === 'private' && idea.userId !== req.userId) {
      throw new AppError('Access denied', 403);
    }

    // Check if user has liked
    const hasLiked = await prisma.ideaLike.findFirst({
      where: { ideaId: id, userId: req.userId },
    });

    // Increment view count (not for own ideas)
    if (idea.userId !== req.userId) {
      await prisma.idea.update({
        where: { id },
        data: { viewsCount: { increment: 1 } },
      });
    }

    res.json({
      success: true,
      data: {
        ...idea,
        hasLiked: !!hasLiked,
      }
    });
  } catch (error) {
    next(error);
  }
});

// Create idea
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validatedData = CreateIdeaSchema.parse(req.body);

    // Validate content length
    if (validatedData.content.length > 200) {
      throw new AppError('Idea must be 200 characters or less', 400);
    }

    const idea = await prisma.idea.create({
      data: {
        ...validatedData,
        userId: req.userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // TODO: Trigger AI analysis for embeddings and matching
    // This would be done asynchronously

    res.status(201).json({ success: true, data: idea });
  } catch (error) {
    next(error);
  }
});

// Update idea
router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const validatedData = UpdateIdeaSchema.parse(req.body);

    // Verify ownership
    const existing = await prisma.idea.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Idea not found or access denied', 404);
    }

    // Validate content length if provided
    if (validatedData.content && validatedData.content.length > 200) {
      throw new AppError('Idea must be 200 characters or less', 400);
    }

    const idea = await prisma.idea.update({
      where: { id },
      data: validatedData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.json({ success: true, data: idea });
  } catch (error) {
    next(error);
  }
});

// Delete idea
router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const existing = await prisma.idea.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Idea not found or access denied', 404);
    }

    await prisma.idea.delete({ where: { id } });

    res.json({ success: true, message: 'Idea deleted' });
  } catch (error) {
    next(error);
  }
});

// Like/Unlike idea
router.post('/:id/like', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const idea = await prisma.idea.findUnique({ where: { id } });
    if (!idea) {
      throw new AppError('Idea not found', 404);
    }

    // Check if already liked
    const existingLike = await prisma.ideaLike.findFirst({
      where: { ideaId: id, userId: req.userId },
    });

    if (existingLike) {
      // Unlike
      await prisma.ideaLike.delete({ where: { id: existingLike.id } });
      await prisma.idea.update({
        where: { id },
        data: { likesCount: { decrement: 1 } },
      });
      res.json({ success: true, message: 'Idea unliked', liked: false });
    } else {
      // Like
      await prisma.ideaLike.create({
        data: { ideaId: id, userId: req.userId },
      });
      await prisma.idea.update({
        where: { id },
        data: { likesCount: { increment: 1 } },
      });
      res.json({ success: true, message: 'Idea liked', liked: true });
    }
  } catch (error) {
    next(error);
  }
});

// Comment on idea
router.post('/:id/comments', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || content.length === 0) {
      throw new AppError('Comment content is required', 400);
    }

    if (content.length > 500) {
      throw new AppError('Comment must be 500 characters or less', 400);
    }

    const idea = await prisma.idea.findUnique({ where: { id } });
    if (!idea) {
      throw new AppError('Idea not found', 404);
    }

    const comment = await prisma.ideaComment.create({
      data: {
        ideaId: id,
        userId: req.userId,
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Increment comment count
    await prisma.idea.update({
      where: { id },
      data: { commentsCount: { increment: 1 } },
    });

    res.status(201).json({ success: true, data: comment });
  } catch (error) {
    next(error);
  }
});

// Get idea matches
router.get('/:id/matches', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    // Verify idea exists and user has access
    const idea = await prisma.idea.findFirst({
      where: { id, userId: req.userId },
    });

    if (!idea) {
      throw new AppError('Idea not found or access denied', 404);
    }

    const matches = await prisma.ideaMatch.findMany({
      where: {
        OR: [
          { fromIdeaId: id },
          { toIdeaId: id },
        ],
      },
      include: {
        fromIdea: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
        toIdea: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
      },
      orderBy: { similarityScore: 'desc' },
    });

    res.json({ success: true, data: matches });
  } catch (error) {
    next(error);
  }
});

export default router;
