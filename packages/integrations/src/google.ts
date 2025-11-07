import { google } from 'googleapis';
import { BaseIntegration, IntegrationOptions } from './base';
import { IntegrationType, SyncResult } from '@humanos/types';

export class GoogleIntegration extends BaseIntegration {
  readonly type = IntegrationType.GOOGLE;
  private oauth2Client: any;

  constructor(options: IntegrationOptions) {
    super(options);
    this.initializeOAuth();
  }

  private initializeOAuth() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXTAUTH_URL}/api/integrations/google/callback`
    );

    if (this.credentials.access_token) {
      this.oauth2Client.setCredentials({
        access_token: this.credentials.access_token,
        refresh_token: this.credentials.refresh_token,
      });
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
      await calendar.calendarList.list();
      return true;
    } catch (error) {
      console.error('Google connection test failed:', error);
      return false;
    }
  }

  async sync(userId: string): Promise<SyncResult> {
    try {
      let itemsSynced = 0;

      // Sync Calendar
      if (this.settings.syncCalendar) {
        const calendarItems = await this.syncCalendar();
        itemsSynced += calendarItems;
      }

      // Sync Gmail (placeholder)
      if (this.settings.syncGmail) {
        // Implementation for Gmail sync
      }

      // Sync Drive (placeholder)
      if (this.settings.syncDrive) {
        // Implementation for Drive sync
      }

      return {
        integrationId: '', // Should be set by caller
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

  private async syncCalendar(): Promise<number> {
    const calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: new Date().toISOString(),
      maxResults: 10,
      singleEvents: true,
      orderBy: 'startTime',
    });

    // Process and store events
    // This would typically save to the database
    return response.data.items?.length || 0;
  }

  getAuthUrl(): string {
    const scopes = [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/drive.readonly',
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
    });
  }

  async handleCallback(code: string): Promise<Record<string, string>> {
    const { tokens } = await this.oauth2Client.getToken(code);

    return {
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || '',
      expiry_date: tokens.expiry_date?.toString() || '',
    };
  }
}
