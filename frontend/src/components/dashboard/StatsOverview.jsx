import { AlertTriangle, CheckCircle2, Clock, ListTodo } from 'lucide-react';

export function StatsOverview({ stats }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats?.total ?? 0,
      sub: `${stats?.byStatus?.in_progress ?? 0} in progress`,
      icon: ListTodo,
      accent:
        'text-indigo-600 bg-indigo-50 border-indigo-200 dark:text-indigo-400 dark:bg-indigo-500/15 dark:border-indigo-500/30',
    },
    {
      label: 'Completion Rate',
      value: `${stats?.completionRate ?? 0}%`,
      sub: `${stats?.byStatus?.completed ?? 0} completed`,
      icon: CheckCircle2,
      accent:
        'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/15 dark:border-emerald-500/30',
    },
    {
      label: 'Due Soon (48h)',
      value: stats?.dueSoon ?? 0,
      sub: `${stats?.completedThisWeek ?? 0} done this week`,
      icon: Clock,
      accent:
        'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-500/15 dark:border-amber-500/30',
    },
    {
      label: 'Overdue',
      value: stats?.overdue ?? 0,
      sub: stats?.overdue > 0 ? 'Needs immediate triage' : 'All deadlines on track',
      icon: AlertTriangle,
      accent:
        stats?.overdue > 0
          ? 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-500/15 dark:border-rose-500/30'
          : 'text-slate-500 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/60 dark:shadow-none dark:hover:border-slate-700/80"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${card.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
