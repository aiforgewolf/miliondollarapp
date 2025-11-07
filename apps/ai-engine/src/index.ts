import express from 'express';
import dotenv from 'dotenv';
import { DecisionEngine } from '@humanos/ai-core';
import { prisma } from '@humanos/database';

dotenv.config();

const app = express();
const PORT = process.env.PORT_AI_ENGINE || 5000;

app.use(express.json());

const decisionEngine = new DecisionEngine(process.env.OPENAI_API_KEY || '');

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'ai-engine', timestamp: new Date().toISOString() });
});

// Generate AI decisions for a user
app.post('/generate-decisions/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    // Fetch user context from database
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Gather user data
    const recentTasks = await prisma.task.findMany({
      where: { userId },
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    const goals = await prisma.goal.findMany({
      where: { userId, status: 'active' },
    });

    // Build context
    const context = {
      userId,
      currentTime: new Date(),
      recentTasks: recentTasks.map(t => ({
        id: t.id,
        title: t.title,
        status: t.status,
      })),
      todaySchedule: [], // Would be populated from calendar integration
      financialState: {
        balance: 0, // Would be calculated from accounts
        monthlyBurn: 0,
      },
      healthState: {
        sleepQuality: 75,
        energyLevel: 70,
        stressLevel: 50,
      },
      goals: goals.map(g => ({
        id: g.id,
        title: g.title,
        deadline: g.deadline || undefined,
        progress: g.currentValue && g.targetValue
          ? (g.currentValue / g.targetValue) * 100
          : 0,
      })),
    };

    // Generate decisions
    const decisions = await decisionEngine.generateDecisions(context);

    // Store decisions in database
    for (const decision of decisions) {
      await prisma.aIDecision.create({
        data: {
          userId,
          type: decision.type,
          title: decision.title,
          description: decision.description,
          confidence: decision.confidence,
          impact: decision.impact,
          urgency: decision.urgency,
          actions: decision.actions,
          reasoning: decision.reasoning,
          dataPoints: decision.dataPoints,
          expiresAt: decision.expiresAt,
        },
      });
    }

    res.json({ success: true, decisions });
  } catch (error) {
    console.error('Error generating decisions:', error);
    res.status(500).json({ error: 'Failed to generate decisions' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🤖 HumanOS AI Engine running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
