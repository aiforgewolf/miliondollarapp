// Integration framework exports
export * from './base';
export * from './google';
export * from './notion';
export * from './github';
export * from './slack';

import { GoogleIntegration } from './google';
import { NotionIntegration } from './notion';
import { GitHubIntegration } from './github';
import { SlackIntegration } from './slack';
import { IntegrationType } from '@humanos/types';

export const integrationFactory = (type: IntegrationType, credentials: Record<string, string>) => {
  switch (type) {
    case IntegrationType.GOOGLE:
      return new GoogleIntegration(credentials);
    case IntegrationType.NOTION:
      return new NotionIntegration(credentials);
    case IntegrationType.GITHUB:
      return new GitHubIntegration(credentials);
    case IntegrationType.SLACK:
      return new SlackIntegration(credentials);
    default:
      throw new Error(`Unknown integration type: ${type}`);
  }
};
