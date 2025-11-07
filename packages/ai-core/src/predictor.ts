import { Task } from '@humanos/types';

export class Predictor {
  /**
   * Predict the best time to work on a task based on historical data
   */
  predictBestTime(task: Task, historicalCompletions: any[]): Date {
    // Analyze when similar tasks were completed
    const hourCounts: Record<number, number> = {};

    historicalCompletions.forEach(completion => {
      const hour = new Date(completion.completedAt).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    // Find the hour with most completions
    const bestHour = Object.entries(hourCounts)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 9;

    const suggestedTime = new Date();
    suggestedTime.setHours(parseInt(bestHour), 0, 0, 0);

    return suggestedTime;
  }

  /**
   * Predict task duration based on similar tasks
   */
  predictDuration(task: Task, similarTasks: Task[]): number {
    if (similarTasks.length === 0) {
      return 30; // Default 30 minutes
    }

    const durations = similarTasks
      .filter(t => t.actualDuration)
      .map(t => t.actualDuration!);

    if (durations.length === 0) {
      return 30;
    }

    const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    return Math.round(avgDuration);
  }

  /**
   * Predict monthly expenses based on current trend
   */
  predictMonthlyExpenses(transactions: any[]): number {
    const now = new Date();
    const dayOfMonth = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    // Calculate expenses so far this month
    const currentExpenses = transactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    // Project for the full month
    const projected = (currentExpenses / dayOfMonth) * daysInMonth;

    return projected;
  }
}
