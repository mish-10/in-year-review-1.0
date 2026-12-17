import { Activity, Award, FileText, Flag } from 'lucide-react';
import { YearlyMetrics } from '../types';

interface SummaryCardsProps {
  metrics: YearlyMetrics;
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
  const cards = [
    {
      label: 'Total Documents',
      value: metrics.totalDocuments,
      detail: `${metrics.totalWords.toLocaleString()} words extracted`,
      icon: FileText,
      iconBg: 'bg-slate-100 text-slate-800',
    },
    {
      label: 'Activities',
      value: metrics.totalActivities,
      detail:
        metrics.totalDocuments > 0
          ? `${metrics.avgEntriesPerDoc} avg. entries per file`
          : 'Waiting for document upload',
      icon: Activity,
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Achievements',
      value: metrics.totalAchievements,
      detail:
        metrics.totalActivities > 0
          ? `${metrics.achievementRate}% of logged activities`
          : 'Rule-based keyword matches',
      icon: Award,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Milestones',
      value: metrics.totalMilestones,
      detail:
        metrics.activeMonthsCount > 0
          ? `Across ${metrics.activeMonthsCount} active months`
          : 'Key launches & phase targets',
      icon: Flag,
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <section
      aria-label="Summary metrics"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-600">{card.label}</p>
                <p className="mt-2.5 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {card.value.toLocaleString()}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">{card.detail}</p>
          </div>
        );
      })}
    </section>
  );
}
