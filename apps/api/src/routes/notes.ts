import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/error-handler';

const router = Router();

// Get all notes
router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const notes = await prisma.note.findMany({
      where: {
        userId: req.userId,
        isArchived: false,
      },
      include: {
        folder: true,
      },
      orderBy: [
        { isPinned: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    res.json({ success: true, data: notes });
  } catch (error) {
    next(error);
  }
});

// Create note
router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const note = await prisma.note.create({
      data: {
        ...req.body,
        userId: req.userId,
      },
      include: {
        folder: true,
      },
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
});

// Update note
router.patch('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.note.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Note not found', 404);
    }

    const note = await prisma.note.update({
      where: { id },
      data: req.body,
      include: {
        folder: true,
      },
    });

    res.json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
});

// Delete note
router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.note.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Note not found', 404);
    }

    await prisma.note.delete({ where: { id } });

    res.json({ success: true, message: 'Note deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
