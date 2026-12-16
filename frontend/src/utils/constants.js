export const TASK_PRIORITIES = [
  { value: 'low', label: 'Low', badge: 'bg-slate-800 text-slate-300 border-slate-700' },
  { value: 'medium', label: 'Medium', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { value: 'high', label: 'High', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { value: 'urgent', label: 'Urgent', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
];

export const TASK_STATUSES = [
  { value: 'todo', label: 'To Do', badge: 'bg-slate-800 text-slate-300 border-slate-700' },
  { value: 'in_progress', label: 'In Progress', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  { value: 'completed', label: 'Completed', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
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
