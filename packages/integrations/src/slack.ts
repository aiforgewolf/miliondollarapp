import { WebClient } from '@slack/web-api';
import { BaseIntegration, IntegrationOptions } from './base';
import { IntegrationType, SyncResult } from '@humanos/types';

export class SlackIntegration extends BaseIntegration {
  readonly type = IntegrationType.SLACK;
  private client: WebClient;

  constructor(options: IntegrationOptions) {
    super(options);
    this.client = new WebClient(this.credentials.access_token);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.auth.test();
      return true;
    } catch (error) {
      console.error('Slack connection test failed:', error);
      return false;
    }
  }

  async sync(userId: string): Promise<SyncResult> {
    try {
      // Slack is typically used for notifications rather than data sync
      // This would handle webhook setup, notification preferences, etc.

      return {
        integrationId: '',
        type: this.type,
        status: 'success',
        syncedAt: new Date(),
        itemsSynced: 0,
      };
    } catch (error: any) {
      return {
        integrationId: '',
        type: this.type,
        status: 'error',
        syncedAt: new Date(),
        itemsSynced: 0,
        error: error.message,
      };
    }
  }

  /**
   * Send a notification to Slack
   */
  async sendNotification(channel: string, message: string): Promise<void> {
    await this.client.chat.postMessage({
      channel,
      text: message,
    });
  }
}
