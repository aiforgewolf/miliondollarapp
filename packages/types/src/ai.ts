import { z } from 'zod';

// AI engine schemas and types

export const AIDecisionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.enum(['task_recommendation', 'schedule_optimization', 'financial_insight', 'health_advice']),
  title: z.string(),
  description: z.string(),
  confidence: z.number().min(0).max(1),
  impact: z.enum(['low', 'medium', 'high']),
  urgency: z.enum(['low', 'medium', 'high']),
  actions: z.array(z.object({
    type: z.string(),
    label: z.string(),
    data: z.record(z.unknown()),
  })),
  reasoning: z.string(),
  dataPoints: z.array(z.string()), // IDs of data used for decision
  createdAt: z.date(),
  expiresAt: z.date().optional(),
  acceptedAt: z.date().optional(),
  rejectedAt: z.date().optional(),
});

export type AIDecision = z.infer<typeof AIDecisionSchema>;

export interface AIContext {
  userId: string;
  currentTime: Date;
  recentTasks: Array<{ id: string; title: string; status: string }>;
  todaySchedule: Array<{ time: Date; title: string }>;
  financialState: {
    balance: number;
    monthlyBurn: number;
  };
  healthState: {
    sleepQuality: number;
    energyLevel: number;
    stressLevel: number;
  };
  goals: Array<{
    id: string;
    title: string;
    deadline?: Date;
    progress: number;
  }>;
}

export interface AIInsight {
  id: string;
  userId: string;
  category: 'productivity' | 'finance' | 'health' | 'general';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  trend: 'improving' | 'stable' | 'declining';
  visualData?: {
    type: 'chart' | 'metric' | 'comparison';
    data: Record<string, unknown>;
  };
  createdAt: Date;
}

export interface GoalSchema {
  id: string;
  userId: string;
  title: string;
  description?: string;
  type: 'task' | 'finance' | 'health' | 'custom';
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  deadline?: Date;
  milestones: Array<{
    title: string;
    targetValue?: number;
    completed: boolean;
    completedAt?: Date;
  }>;
  priority: 'low' | 'medium' | 'high';
  status: 'active' | 'completed' | 'abandoned';
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}
