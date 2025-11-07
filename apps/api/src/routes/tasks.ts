import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/error-handler';

const router = Router();

// Get all tasks
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status, priority, projectId } = req.query;

    const tasks = await prisma.task.findMany({
      where: {
        userId: req.userId,
        ...(status && { status: status as string }),
        ...(priority && { priority: priority as string }),
        ...(projectId && { projectId: projectId as string }),
      },
      include: {
        project: true,
      },
      orderBy: [
        { priority: 'desc' },
        { dueDate: 'asc' },
      ],
    });

    res.json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
});

// Create task
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const task = await prisma.task.create({
      data: {
        ...req.body,
        userId: req.userId,
      },
      include: {
        project: true,
      },
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
});

// Update task
router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const existing = await prisma.task.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Task not found', 404);
    }

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...req.body,
        ...(req.body.status === 'completed' && { completedAt: new Date() }),
      },
      include: {
        project: true,
      },
    });

    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
});

// Delete task
router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const existing = await prisma.task.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Task not found', 404);
    }

    await prisma.task.delete({ where: { id } });

    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
