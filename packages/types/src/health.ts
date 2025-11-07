import { z } from 'zod';

// Health data schemas and types

export const HealthMetricSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.enum([
    'steps',
    'heart_rate',
    'sleep',
    'weight',
    'calories',
    'exercise',
    'water',
    'mood',
    'blood_pressure',
    'blood_glucose',
  ]),
  value: z.number(),
  unit: z.string(),
  timestamp: z.date(),
  integrationSource: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.date(),
});

export const SleepDataSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  date: z.date(),
  duration: z.number(), // in minutes
  quality: z.number().min(0).max(100).optional(),
  stages: z.object({
    deep: z.number().optional(),
    light: z.number().optional(),
    rem: z.number().optional(),
    awake: z.number().optional(),
  }).optional(),
  integrationSource: z.string().optional(),
  createdAt: z.date(),
});

export const WorkoutSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.string(), // e.g., 'running', 'cycling', 'strength'
  duration: z.number(), // in minutes
  caloriesBurned: z.number().optional(),
  distance: z.number().optional(), // in meters
  avgHeartRate: z.number().optional(),
  maxHeartRate: z.number().optional(),
  startTime: z.date(),
  endTime: z.date(),
  integrationSource: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.date(),
});

export type HealthMetric = z.infer<typeof HealthMetricSchema>;
export type SleepData = z.infer<typeof SleepDataSchema>;
export type Workout = z.infer<typeof WorkoutSchema>;

export interface HealthSummary {
  today: {
    steps: number;
    calories: number;
    activeMinutes: number;
    sleep: number;
  };
  weekAverage: {
    steps: number;
    sleep: number;
    workouts: number;
  };
  goals: {
    steps: { current: number; target: number };
    sleep: { current: number; target: number };
    workouts: { current: number; target: number };
  };
}
