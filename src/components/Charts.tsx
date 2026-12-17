import { useState } from 'react';
import { YearlyMetrics } from '../types';

interface ChartsProps {
  metrics: YearlyMetrics;
  onNavigateUpload?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Work & Projects': '#0F172A',
  'Learning & Growth': '#2563EB',
  'Team & Collaboration': '#0D9488',
  'General Notes': '#94A3B8',
};

export function MonthlyActivityChart({
  metrics,
  onNavigateUpload,
}: ChartsProps) {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const maxVal = Math.max(
    4,
    ...metrics.monthlyStats.map((m) => m.activities)
  );
  const hasData = metrics.totalActivities > 0;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Monthly Activity
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Activities, achievements, and milestones across the 12-month cycle
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs text-slate-600">
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
            Activities
          </span>
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Achievements
          </span>
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-900" />
            Milestones
          </span>
        </div>
      </div>

      {!hasData ? (
        <div className="my-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">
            No monthly activity extracted yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Upload your notes, PDFs, Word docs, or CSV summaries to visualize month-by-month activity counts.
          </p>
          {onNavigateUpload && (
            <button
              type="button"
              onClick={onNavigateUpload}
              className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Upload Documents
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <div className="relative h-60 flex items-end gap-2 sm:gap-3 pt-8 pb-2 border-b border-slate-200">
            {/* Horizontal reference lines */}
            <div
              className="pointer-events-none absolute inset-x-0 top-8 bottom-2 flex flex-col justify-between"
              aria-hidden="true"
            >
              {[1, 0.75, 0.5, 0.25].map((ratio) => (
                <div
                  key={ratio}
                  className="flex items-center w-full border-t border-dashed border-slate-200/80"
                >
                  <span className="-mt-4 pr-2 text-[11px] font-mono text-slate-400 tabular-nums">
                    {Math.round(maxVal * ratio)}
                  </span>
                </div>
              ))}
            </div>

            {metrics.monthlyStats.map((month) => {
              const activityPct = Math.round((month.activities / maxVal) * 100);
              const achievementPct = Math.round(
                (month.achievements / maxVal) * 100
              );
              const milestonePct = Math.round(
                (month.milestones / maxVal) * 100
              );
              const isHovered = hoveredMonth === month.monthIndex;

              return (
                <div
                  key={month.shortName}
                  onMouseEnter={() => setHoveredMonth(month.monthIndex)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="relative flex-1 h-full flex items-end justify-center gap-1 group cursor-default"
                >
                  {isHovered && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 whitespace-nowrap rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-lg">
                      <p className="font-medium">{month.monthName}</p>
                      <p className="mt-0.5 text-slate-300 tabular-nums">
                        {month.activities} activities · {month.achievements} achievements · {month.milestones} milestones
                      </p>
                    </div>
                  )}

                  {/* Activity bar */}
                  <div
                    className="w-full max-w-[16px] rounded-t-md bg-blue-500 transition-all duration-200 group-hover:bg-blue-600"
                    style={{
                      height: `${
                        month.activities > 0 ? Math.max(6, activityPct) : 0
                      }%`,
                    }}
                  />

                  {/* Achievement bar */}
                  <div
                    className="w-full max-w-[10px] rounded-t-md bg-emerald-500 transition-all duration-200 group-hover:bg-emerald-600"
                    style={{
                      height: `${
                        month.achievements > 0 ? Math.max(6, achievementPct) : 0
                      }%`,
                    }}
                  />

                  {/* Milestone bar */}
                  <div
                    className="hidden sm:block w-full max-w-[8px] rounded-t-md bg-slate-900 transition-all duration-200"
                    style={{
                      height: `${
                        month.milestones > 0 ? Math.max(6, milestonePct) : 0
                      }%`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* X-Axis Labels */}
          <div className="mt-2.5 flex items-center gap-2 sm:gap-3">
            {metrics.monthlyStats.map((month) => (
              <div
                key={month.shortName}
                className="flex-1 text-center text-[11px] font-medium text-slate-500"
              >
                {month.shortName}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function YearlyStatisticsChart({ metrics }: ChartsProps) {
  const hasData = metrics.totalActivities > 0;
  const totalEntries = Math.max(1, metrics.totalActivities);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const segments = metrics.categoryBreakdown.map((item) => {
    const fraction = hasData ? item.count / totalEntries : 0;
    const strokeLength = fraction * circumference;
    const seg = {
      ...item,
      color: CATEGORY_COLORS[item.category] || '#94A3B8',
      strokeDasharray: `${strokeLength} ${circumference}`,
      strokeDashoffset: -cumulativeOffset,
    };
    cumulativeOffset += strokeLength;
    return seg;
  });

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] flex flex-col justify-between">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Yearly Statistics
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Rule-based category mix and predefined annual ratios
        </p>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
        {/* Donut Chart */}
        <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label="Category distribution chart"
          >
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="16"
            />
            {hasData &&
              segments.map((seg) =>
                seg.count > 0 ? (
                  <circle
                    key={seg.category}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={seg.strokeDasharray}
                    strokeDashoffset={seg.strokeDashoffset}
                  />
                ) : null
              )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">
              {metrics.totalActivities}
            </span>
            <span className="text-[11px] text-slate-500">Total Entries</span>
          </div>
        </div>

        {/* Horizontal Breakdown Bars */}
        <div className="w-full space-y-3.5">
          {segments.map((item) => (
            <div key={item.category}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-2 font-medium text-slate-800">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.category}
                </span>
                <span className="font-mono text-slate-600 tabular-nums">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${hasData ? item.percentage : 0}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Predefined Calculation Footer Strip */}
      <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-slate-500">Achievement Rate</p>
          <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
            {metrics.achievementRate}%
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Active Months</p>
          <p className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
            {metrics.activeMonthsCount} / 12
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Peak Month</p>
          <p className="mt-1 text-base font-semibold text-slate-900 truncate">
            {metrics.mostActiveMonth ? metrics.mostActiveMonth.name : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}
