import { z } from 'zod';

// Task management schemas and types

export const TaskSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'completed', 'archived']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.date().optional(),
  estimatedDuration: z.number().optional(), // in minutes
  actualDuration: z.number().optional(), // in minutes
  tags: z.array(z.string()),
  projectId: z.string().uuid().optional(),
  parentTaskId: z.string().uuid().optional(),
  integrationSource: z.string().optional(), // e.g., 'notion', 'github'
  integrationId: z.string().optional(), // external ID
  aiScore: z.number().min(0).max(100).optional(), // AI priority score
  createdAt: z.date(),
  updatedAt: z.date(),
  completedAt: z.date().optional(),
});

export const CreateTaskSchema = TaskSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export const UpdateTaskSchema = CreateTaskSchema.partial();

export type Task = z.infer<typeof TaskSchema>;
export type CreateTask = z.infer<typeof CreateTaskSchema>;
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;

export interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskSuggestion {
  taskId: string;
  reason: string;
  score: number;
  suggestedTime: Date;
  estimatedImpact: 'low' | 'medium' | 'high';
}
