import { AIInsight } from '@humanos/types';

export class InsightsGenerator {
  /**
   * Generate productivity insights
   */
  generateProductivityInsights(
    userId: string,
    tasks: any[],
    completionRate: number
  ): AIInsight[] {
    const insights: AIInsight[] = [];

    // Completion rate insight
    if (completionRate < 0.5) {
      insights.push({
        id: crypto.randomUUID(),
        userId,
        category: 'productivity',
        title: 'Low Task Completion Rate',
        description: `You're completing only ${(completionRate * 100).toFixed(0)}% of your tasks. Consider breaking them into smaller, more manageable pieces.`,
        severity: 'warning',
        trend: 'declining',
        createdAt: new Date(),
      });
    } else if (completionRate > 0.8) {
      insights.push({
        id: crypto.randomUUID(),
        userId,
        category: 'productivity',
        title: 'Excellent Task Completion',
        description: `You're completing ${(completionRate * 100).toFixed(0)}% of your tasks. Great job staying on track!`,
        severity: 'info',
        trend: 'improving',
        createdAt: new Date(),
      });
    }

    return insights;
  }

  /**
   * Generate financial insights
   */
  generateFinancialInsights(
    userId: string,
    transactions: any[],
    budget: any
  ): AIInsight[] {
    const insights: AIInsight[] = [];

    // Calculate spending by category
    const categorySpending = transactions.reduce((acc, t) => {
      if (t.amount < 0) {
        acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
      }
      return acc;
    }, {} as Record<string, number>);

    // Find top spending categories
    const topCategory = Object.entries(categorySpending)
      .sort(([, a], [, b]) => b - a)[0];

    if (topCategory) {
      insights.push({
        id: crypto.randomUUID(),
        userId,
        category: 'finance',
        title: `Highest Spending: ${topCategory[0]}`,
        description: `You've spent $${topCategory[1].toFixed(2)} on ${topCategory[0]} this month.`,
        severity: 'info',
        trend: 'stable',
        createdAt: new Date(),
      });
    }

    return insights;
  }

  /**
   * Generate health insights
   */
  generateHealthInsights(
    userId: string,
    metrics: any[]
  ): AIInsight[] {
    const insights: AIInsight[] = [];

    // Analyze sleep patterns
    const sleepMetrics = metrics.filter(m => m.type === 'sleep');
    if (sleepMetrics.length > 0) {
      const avgSleep = sleepMetrics.reduce((sum, m) => sum + m.value, 0) / sleepMetrics.length;

      if (avgSleep < 7) {
        insights.push({
          id: crypto.randomUUID(),
          userId,
          category: 'health',
          title: 'Insufficient Sleep',
          description: `Your average sleep is ${avgSleep.toFixed(1)} hours. Aim for 7-9 hours for optimal health.`,
          severity: 'warning',
          trend: 'declining',
          createdAt: new Date(),
        });
      }
    }

    return insights;
  }
}
