import { ArrowRight, CheckCircle2, FileText, Trash2 } from 'lucide-react';
import { AnalyzedDocument, NavSection, YearlyMetrics } from '../types';
import { formatBytes, SHORT_MONTHS } from '../utils/analyzer';
import { MonthlyActivityChart, YearlyStatisticsChart } from './Charts';
import { SummaryCards } from './SummaryCards';
import { UploadZone } from './UploadZone';

interface OverviewViewProps {
  documents: AnalyzedDocument[];
  metrics: YearlyMetrics;
  selectedYear: number | 'all';
  isProcessing: boolean;
  lastUploadNotice: string | null;
  onFilesSelected: (files: FileList | File[]) => Promise<void>;
  onRemoveDocument: (id: string) => void;
  onInspectDocument: (id: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function OverviewView({
  documents,
  metrics,
  selectedYear,
  isProcessing,
  lastUploadNotice,
  onFilesSelected,
  onRemoveDocument,
  onInspectDocument,
  onNavigate,
}: OverviewViewProps) {
  const yearLabel = selectedYear === 'all' ? 'Year-End' : String(selectedYear);
  const topHighlights = [
    ...metrics.milestones.slice(0, 2),
    ...metrics.achievements.filter(
      (a) => !metrics.milestones.slice(0, 2).some((m) => m.id === a.id)
    ),
  ].slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Executive Midnight Navy Welcome Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0B132B] via-[#131F3D] to-[#1B2C54] p-6 sm:p-8 text-white shadow-[0_12px_32px_-8px_rgba(11,19,43,0.28)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-blue-300">
              {yearLabel} Overview
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
              Welcome to your Year-in-Review workspace
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
              {metrics.totalDocuments === 0
                ? 'Upload your annual notes, PDFs, Word docs, CSV records, or Markdown logs to extract activities, match achievements and milestones using predefined rules, and compile a clean yearly summary.'
                : `You have processed ${metrics.totalDocuments} ${
                    metrics.totalDocuments === 1 ? 'document' : 'documents'
                  } totaling ${metrics.totalWords.toLocaleString()} words. Rule-based extraction identified ${
                    metrics.totalActivities
                  } activities, ${metrics.totalAchievements} achievements, and ${
                    metrics.totalMilestones
                  } milestones${
                    metrics.mostActiveMonth
                      ? `, with peak activity in ${metrics.mostActiveMonth.name}.`
                      : '.'
                  }`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              <span>Upload Documents</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              Generate &amp; Download Report
            </button>
          </div>
        </div>
      </section>

      {lastUploadNotice && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-950">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{lastUploadNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('summary')}
            className="text-xs font-medium text-emerald-800 hover:text-emerald-950 whitespace-nowrap"
          >
            View Breakdown
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <SummaryCards metrics={metrics} />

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

      {/* Quick Upload + Recent Documents */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <UploadZone
            onFilesSelected={onFilesSelected}
            isProcessing={isProcessing}
            compact
          />
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Processed Documents
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any document to inspect extracted lines and matched rules
              </p>
            </div>
            {documents.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                Manage All
              </button>
            )}
          </div>

          {documents.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                No documents uploaded yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Drop a .pdf, .docx, .txt, .md, .csv, or .json file on the left to begin extracting yearly metrics.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {documents.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onInspectDocument(doc.id)}
                    className="flex items-center gap-3 min-w-0 text-left hover:opacity-80 transition-opacity"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {doc.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {formatBytes(doc.sizeBytes)} · {doc.wordCount.toLocaleString()} words · {doc.activityCount} activities · {doc.achievementCount} achievements
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveDocument(doc.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
                    aria-label={`Remove ${doc.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Extracted Highlights Preview */}
      {topHighlights.length > 0 && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Extracted Highlights
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Top achievements and milestones matched from your uploaded documents
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('summary')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
            >
              View All Entries
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {topHighlights.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <p className="text-sm text-slate-900">{item.text}</p>
                <p className="shrink-0 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  {SHORT_MONTHS[item.monthIndex]} {item.year} ·{' '}
                  {item.isMilestone ? 'Milestone' : 'Achievement'} ·{' '}
                  {item.documentName}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
