import { z } from 'zod';

// Financial data schemas and types

export const TransactionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  accountId: z.string().uuid(),
  amount: z.number(),
  currency: z.string().length(3), // ISO 4217
  category: z.string(),
  subcategory: z.string().optional(),
  description: z.string(),
  date: z.date(),
  merchant: z.string().optional(),
  pending: z.boolean().default(false),
  integrationSource: z.string().optional(),
  integrationId: z.string().optional(),
  tags: z.array(z.string()),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const AccountSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  type: z.enum(['checking', 'savings', 'credit', 'investment', 'loan', 'other']),
  balance: z.number(),
  currency: z.string().length(3),
  institution: z.string().optional(),
  integrationSource: z.string().optional(),
  integrationId: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const BudgetSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  category: z.string(),
  amount: z.number(),
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  startDate: z.date(),
  endDate: z.date().optional(),
  alerts: z.object({
    threshold: z.number().min(0).max(100), // percentage
    enabled: z.boolean(),
  }),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Transaction = z.infer<typeof TransactionSchema>;
export type Account = z.infer<typeof AccountSchema>;
export type Budget = z.infer<typeof BudgetSchema>;

export interface FinancialSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  topCategories: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  budgetStatus: Array<{
    category: string;
    spent: number;
    budget: number;
    remaining: number;
  }>;
}
