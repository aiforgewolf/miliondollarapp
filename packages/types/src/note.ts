import { z } from 'zod';

// Note and knowledge management schemas and types

export const NoteSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1),
  content: z.string(),
  format: z.enum(['markdown', 'html', 'plain']).default('markdown'),
  tags: z.array(z.string()),
  folderId: z.string().uuid().optional(),
  linkedNotes: z.array(z.string().uuid()),
  integrationSource: z.string().optional(),
  integrationId: z.string().optional(),
  isPinned: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const CreateNoteSchema = NoteSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const UpdateNoteSchema = CreateNoteSchema.partial();

export type Note = z.infer<typeof NoteSchema>;
export type CreateNote = z.infer<typeof CreateNoteSchema>;
export type UpdateNote = z.infer<typeof UpdateNoteSchema>;

export interface NoteFolder {
  id: string;
  userId: string;
  name: string;
  parentId?: string;
  color?: string;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteSearchResult {
  note: Note;
  relevanceScore: number;
  matchedContent: string[];
}
