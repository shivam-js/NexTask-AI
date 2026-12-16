import { TASK_PRIORITIES, TASK_STATUSES } from '../../utils/constants';

export function ProgressCharts({ stats }) {
  const total = stats?.total || 0;
  const subtaskTotal = stats?.subtasks?.total || 0;
  const subtaskDone = stats?.subtasks?.completed || 0;
  const subtaskRate = subtaskTotal > 0 ? Math.round((subtaskDone / subtaskTotal) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Status Breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/60 dark:shadow-none">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Workflow Progress</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Subtasks: {subtaskDone}/{subtaskTotal} ({subtaskRate}%)
          </span>
        </div>

        <div className="space-y-3">
          {TASK_STATUSES.map((s) => {
            const count = stats?.byStatus?.[s.value] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            const barColor =
              s.value === 'completed'
                ? 'bg-emerald-500'
                : s.value === 'in_progress'
                  ? 'bg-indigo-500'
                  : 'bg-slate-400 dark:bg-slate-500';

            return (
              <div key={s.value}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{s.label}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/60 dark:shadow-none">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Priority Distribution</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">{total} total tasks</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TASK_PRIORITIES.map((p) => {
            const count = stats?.byPriority?.[p.value] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div
                key={p.value}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <span className={`inline-flex w-fit rounded-md border px-2 py-0.5 text-[11px] font-semibold ${p.badge}`}>
                  {p.label}
                </span>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{count}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{pct}% of workload</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
