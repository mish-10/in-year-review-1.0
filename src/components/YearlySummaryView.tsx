import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { NavSection, YearlyMetrics } from '../types';
import { SHORT_MONTHS } from '../utils/analyzer';
import { MonthlyActivityChart, YearlyStatisticsChart } from './Charts';

interface YearlySummaryViewProps {
  metrics: YearlyMetrics;
  selectedYear: number | 'all';
  onNavigate: (section: NavSection) => void;
}

type EntryFilter = 'all' | 'achievements' | 'milestones';

export function YearlySummaryView({
  metrics,
  selectedYear,
  onNavigate,
}: YearlySummaryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<EntryFilter>('all');
  const [monthFilter, setMonthFilter] = useState<number | 'all'>('all');

  const filteredEntries = useMemo(() => {
    const base =
      filterType === 'achievements'
        ? metrics.achievements
        : filterType === 'milestones'
        ? metrics.milestones
        : metrics.activities;

    const q = searchQuery.trim().toLowerCase();

    return base.filter((entry) => {
      if (monthFilter !== 'all' && entry.monthIndex !== monthFilter) {
        return false;
      }
      if (
        q &&
        !entry.text.toLowerCase().includes(q) &&
        !entry.documentName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [metrics, filterType, monthFilter, searchQuery]);

  const yearLabel = selectedYear === 'all' ? 'All Years' : String(selectedYear);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Yearly Summary ({yearLabel})
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Consolidated calculations, monthly table, and rule-matched highlights from your uploaded files.
        </p>
      </section>

      {/* Predefined Calculation Highlights */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.04)]">
          <p className="text-xs text-slate-500">Most Active Month</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900">
            {metrics.mostActiveMonth ? metrics.mostActiveMonth.name : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.mostActiveMonth
              ? `${metrics.mostActiveMonth.count} extracted activities`
              : 'No monthly records yet'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.04)]">
          <p className="text-xs text-slate-500">Achievement Rate</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900 tabular-nums">
            {metrics.achievementRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.totalAchievements} of {metrics.totalActivities} entries matched
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.04)]">
          <p className="text-xs text-slate-500">Highest Volume File</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900 truncate">
            {metrics.peakDocument ? metrics.peakDocument.name : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.peakDocument
              ? `${metrics.peakDocument.count} activities extracted`
              : 'Upload files to compare'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.04)]">
          <p className="text-xs text-slate-500">Total Content Volume</p>
          <p className="mt-1.5 text-xl font-semibold text-slate-900 tabular-nums">
            {metrics.totalWords.toLocaleString()} words
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.totalLines.toLocaleString()} lines across {metrics.totalDocuments} files
          </p>
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <MonthlyActivityChart
            metrics={metrics}
            onNavigateUpload={() => onNavigate('upload')}
          />
        </div>
        <div className="xl:col-span-5">
          <YearlyStatisticsChart metrics={metrics} />
        </div>
      </section>

      {/* Extracted Entries Explorer */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
        <div className="flex flex-col gap-4 pb-5 border-b border-slate-200 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Extracted Activities, Achievements & Milestones
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              Showing {filteredEntries.length} matching entries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Type Filter */}
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'achievements', label: 'Achievements' },
                  { id: 'milestones', label: 'Milestones' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    filterType === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Month Dropdown */}
            <select
              value={monthFilter}
              onChange={(e) =>
                setMonthFilter(
                  e.target.value === 'all' ? 'all' : Number(e.target.value)
                )
              }
              aria-label="Filter by month"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All Months</option>
              {SHORT_MONTHS.map((m, idx) => (
                <option key={m} value={idx}>
                  {m}
                </option>
              ))}
            </select>

            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search extracted text..."
                className="w-48 sm:w-56 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              {metrics.totalActivities === 0
                ? 'No documents analyzed yet'
                : 'No entries match your current filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.totalActivities === 0
                ? 'Upload files in the Upload Documents tab to inspect rule-based extractions.'
                : 'Try clearing your search query or selecting All Months.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredEntries.slice(0, 80).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="text-sm text-slate-900">{entry.text}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {entry.documentName} · {entry.category}
                    {entry.matchedKeywords.length > 0
                      ? ` · Matched: ${entry.matchedKeywords.slice(0, 3).join(', ')}`
                      : ''}
                  </p>
                </div>
                <div className="shrink-0 text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                  {SHORT_MONTHS[entry.monthIndex]} {entry.year}
                  {entry.isAchievement ? ' · Achievement' : ''}
                  {entry.isMilestone ? ' · Milestone' : ''}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Monthly Tabular Breakdown */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
        <h2 className="text-base font-semibold text-slate-900 pb-4 border-b border-slate-200">
          Monthly Breakdown Table
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 pr-4">Month</th>
                <th className="py-3 px-4 text-right">Activities</th>
                <th className="py-3 px-4 text-right">Achievements</th>
                <th className="py-3 pl-4 text-right">Milestones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.monthlyStats.map((m) => (
                <tr key={m.monthName} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {m.monthName}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {m.activities}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-xs text-emerald-700 tabular-nums">
                    {m.achievements}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono text-xs text-slate-900 tabular-nums">
                    {m.milestones}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
