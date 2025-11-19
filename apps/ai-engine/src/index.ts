import express from 'express';
import dotenv from 'dotenv';
import { DecisionEngine, ideaMatcher } from '@humanos/ai-core';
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

// ============================================
// MINDSHARE AI ENDPOINTS
// ============================================

// Analyze new idea and generate embeddings
app.post('/mindshare/analyze-idea/:ideaId', async (req, res) => {
  try {
    const { ideaId } = req.params;

    const idea = await prisma.idea.findUnique({
      where: { id: ideaId },
    });

    if (!idea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    // Generate embedding
    const embedding = await ideaMatcher.generateEmbedding(idea.content);

    // Analyze idea
    const analysis = await ideaMatcher.analyzeIdea(idea.content);

    // Update idea with AI data
    await prisma.idea.update({
      where: { id: ideaId },
      data: {
        embedding: embedding,
        aiCategory: analysis.category,
        aiTags: analysis.tags,
        sentimentScore: analysis.sentimentScore,
        innovationScore: analysis.innovationScore,
      },
    });

    res.json({
      success: true,
      data: {
        embedding,
        analysis,
      },
    });
  } catch (error) {
    console.error('Error analyzing idea:', error);
    res.status(500).json({ error: 'Failed to analyze idea' });
  }
});

// Find matches for an idea
app.post('/mindshare/find-matches/:ideaId', async (req, res) => {
  try {
    const { ideaId } = req.params;
    const { threshold = 0.7 } = req.body;

    const idea = await prisma.idea.findUnique({
      where: { id: ideaId },
    });

    if (!idea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    if (!idea.embedding) {
      return res.status(400).json({ error: 'Idea has not been analyzed yet' });
    }

    // Get all other active ideas with embeddings
    const candidateIdeas = await prisma.idea.findMany({
      where: {
        id: { not: ideaId },
        status: 'active',
        visibility: 'public',
        embedding: { not: null },
      },
      select: {
        id: true,
        content: true,
        embedding: true,
        category: true,
        tags: true,
        userId: true,
      },
    });

    const embeddings = candidateIdeas.map(i => ({
      ideaId: i.id,
      content: i.content,
      embedding: i.embedding as number[],
      category: i.category || undefined,
      tags: i.tags,
    }));

    // Find similar ideas
    const matches = await ideaMatcher.findSimilarIdeas(
      idea.embedding as number[],
      embeddings,
      threshold
    );

    // Analyze top matches
    const analyzedMatches = [];
    for (const match of matches.slice(0, 10)) { // Top 10 matches
      const targetIdea = candidateIdeas.find(i => i.id === match.ideaId);
      if (!targetIdea) continue;

      const analysis = await ideaMatcher.analyzeMatch(
        idea.content,
        targetIdea.content,
        match.similarityScore
      );

      // Store the match in database
      await prisma.ideaMatch.create({
        data: {
          fromIdeaId: ideaId,
          toIdeaId: match.ideaId,
          similarityScore: match.similarityScore,
          matchReason: analysis.matchReason,
          matchType: analysis.matchType,
          canCollaborate: analysis.canCollaborate,
          collaborationIdeas: analysis.collaborationIdeas,
          status: 'suggested',
        },
      });

      // Update match counts
      await prisma.idea.update({
        where: { id: ideaId },
        data: { matchesCount: { increment: 1 } },
      });

      analyzedMatches.push({
        ideaId: match.ideaId,
        content: targetIdea.content,
        userId: targetIdea.userId,
        similarityScore: match.similarityScore,
        ...analysis,
      });
    }

    res.json({
      success: true,
      matchesFound: analyzedMatches.length,
      data: analyzedMatches,
    });
  } catch (error) {
    console.error('Error finding matches:', error);
    res.status(500).json({ error: 'Failed to find matches' });
  }
});

// Run incubator analysis
app.post('/mindshare/incubator-analysis/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await prisma.incubatorSession.findUnique({
      where: { id: sessionId },
      include: {
        ideas: {
          include: {
            idea: true,
          },
        },
      },
    });

    if (!session) {
      return res.status(404).json({ error: 'Incubator session not found' });
    }

    if (!session.isPaid) {
      return res.status(403).json({ error: 'Session must be paid before analysis' });
    }

    // Analyze each idea in the session
    const analysisResults = [];
    for (const incubatorIdea of session.ideas) {
      const analysis = await ideaMatcher.incubatorAnalysis({
        content: incubatorIdea.idea.content,
        category: incubatorIdea.idea.category || undefined,
        tags: incubatorIdea.idea.tags,
      });

      // Update the incubator idea with analysis
      await prisma.incubatorIdea.update({
        where: { id: incubatorIdea.id },
        data: {
          feasibilityScore: analysis.feasibilityScore,
          marketPotential: analysis.marketPotential,
          competitiveEdge: analysis.competitiveEdge,
          monetizationScore: analysis.monetizationScore,
          overallScore: analysis.overallScore,
          aiRecommendations: analysis.aiRecommendations,
          risks: analysis.risks,
          nextSteps: analysis.nextSteps,
        },
      });

      analysisResults.push({
        ideaId: incubatorIdea.ideaId,
        ...analysis,
      });
    }

    // Update session with comprehensive analysis
    const comprehensiveAnalysis = {
      totalIdeas: analysisResults.length,
      averageScore: analysisResults.reduce((sum, r) => sum + r.overallScore, 0) / analysisResults.length,
      topIdea: analysisResults.sort((a, b) => b.overallScore - a.overallScore)[0],
    };

    await prisma.incubatorSession.update({
      where: { id: sessionId },
      data: {
        aiAnalysis: comprehensiveAnalysis,
        marketResearch: analysisResults[0]?.aiAnalysis.marketResearch,
        competitors: analysisResults[0]?.aiAnalysis.competitors,
        swotAnalysis: analysisResults[0]?.aiAnalysis.swotAnalysis,
        roadmap: analysisResults[0]?.aiAnalysis.roadmap,
      },
    });

    res.json({
      success: true,
      data: analysisResults,
      summary: comprehensiveAnalysis,
    });
  } catch (error) {
    console.error('Error running incubator analysis:', error);
    res.status(500).json({ error: 'Failed to run incubator analysis' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🤖 HumanOS AI Engine running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
