import { z } from 'zod';

// Common schemas and types used across the platform

export const DateRangeSchema = z.object({
  from: z.date(),
  to: z.date(),
});

export const PaginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
});

export const SortSchema = z.object({
  field: z.string(),
  order: z.enum(['asc', 'desc']).default('asc'),
});

export type DateRange = z.infer<typeof DateRangeSchema>;
export type Pagination = z.infer<typeof PaginationSchema>;
export type Sort = z.infer<typeof SortSchema>;

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export enum IntegrationType {
  GOOGLE = 'google',
  NOTION = 'notion',
  GITHUB = 'github',
  SLACK = 'slack',
  APPLE_HEALTH = 'apple_health',
  BANK = 'bank',
  N8N = 'n8n',
}

export enum NotificationType {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  SUCCESS = 'success',
}
