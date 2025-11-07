import { Client } from '@notionhq/client';
import { BaseIntegration, IntegrationOptions } from './base';
import { IntegrationType, SyncResult } from '@humanos/types';

export class NotionIntegration extends BaseIntegration {
  readonly type = IntegrationType.NOTION;
  private client: Client;

  constructor(options: IntegrationOptions) {
    super(options);
    this.client = new Client({
      auth: this.credentials.api_key,
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.users.me({});
      return true;
    } catch (error) {
      console.error('Notion connection test failed:', error);
      return false;
    }
  }

  async sync(userId: string): Promise<SyncResult> {
    try {
      let itemsSynced = 0;

      // Sync databases
      if (this.settings.syncDatabases) {
        const databases = await this.syncDatabases();
        itemsSynced += databases;
      }

      // Sync pages
      if (this.settings.syncPages) {
        const pages = await this.syncPages();
        itemsSynced += pages;
      }

      return {
        integrationId: '',
        type: this.type,
        status: 'success',
        syncedAt: new Date(),
        itemsSynced,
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

  private async syncDatabases(): Promise<number> {
    const response = await this.client.search({
      filter: {
        property: 'object',
        value: 'database',
      },
    });

    // Process and store databases
    return response.results.length;
  }

  private async syncPages(): Promise<number> {
    const response = await this.client.search({
      filter: {
        property: 'object',
        value: 'page',
      },
    });

    // Process and store pages as notes
    return response.results.length;
  }
}
