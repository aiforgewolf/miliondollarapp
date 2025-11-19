import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { AppError } from '../../middleware/error-handler';
import { CreateConnectionSchema, UpdateConnectionSchema } from '@humanos/types';

const router = Router();

// Get user's connections
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status, type } = req.query;

    const where: any = {
      OR: [
        { fromUserId: req.userId },
        { toUserId: req.userId },
      ],
    };

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const connections = await prisma.connection.findMany({
      where,
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Mark which connections are incoming vs outgoing
    const connectionsWithDirection = connections.map(conn => ({
      ...conn,
      isIncoming: conn.toUserId === req.userId,
      isOutgoing: conn.fromUserId === req.userId,
    }));

    res.json({ success: true, data: connectionsWithDirection });
  } catch (error) {
    next(error);
  }
});

// Get pending connection requests
router.get('/pending', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const pendingRequests = await prisma.connection.findMany({
      where: {
        toUserId: req.userId,
        status: 'pending',
      },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: pendingRequests });
  } catch (error) {
    next(error);
  }
});

// Create connection request
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const validatedData = CreateConnectionSchema.parse(req.body);

    // Prevent self-connection
    if (validatedData.toUserId === req.userId) {
      throw new AppError('Cannot connect with yourself', 400);
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: validatedData.toUserId },
    });

    if (!targetUser) {
      throw new AppError('User not found', 404);
    }

    // Check if connection already exists
    const existingConnection = await prisma.connection.findFirst({
      where: {
        OR: [
          {
            fromUserId: req.userId,
            toUserId: validatedData.toUserId,
            type: validatedData.type,
          },
          {
            fromUserId: validatedData.toUserId,
            toUserId: req.userId,
            type: validatedData.type,
          },
        ],
      },
    });

    if (existingConnection) {
      throw new AppError('Connection request already exists', 400);
    }

    const connection = await prisma.connection.create({
      data: {
        fromUserId: req.userId,
        toUserId: validatedData.toUserId,
        type: validatedData.type,
        message: validatedData.message,
        metadata: validatedData.metadata,
      },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.status(201).json({ success: true, data: connection });
  } catch (error) {
    next(error);
  }
});

// Update connection (accept/reject)
router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const validatedData = UpdateConnectionSchema.parse(req.body);

    // Find the connection
    const connection = await prisma.connection.findUnique({
      where: { id },
    });

    if (!connection) {
      throw new AppError('Connection not found', 404);
    }

    // Only the recipient can accept/reject
    if (connection.toUserId !== req.userId) {
      throw new AppError('Only the recipient can respond to this request', 403);
    }

    if (connection.status !== 'pending') {
      throw new AppError('Connection request has already been processed', 400);
    }

    const updatedConnection = await prisma.connection.update({
      where: { id },
      data: {
        status: validatedData.status,
        ...(validatedData.status === 'accepted' && { acceptedAt: new Date() }),
        ...(validatedData.status === 'rejected' && { rejectedAt: new Date() }),
      },
      include: {
        fromUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        toUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    res.json({ success: true, data: updatedConnection });
  } catch (error) {
    next(error);
  }
});

// Delete connection
router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const connection = await prisma.connection.findUnique({
      where: { id },
    });

    if (!connection) {
      throw new AppError('Connection not found', 404);
    }

    // Only participants can delete
    if (connection.fromUserId !== req.userId && connection.toUserId !== req.userId) {
      throw new AppError('Access denied', 403);
    }

    await prisma.connection.delete({ where: { id } });

    res.json({ success: true, message: 'Connection removed' });
  } catch (error) {
    next(error);
  }
});

// Get suggested connections based on idea matches
router.get('/suggestions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    // Get user's ideas
    const userIdeas = await prisma.idea.findMany({
      where: { userId: req.userId },
      select: { id: true },
    });

    const userIdeaIds = userIdeas.map(idea => idea.id);

    // Find matches with high similarity scores
    const matches = await prisma.ideaMatch.findMany({
      where: {
        OR: [
          { fromIdeaId: { in: userIdeaIds } },
          { toIdeaId: { in: userIdeaIds } },
        ],
        similarityScore: { gte: 0.7 }, // High similarity threshold
        canCollaborate: true,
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
      take: 10,
    });

    // Extract unique users (excluding self)
    const suggestedUsers = new Map();

    matches.forEach(match => {
      const otherUser = match.fromIdea.userId === req.userId
        ? match.toIdea.user
        : match.fromIdea.user;

      if (otherUser.id !== req.userId && !suggestedUsers.has(otherUser.id)) {
        suggestedUsers.set(otherUser.id, {
          user: otherUser,
          matchReason: match.matchReason,
          similarityScore: match.similarityScore,
          sharedInterests: match.collaborationIdeas,
        });
      }
    });

    const suggestions = Array.from(suggestedUsers.values());

    res.json({ success: true, data: suggestions });
  } catch (error) {
    next(error);
  }
});

// Search for users to connect with
router.get('/search', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { query, type } = req.query;

    if (!query) {
      throw new AppError('Search query is required', 400);
    }

    // Search users by name
    const users = await prisma.user.findMany({
      where: {
        name: {
          contains: query as string,
          mode: 'insensitive',
        },
        id: {
          not: req.userId, // Exclude self
        },
      },
      select: {
        id: true,
        name: true,
        avatar: true,
      },
      take: 20,
    });

    // Check if already connected
    const userIds = users.map(u => u.id);
    const existingConnections = await prisma.connection.findMany({
      where: {
        OR: [
          { fromUserId: req.userId, toUserId: { in: userIds } },
          { fromUserId: { in: userIds }, toUserId: req.userId },
        ],
        ...(type && { type: type as string }),
      },
      select: {
        fromUserId: true,
        toUserId: true,
        status: true,
      },
    });

    const connectionMap = new Map();
    existingConnections.forEach(conn => {
      const otherId = conn.fromUserId === req.userId ? conn.toUserId : conn.fromUserId;
      connectionMap.set(otherId, conn.status);
    });

    const usersWithConnectionStatus = users.map(user => ({
      ...user,
      connectionStatus: connectionMap.get(user.id) || null,
    }));

    res.json({ success: true, data: usersWithConnectionStatus });
  } catch (error) {
    next(error);
  }
});

export default router;
