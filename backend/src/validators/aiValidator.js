import { z } from 'zod';
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../models/Task.js';

export const generateDescriptionSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(160),
  category: z.enum(TASK_CATEGORIES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
});

export const breakdownTaskSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(160),
  description: z.string().trim().max(2000).optional().default(''),
  category: z.enum(TASK_CATEGORIES).optional(),
});
