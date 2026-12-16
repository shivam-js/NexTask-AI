export const TASK_PRIORITIES = [
  {
    value: 'low',
    label: 'Low',
    badge:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  {
    value: 'medium',
    label: 'Medium',
    badge:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  {
    value: 'high',
    label: 'High',
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  {
    value: 'urgent',
    label: 'Urgent',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
];

export const TASK_STATUSES = [
  {
    value: 'todo',
    label: 'To Do',
    badge:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  },
  {
    value: 'completed',
    label: 'Completed',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
];

export const TASK_CATEGORIES = [
  'Work',
  'Engineering',
  'Study',
  'Personal',
  'Health',
  'Finance',
  'Other',
];

export function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isTaskOverdue(task) {
  if (!task?.dueDate || task.status === 'completed') return false;
  return new Date(task.dueDate) < new Date();
}
