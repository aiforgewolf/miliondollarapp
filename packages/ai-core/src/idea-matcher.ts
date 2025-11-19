import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface IdeaEmbedding {
  ideaId: string;
  content: string;
  embedding: number[];
  category?: string;
  tags: string[];
}

export interface IdeaMatch {
  ideaId: string;
  similarityScore: number;
  matchType: 'similar' | 'complementary' | 'opposite';
  matchReason: string;
  canCollaborate: boolean;
  collaborationIdeas?: string[];
}

export class IdeaMatcher {
  /**
   * Generate embedding for an idea using OpenAI
   */
  async generateEmbedding(content: string): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: content,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw error;
    }
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    normA = Math.sqrt(normA);
    normB = Math.sqrt(normB);

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (normA * normB);
  }

  /**
   * Find similar ideas based on embeddings
   */
  async findSimilarIdeas(
    sourceEmbedding: number[],
    candidateIdeas: IdeaEmbedding[],
    threshold: number = 0.7
  ): Promise<IdeaMatch[]> {
    const matches: IdeaMatch[] = [];

    for (const candidate of candidateIdeas) {
      const similarity = this.cosineSimilarity(sourceEmbedding, candidate.embedding);

      if (similarity >= threshold) {
        // Determine match type based on similarity score
        let matchType: 'similar' | 'complementary' | 'opposite' = 'similar';
        if (similarity >= 0.9) {
          matchType = 'similar';
        } else if (similarity >= 0.7 && similarity < 0.9) {
          matchType = 'complementary';
        }

        matches.push({
          ideaId: candidate.ideaId,
          similarityScore: similarity,
          matchType,
          matchReason: '', // Will be filled by AI analysis
          canCollaborate: similarity >= 0.7, // High similarity suggests collaboration potential
        });
      }
    }

    return matches.sort((a, b) => b.similarityScore - a.similarityScore);
  }

  /**
   * Analyze idea match and generate explanation using GPT
   */
  async analyzeMatch(
    sourceContent: string,
    targetContent: string,
    similarityScore: number
  ): Promise<{
    matchReason: string;
    matchType: 'similar' | 'complementary' | 'opposite';
    canCollaborate: boolean;
    collaborationIdeas: string[];
  }> {
    try {
      const prompt = `Analyze the relationship between these two ideas:

Idea 1: "${sourceContent}"
Idea 2: "${targetContent}"

Similarity score: ${similarityScore.toFixed(2)}

Provide:
1. A brief explanation (1-2 sentences) of why these ideas are related
2. The match type: "similar" (nearly identical), "complementary" (work well together), or "opposite" (contrasting approaches)
3. Whether collaboration between the idea owners would be beneficial (true/false)
4. If collaboration is beneficial, suggest 2-3 specific ways they could work together

Respond in JSON format:
{
  "matchReason": "...",
  "matchType": "similar|complementary|opposite",
  "canCollaborate": true|false,
  "collaborationIdeas": ["...", "..."]
}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an AI that analyzes business ideas and finds collaboration opportunities. Respond only with valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');

      return {
        matchReason: result.matchReason || 'Related ideas with potential synergy',
        matchType: result.matchType || 'complementary',
        canCollaborate: result.canCollaborate || false,
        collaborationIdeas: result.collaborationIdeas || [],
      };
    } catch (error) {
      console.error('Error analyzing match:', error);
      return {
        matchReason: 'Related ideas based on semantic similarity',
        matchType: 'similar',
        canCollaborate: similarityScore >= 0.75,
        collaborationIdeas: [],
      };
    }
  }

  /**
   * Analyze idea content and suggest category and tags
   */
  async analyzeIdea(content: string): Promise<{
    category: string;
    tags: string[];
    sentimentScore: number;
    innovationScore: number;
  }> {
    try {
      const prompt = `Analyze this business idea and provide:
1. Primary category (tech, finance, health, social, education, entertainment, sustainability, other)
2. 3-5 relevant tags
3. Sentiment score (-1 to 1, where -1 is negative, 0 is neutral, 1 is positive)
4. Innovation score (0 to 1, how novel/innovative the idea is)

Idea: "${content}"

Respond in JSON format:
{
  "category": "...",
  "tags": ["...", "..."],
  "sentimentScore": 0.5,
  "innovationScore": 0.7
}`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an AI that analyzes and categorizes business ideas. Respond only with valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.5,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');

      return {
        category: result.category || 'other',
        tags: result.tags || [],
        sentimentScore: Math.max(-1, Math.min(1, result.sentimentScore || 0)),
        innovationScore: Math.max(0, Math.min(1, result.innovationScore || 0.5)),
      };
    } catch (error) {
      console.error('Error analyzing idea:', error);
      return {
        category: 'other',
        tags: [],
        sentimentScore: 0,
        innovationScore: 0.5,
      };
    }
  }

  /**
   * Comprehensive incubator analysis for idea validation
   */
  async incubatorAnalysis(idea: {
    content: string;
    category?: string;
    tags: string[];
  }): Promise<{
    feasibilityScore: number;
    marketPotential: number;
    competitiveEdge: number;
    monetizationScore: number;
    overallScore: number;
    aiRecommendations: string[];
    risks: string[];
    nextSteps: string[];
    aiAnalysis: {
      marketResearch: any;
      competitors: any;
      swotAnalysis: any;
      roadmap: any;
    };
  }> {
    try {
      const prompt = `Perform a comprehensive incubator analysis for this business idea:

Idea: "${idea.content}"
Category: ${idea.category || 'Not specified'}
Tags: ${idea.tags.join(', ') || 'None'}

Provide a detailed analysis including:
1. Feasibility score (0-1): How practical/achievable is this idea?
2. Market potential (0-1): Size and growth potential of the market
3. Competitive edge (0-1): How differentiated is this from competitors?
4. Monetization score (0-1): How clear and viable is the revenue model?
5. Overall score (0-1): Combined assessment
6. AI recommendations: 3-5 actionable recommendations
7. Risks: 3-5 potential risks or challenges
8. Next steps: 3-5 specific action items to move forward
9. Market research: Brief market overview and trends
10. Competitors: 2-3 main competitors or similar solutions
11. SWOT analysis: Strengths, Weaknesses, Opportunities, Threats
12. Roadmap: High-level milestones for first 6-12 months

Respond in JSON format with all fields.`;

      const response = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: 'You are an expert startup advisor and business analyst. Provide thorough, realistic analysis. Respond only with valid JSON.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 2000,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');

      const feasibility = Math.max(0, Math.min(1, result.feasibilityScore || 0.5));
      const marketPotential = Math.max(0, Math.min(1, result.marketPotential || 0.5));
      const competitiveEdge = Math.max(0, Math.min(1, result.competitiveEdge || 0.5));
      const monetization = Math.max(0, Math.min(1, result.monetizationScore || 0.5));
      const overall = (feasibility + marketPotential + competitiveEdge + monetization) / 4;

      return {
        feasibilityScore: feasibility,
        marketPotential,
        competitiveEdge,
        monetizationScore: monetization,
        overallScore: overall,
        aiRecommendations: result.aiRecommendations || [],
        risks: result.risks || [],
        nextSteps: result.nextSteps || [],
        aiAnalysis: {
          marketResearch: result.marketResearch || {},
          competitors: result.competitors || [],
          swotAnalysis: result.swotAnalysis || {},
          roadmap: result.roadmap || [],
        },
      };
    } catch (error) {
      console.error('Error in incubator analysis:', error);
      throw error;
    }
  }
}

export const ideaMatcher = new IdeaMatcher();
