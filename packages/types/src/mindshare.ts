import { z } from 'zod';

// ============================================
// IDEA SCHEMAS
// ============================================

export const IdeaSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  content: z.string().min(1).max(200), // Max 200 characters
  category: z.string().optional(),
  tags: z.array(z.string()).default([]),
  visibility: z.enum(['public', 'connections', 'private']).default('public'),
  status: z.enum(['active', 'archived', 'validated']).default('active'),

  // AI analysis
  embedding: z.record(z.unknown()).optional(),
  aiCategory: z.string().optional(),
  aiTags: z.array(z.string()).default([]),
  sentimentScore: z.number().min(-1).max(1).optional(),
  innovationScore: z.number().min(0).max(1).optional(),

  // Engagement metrics
  likesCount: z.number().default(0),
  commentsCount: z.number().default(0),
  matchesCount: z.number().default(0),
  viewsCount: z.number().default(0),

  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateIdeaSchema = z.object({
  content: z.string().min(1).max(200),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  visibility: z.enum(['public', 'connections', 'private']).optional(),
});

export const UpdateIdeaSchema = CreateIdeaSchema.partial();

export type Idea = z.infer<typeof IdeaSchema>;
export type CreateIdea = z.infer<typeof CreateIdeaSchema>;
export type UpdateIdea = z.infer<typeof UpdateIdeaSchema>;

// ============================================
// IDEA ENGAGEMENT SCHEMAS
// ============================================

export const IdeaLikeSchema = z.object({
  id: z.string().uuid(),
  ideaId: z.string().uuid(),
  userId: z.string().uuid(),
  createdAt: z.date(),
});

export type IdeaLike = z.infer<typeof IdeaLikeSchema>;

export const IdeaCommentSchema = z.object({
  id: z.string().uuid(),
  ideaId: z.string().uuid(),
  userId: z.string().uuid(),
  content: z.string().min(1),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateIdeaCommentSchema = z.object({
  content: z.string().min(1).max(500),
});

export type IdeaComment = z.infer<typeof IdeaCommentSchema>;
export type CreateIdeaComment = z.infer<typeof CreateIdeaCommentSchema>;

// ============================================
// IDEA MATCHING SCHEMAS
// ============================================

export const IdeaMatchSchema = z.object({
  id: z.string().uuid(),
  fromIdeaId: z.string().uuid(),
  toIdeaId: z.string().uuid(),
  similarityScore: z.number().min(0).max(1),
  matchReason: z.string(),
  matchType: z.enum(['similar', 'complementary', 'opposite']),
  status: z.enum(['suggested', 'accepted', 'rejected']).default('suggested'),
  canCollaborate: z.boolean().default(false),
  collaborationIdeas: z.record(z.unknown()).optional(),
  createdAt: z.date(),
  reviewedAt: z.date().optional(),
});

export const ReviewIdeaMatchSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
});

export type IdeaMatch = z.infer<typeof IdeaMatchSchema>;
export type ReviewIdeaMatch = z.infer<typeof ReviewIdeaMatchSchema>;

// ============================================
// CONNECTION SCHEMAS
// ============================================

export const ConnectionSchema = z.object({
  id: z.string().uuid(),
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
  type: z.enum(['co-author', 'investor', 'mentor', 'connection']),
  status: z.enum(['pending', 'accepted', 'rejected']).default('pending'),
  message: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.date(),
  acceptedAt: z.date().optional(),
  rejectedAt: z.date().optional(),
});

export const CreateConnectionSchema = z.object({
  toUserId: z.string().uuid(),
  type: z.enum(['co-author', 'investor', 'mentor', 'connection']),
  message: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const UpdateConnectionSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
});

export type Connection = z.infer<typeof ConnectionSchema>;
export type CreateConnection = z.infer<typeof CreateConnectionSchema>;
export type UpdateConnection = z.infer<typeof UpdateConnectionSchema>;

// ============================================
// INCUBATOR SCHEMAS
// ============================================

export const IncubatorSessionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  status: z.enum(['active', 'completed', 'archived']).default('active'),
  plan: z.enum(['basic', 'pro', 'enterprise']),
  price: z.number().min(0),
  currency: z.string().default('USD'),
  isPaid: z.boolean().default(false),

  aiAnalysis: z.record(z.unknown()).optional(),
  marketResearch: z.record(z.unknown()).optional(),
  competitors: z.record(z.unknown()).optional(),
  swotAnalysis: z.record(z.unknown()).optional(),
  roadmap: z.record(z.unknown()).optional(),

  createdAt: z.date(),
  updatedAt: z.date(),
  completedAt: z.date().optional(),
});

export const CreateIncubatorSessionSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  plan: z.enum(['basic', 'pro', 'enterprise']),
  ideaIds: z.array(z.string().uuid()),
});

export type IncubatorSession = z.infer<typeof IncubatorSessionSchema>;
export type CreateIncubatorSession = z.infer<typeof CreateIncubatorSessionSchema>;

export const IncubatorIdeaSchema = z.object({
  id: z.string().uuid(),
  incubatorSessionId: z.string().uuid(),
  ideaId: z.string().uuid(),

  feasibilityScore: z.number().min(0).max(1).optional(),
  marketPotential: z.number().min(0).max(1).optional(),
  competitiveEdge: z.number().min(0).max(1).optional(),
  monetizationScore: z.number().min(0).max(1).optional(),
  overallScore: z.number().min(0).max(1).optional(),

  aiRecommendations: z.array(z.record(z.unknown())).optional(),
  risks: z.array(z.record(z.unknown())).optional(),
  nextSteps: z.array(z.record(z.unknown())).optional(),

  createdAt: z.date(),
});

export type IncubatorIdea = z.infer<typeof IncubatorIdeaSchema>;

// ============================================
// VC FUND SCHEMAS
// ============================================

export const VCFundSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  website: z.string().url().optional(),
  focusAreas: z.array(z.string()).default([]),
  investmentRange: z.string().optional(),
  stage: z.string().optional(),
  geography: z.array(z.string()).default([]),
  logo: z.string().url().optional(),
  isActive: z.boolean().default(true),
  isVerified: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type VCFund = z.infer<typeof VCFundSchema>;

export const VCInterestSchema = z.object({
  id: z.string().uuid(),
  vcFundId: z.string().uuid(),
  userId: z.string().uuid(),
  ideaId: z.string().uuid().optional(),
  message: z.string().optional(),
  status: z.enum(['interested', 'meeting_scheduled', 'passed', 'invested']).default('interested'),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  contactedAt: z.date().optional(),
});

export type VCInterest = z.infer<typeof VCInterestSchema>;

// ============================================
// HELPER TYPES
// ============================================

export interface IdeaWithUser extends Idea {
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  hasLiked?: boolean;
  hasCommented?: boolean;
}

export interface IdeaFeedFilters {
  category?: string;
  tags?: string[];
  visibility?: 'public' | 'connections' | 'private';
  userId?: string;
  search?: string;
  sortBy?: 'recent' | 'popular' | 'trending';
  limit?: number;
  offset?: number;
}

export interface IncubatorPricing {
  basic: {
    name: string;
    price: number;
    features: string[];
    maxIdeas: number;
  };
  pro: {
    name: string;
    price: number;
    features: string[];
    maxIdeas: number;
  };
  enterprise: {
    name: string;
    price: number;
    features: string[];
    maxIdeas: number;
  };
}

export const INCUBATOR_PRICING: IncubatorPricing = {
  basic: {
    name: 'Basic Incubator',
    price: 29,
    features: [
      'AI validation for 1 idea',
      'Basic market analysis',
      'SWOT analysis',
      'Email support',
    ],
    maxIdeas: 1,
  },
  pro: {
    name: 'Pro Incubator',
    price: 99,
    features: [
      'AI validation for up to 5 ideas',
      'Comprehensive market research',
      'Competitor analysis',
      'SWOT & risk analysis',
      'Growth roadmap',
      'Priority email support',
      'VC matching',
    ],
    maxIdeas: 5,
  },
  enterprise: {
    name: 'Enterprise Incubator',
    price: 299,
    features: [
      'AI validation for up to 20 ideas',
      'Deep market research',
      'Comprehensive competitor analysis',
      'Advanced SWOT & risk analysis',
      'Detailed growth roadmap',
      'Financial projections',
      'VC introductions',
      'Dedicated support',
      '1-on-1 consultation call',
    ],
    maxIdeas: 20,
  },
};
