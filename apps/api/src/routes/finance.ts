import { Router } from 'express';
import { prisma } from '@humanos/database';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

// Get financial summary
router.get('/summary', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const accounts = await prisma.financialAccount.findMany({
      where: { userId: req.userId },
    });

    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    // Get transactions for current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId: req.userId,
        date: { gte: startOfMonth },
      },
    });

    const monthlyIncome = transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const monthlyExpenses = Math.abs(
      transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0)
    );

    res.json({
      success: true,
      data: {
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        savingsRate: monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get transactions
router.get('/transactions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId },
      include: { account: true },
      orderBy: { date: 'desc' },
      take: 50,
    });

    res.json({ success: true, data: transactions });
  } catch (error) {
    next(error);
  }
});

// Get accounts
router.get('/accounts', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const accounts = await prisma.financialAccount.findMany({
      where: { userId: req.userId },
    });

    res.json({ success: true, data: accounts });
  } catch (error) {
    next(error);
  }
});

export default router;
