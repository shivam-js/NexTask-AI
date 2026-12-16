import { z } from 'zod';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../models/Task.js';

const subtaskInputSchema = z.object({
  title: z.string().trim().min(1, 'Subtask title is required').max(200),
  completed: z.boolean().optional().default(false),
});

const dueDateSchema = z
  .union([z.string().datetime({ offset: true }), z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.date(), z.null()])
  .optional()
  .transform((val) => {
    if (!val) return null;
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  });

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(160, 'Task title cannot exceed 160 characters'),
  description: z.string().trim().max(2000).optional().default(''),
  priority: z.enum(TASK_PRIORITIES).optional().default('medium'),
  status: z.enum(TASK_STATUSES).optional().default('todo'),
  category: z.enum(TASK_CATEGORIES).optional().default('Work'),
  dueDate: dueDateSchema,
  subtasks: z.array(subtaskInputSchema).max(20).optional().default([]),
  aiGenerated: z.boolean().optional().default(false),
});

export const updateTaskSchema = createTaskSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const taskQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['all', ...TASK_STATUSES]).optional().default('all'),
  priority: z.enum(['all', ...TASK_PRIORITIES]).optional().default('all'),
  category: z.enum(['all', ...TASK_CATEGORIES]).optional().default('all'),
  overdue: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['createdAt', 'dueDate', 'priority', 'title', 'status']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});
