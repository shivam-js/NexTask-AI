import { AlertCircle, Lightbulb, RefreshCw, Sparkles, TrendingUp, Zap } from 'lucide-react';

const TYPE_STYLES = {
  warning: {
    icon: AlertCircle,
    style: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
  priority: {
    icon: Zap,
    style: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  efficiency: {
    icon: TrendingUp,
    style: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  },
  momentum: {
    icon: Sparkles,
    style: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  },
  insight: {
    icon: Lightbulb,
    style: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  onboarding: {
    icon: Sparkles,
    style: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  },
};

export function AICoachPanel({ data, loading, error, onRefresh }) {
  return (
    <section className="rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/50 via-slate-900/80 to-slate-900/90 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">AI Productivity Coach</h2>
              {data?.provider && (
                <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                  {data.provider === 'gemini'
                    ? 'Gemini AI'
                    : data.provider === 'groq'
                      ? 'Groq AI'
                      : 'Smart Engine'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {data?.summary || 'Analyzing your tasks for smart prioritization...'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500/50 hover:text-white disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Insights
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {(data?.suggestions || []).map((item, idx) => {
            const meta = TYPE_STYLES[item.type] || TYPE_STYLES.insight;
            const Icon = meta.icon;
            return (
              <div
                key={`${item.title}-${idx}`}
                className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 transition hover:border-slate-700"
              >
                <div className="flex items-start gap-2.5">
                  <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${meta.style}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
