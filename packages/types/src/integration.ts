import { z } from 'zod';
import { IntegrationType } from './common';

// Integration schemas and types

export const IntegrationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  type: z.nativeEnum(IntegrationType),
  name: z.string(),
  enabled: z.boolean().default(true),
  credentials: z.record(z.string()), // encrypted
  settings: z.record(z.unknown()),
  syncFrequency: z.enum(['realtime', 'hourly', 'daily', 'weekly', 'manual']),
  lastSyncAt: z.date().optional(),
  lastSyncStatus: z.enum(['success', 'error', 'pending']).optional(),
  lastSyncError: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Integration = z.infer<typeof IntegrationSchema>;

export interface SyncResult {
  integrationId: string;
  type: IntegrationType;
  status: 'success' | 'error';
  syncedAt: Date;
  itemsSynced: number;
  error?: string;
  details?: Record<string, unknown>;
}

export interface IntegrationConfig {
  type: IntegrationType;
  name: string;
  description: string;
  icon: string;
  requiredScopes: string[];
  capabilities: string[];
  setupUrl: string;
}

// Google Integration
export interface GoogleIntegrationSettings {
  syncCalendar: boolean;
  syncGmail: boolean;
  syncDrive: boolean;
  calendarIds: string[];
}

// Notion Integration
export interface NotionIntegrationSettings {
  syncDatabases: boolean;
  syncPages: boolean;
  databaseIds: string[];
}

// GitHub Integration
export interface GitHubIntegrationSettings {
  syncIssues: boolean;
  syncPullRequests: boolean;
  repositories: string[];
}

// Slack Integration
export interface SlackIntegrationSettings {
  channels: string[];
  notifyOnTasks: boolean;
  notifyOnFinance: boolean;
}
