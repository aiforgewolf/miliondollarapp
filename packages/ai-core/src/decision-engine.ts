import OpenAI from 'openai';
import { AIContext, AIDecision } from '@humanos/types';

export class DecisionEngine {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
  }

  /**
   * Generate AI decisions based on user context
   */
  async generateDecisions(context: AIContext): Promise<AIDecision[]> {
    const prompt = this.buildContextPrompt(context);

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: `You are HumanOS AI, an intelligent assistant that analyzes user data and provides actionable recommendations.
Your goal is to help users be more productive, financially healthy, and physically well.
Analyze the provided context and suggest the most impactful actions they should take right now.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content || '';
      return this.parseDecisions(content, context);
    } catch (error) {
      console.error('Error generating AI decisions:', error);
      return [];
    }
  }

  /**
   * Build a comprehensive prompt from user context
   */
  private buildContextPrompt(context: AIContext): string {
    const { currentTime, recentTasks, todaySchedule, financialState, healthState, goals } = context;

    return `
Current Time: ${currentTime.toISOString()}

Recent Tasks:
${recentTasks.map(t => `- ${t.title} (${t.status})`).join('\n')}

Today's Schedule:
${todaySchedule.map(s => `- ${s.time.toLocaleTimeString()}: ${s.title}`).join('\n')}

Financial State:
- Balance: $${financialState.balance}
- Monthly Burn: $${financialState.monthlyBurn}

Health State:
- Sleep Quality: ${healthState.sleepQuality}/100
- Energy Level: ${healthState.energyLevel}/100
- Stress Level: ${healthState.stressLevel}/100

Active Goals:
${goals.map(g => `- ${g.title} (${g.progress}% complete${g.deadline ? `, due ${g.deadline.toLocaleDateString()}` : ''})`).join('\n')}

Based on this context, what are the top 3 most important actions this person should take right now?
Consider their energy levels, upcoming deadlines, and overall goals.

Format your response as JSON array with this structure:
[
  {
    "type": "task_recommendation" | "schedule_optimization" | "financial_insight" | "health_advice",
    "title": "string",
    "description": "string",
    "confidence": 0.0-1.0,
    "impact": "low" | "medium" | "high",
    "urgency": "low" | "medium" | "high",
    "reasoning": "string"
  }
]
`;
  }

  /**
   * Parse AI response into structured decisions
   */
  private parseDecisions(content: string, context: AIContext): AIDecision[] {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        return [];
      }

      const decisions = JSON.parse(jsonMatch[0]);

      return decisions.map((d: any) => ({
        id: crypto.randomUUID(),
        userId: context.userId,
        type: d.type,
        title: d.title,
        description: d.description,
        confidence: d.confidence,
        impact: d.impact,
        urgency: d.urgency,
        actions: [],
        reasoning: d.reasoning,
        dataPoints: [],
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      }));
    } catch (error) {
      console.error('Error parsing AI decisions:', error);
      return [];
    }
  }

  /**
   * Analyze user patterns and suggest optimizations
   */
  async analyzePatterns(userId: string, historicalData: any): Promise<string[]> {
    // Implement pattern analysis logic
    // This could analyze:
    // - Most productive hours
    // - Task completion patterns
    // - Spending patterns
    // - Health trends

    return [
      'You are most productive between 9 AM and 11 AM',
      'You tend to overspend on weekends',
      'Your sleep quality improves when you exercise',
    ];
  }
}
