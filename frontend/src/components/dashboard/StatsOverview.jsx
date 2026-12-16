import { AlertTriangle, CheckCircle2, Clock, ListTodo } from 'lucide-react';

export function StatsOverview({ stats }) {
  const cards = [
    {
      label: 'Total Tasks',
      value: stats?.total ?? 0,
      sub: `${stats?.byStatus?.in_progress ?? 0} in progress`,
      icon: ListTodo,
      bar: 'from-indigo-500 to-violet-500',
      accent:
        'text-indigo-600 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-500/15 dark:border-indigo-500/30',
    },
    {
      label: 'Completion Rate',
      value: `${stats?.completionRate ?? 0}%`,
      sub: `${stats?.byStatus?.completed ?? 0} completed`,
      icon: CheckCircle2,
      bar: 'from-emerald-400 to-teal-500',
      accent:
        'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/30',
    },
    {
      label: 'Due Soon (48h)',
      value: stats?.dueSoon ?? 0,
      sub: `${stats?.completedThisWeek ?? 0} done this week`,
      icon: Clock,
      bar: 'from-amber-400 to-orange-500',
      accent:
        'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-500/15 dark:border-amber-500/30',
    },
    {
      label: 'Overdue',
      value: stats?.overdue ?? 0,
      sub: stats?.overdue > 0 ? 'Needs immediate triage' : 'All deadlines on track',
      icon: AlertTriangle,
      bar: stats?.overdue > 0 ? 'from-rose-500 to-pink-500' : 'from-slate-400 to-slate-500',
      accent:
        stats?.overdue > 0
          ? 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-500/30'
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
            className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/85 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-lg hover:shadow-indigo-500/10 dark:border-slate-800/80 dark:bg-slate-900/70 dark:shadow-none dark:hover:border-slate-700 dark:hover:shadow-indigo-500/5"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.bar} opacity-80`} />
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
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${card.accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
