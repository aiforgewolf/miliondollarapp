import { Octokit } from '@octokit/rest';
import { BaseIntegration, IntegrationOptions } from './base';
import { IntegrationType, SyncResult } from '@humanos/types';

export class GitHubIntegration extends BaseIntegration {
  readonly type = IntegrationType.GITHUB;
  private octokit: Octokit;

  constructor(options: IntegrationOptions) {
    super(options);
    this.octokit = new Octokit({
      auth: this.credentials.access_token,
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.octokit.users.getAuthenticated();
      return true;
    } catch (error) {
      console.error('GitHub connection test failed:', error);
      return false;
    }
  }

  async sync(userId: string): Promise<SyncResult> {
    try {
      let itemsSynced = 0;

      // Sync issues
      if (this.settings.syncIssues) {
        const issues = await this.syncIssues();
        itemsSynced += issues;
      }

      // Sync pull requests
      if (this.settings.syncPullRequests) {
        const prs = await this.syncPullRequests();
        itemsSynced += prs;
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

  private async syncIssues(): Promise<number> {
    const repositories = (this.settings.repositories as string[]) || [];
    let count = 0;

    for (const repo of repositories) {
      const [owner, repoName] = repo.split('/');
      const { data } = await this.octokit.issues.listForRepo({
        owner,
        repo: repoName,
        state: 'open',
      });

      // Convert issues to tasks
      count += data.length;
    }

    return count;
  }

  private async syncPullRequests(): Promise<number> {
    const repositories = (this.settings.repositories as string[]) || [];
    let count = 0;

    for (const repo of repositories) {
      const [owner, repoName] = repo.split('/');
      const { data } = await this.octokit.pulls.list({
        owner,
        repo: repoName,
        state: 'open',
      });

      count += data.length;
    }

    return count;
  }
}
