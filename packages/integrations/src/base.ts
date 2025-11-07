import { IntegrationType, SyncResult } from '@humanos/types';

export interface IntegrationCredentials {
  [key: string]: string;
}

export interface IntegrationOptions {
  credentials: IntegrationCredentials;
  settings?: Record<string, unknown>;
}

export abstract class BaseIntegration {
  protected credentials: IntegrationCredentials;
  protected settings: Record<string, unknown>;
  abstract readonly type: IntegrationType;

  constructor(options: IntegrationOptions) {
    this.credentials = options.credentials;
    this.settings = options.settings || {};
  }

  /**
   * Test if the integration credentials are valid
   */
  abstract testConnection(): Promise<boolean>;

  /**
   * Sync data from the integration
   */
  abstract sync(userId: string): Promise<SyncResult>;

  /**
   * Get OAuth authorization URL
   */
  abstract getAuthUrl?(): string;

  /**
   * Handle OAuth callback
   */
  abstract handleCallback?(code: string): Promise<IntegrationCredentials>;
}
