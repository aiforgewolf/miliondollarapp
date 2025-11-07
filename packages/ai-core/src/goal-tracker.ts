import { GoalSchema } from '@humanos/types';

export class GoalTracker {
  /**
   * Calculate goal progress based on activities
   */
  calculateProgress(goal: GoalSchema, activities: any[]): number {
    if (!goal.targetValue || !goal.currentValue) {
      return 0;
    }

    return Math.min(100, (goal.currentValue / goal.targetValue) * 100);
  }

  /**
   * Predict goal completion date based on current progress
   */
  predictCompletionDate(goal: GoalSchema): Date | null {
    if (!goal.deadline || !goal.targetValue || !goal.currentValue) {
      return null;
    }

    const progress = goal.currentValue / goal.targetValue;
    const timeElapsed = Date.now() - goal.createdAt.getTime();
    const estimatedTotal = timeElapsed / progress;
    const estimatedCompletion = new Date(goal.createdAt.getTime() + estimatedTotal);

    return estimatedCompletion;
  }

  /**
   * Suggest actions to achieve goal
   */
  suggestActions(goal: GoalSchema): string[] {
    const suggestions: string[] = [];

    if (goal.type === 'task') {
      suggestions.push('Break down the goal into smaller, manageable tasks');
      suggestions.push('Set daily or weekly milestones');
    } else if (goal.type === 'finance') {
      suggestions.push('Create a budget to track your progress');
      suggestions.push('Set up automatic transfers to savings');
    } else if (goal.type === 'health') {
      suggestions.push('Create a consistent routine');
      suggestions.push('Track your metrics daily');
    }

    return suggestions;
  }
}
