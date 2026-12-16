import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  formatDueDate,
  isTaskOverdue,
} from '../../utils/constants';

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleSubtask,
}) {
  const priorityMeta =
    TASK_PRIORITIES.find((p) => p.value === task.priority) || TASK_PRIORITIES[1];
  const statusMeta =
    TASK_STATUSES.find((s) => s.value === task.status) || TASK_STATUSES[0];

  const overdue = isTaskOverdue(task);
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;
  const subtaskPct =
    subtasks.length > 0 ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:shadow-none ${
        task.status === 'completed'
          ? 'border-slate-200/80 bg-white/60 opacity-85 dark:border-slate-800/60 dark:bg-slate-900/35'
          : overdue
            ? 'border-rose-300 bg-white/90 hover:border-rose-400 hover:shadow-rose-500/10 dark:border-rose-500/35 dark:bg-slate-900/75 dark:hover:border-rose-500/55'
            : 'border-slate-200/90 bg-white/85 hover:border-indigo-300/80 hover:shadow-indigo-500/10 dark:border-slate-800/80 dark:bg-slate-900/70 dark:hover:border-slate-700'
      }`}
    >
      <div>
        {/* Top badges */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${priorityMeta.badge}`}>
              {priorityMeta.label}
            </span>
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badge}`}>
              {statusMeta.label}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300">
              <Tag className="h-3 w-3 text-slate-500 dark:text-slate-400" />
              {task.category}
            </span>
            {task.aiGenerated && (
              <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Sparkles className="h-2.5 w-2.5" />
                AI
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(task)}
              title="Edit task"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-300 cursor-pointer"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task._id)}
              title="Delete task"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Title & Description */}
        <h3
          className={`text-base font-semibold leading-snug ${
            task.status === 'completed'
              ? 'text-slate-400 line-through'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {task.description}
          </p>
        )}

        {/* Subtasks Checklist */}
        {subtasks.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800/80 dark:bg-slate-950/60">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Action Steps</span>
              <span className="text-slate-500 dark:text-slate-400">
                {completedSubtasks}/{subtasks.length} ({subtaskPct}%)
              </span>
            </div>
            <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${subtaskPct}%` }}
              />
            </div>
            <ul className="space-y-1.5">
              {subtasks.map((sub, idx) => (
                <li key={sub._id || idx}>
                  <button
                    type="button"
                    onClick={() => onToggleSubtask(task, idx)}
                    className="flex w-full items-start gap-2 text-left text-xs transition hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    {sub.completed ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    ) : (
                      <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                    )}
                    <span
                      className={
                        sub.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {sub.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer: Deadline & Quick Status Switch */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5 text-xs">
          {task.dueDate ? (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              {formatDueDate(task.dueDate)}
              {overdue && ' (Overdue)'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              No deadline
            </span>
          )}
        </div>

        <select
          aria-label="Change task status"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 cursor-pointer"
        >
          {TASK_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
