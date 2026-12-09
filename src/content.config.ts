import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// NoteToSelf: one Markdown file per lesson, written as a runbook entry with the
// sections Symptom, Cause, Fix and Lesson.
const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()),
    summary: z.string(),
    project: z.string().optional(),
  }),
});

export const collections = { notes };
