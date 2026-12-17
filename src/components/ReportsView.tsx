import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Printer,
  RefreshCw,
} from 'lucide-react';
import { AnalyzedDocument, NavSection, YearlyMetrics } from '../types';
import {
  buildHtmlReport,
  buildTextReport,
  formatBytes,
  SHORT_MONTHS,
} from '../utils/analyzer';

interface ReportsViewProps {
  documents: AnalyzedDocument[];
  metrics: YearlyMetrics;
  selectedYear: number | 'all';
  onNavigate?: (section: NavSection) => void;
}

interface GeneratedReportSnapshot {
  title: string;
  author: string;
  generatedAt: string;
  textContent: string;
  htmlContent: string;
  documentCount: number;
  activityCount: number;
  achievementCount: number;
  milestoneCount: number;
}

export function ReportsView({
  documents,
  metrics,
  selectedYear,
  onNavigate,
}: ReportsViewProps) {
  const yearLabel = selectedYear === 'all' ? 'All Years' : String(selectedYear);

  const [reportTitle, setReportTitle] = useState(
    `Year-in-Review (${yearLabel})`
  );
  const [authorName, setAuthorName] = useState('');
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeMonthly, setIncludeMonthly] = useState(true);
  const [includeAchievements, setIncludeAchievements] = useState(true);
  const [includeMilestones, setIncludeMilestones] = useState(true);
  const [includeDocuments, setIncludeDocuments] = useState(true);

  const [generatedSnapshot, setGeneratedSnapshot] =
    useState<GeneratedReportSnapshot | null>(null);
  const [previewMode, setPreviewMode] = useState<'formatted' | 'text'>(
    'formatted'
  );
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const outputRef = useRef<HTMLDivElement | null>(null);

  const buildSnapshot = (): GeneratedReportSnapshot => {
    const title = reportTitle.trim() || `Year-in-Review (${yearLabel})`;
    const author = authorName.trim();
    const options = {
      title,
      author,
      includeSummary,
      includeMonthly,
      includeAchievements,
      includeMilestones,
      includeDocuments,
    };
    const rawTxt = buildTextReport(metrics, documents, selectedYear, options);
    const headerPrefix = `${title}${author ? `\nPrepared by: ${author}` : ''}\n\n`;
    const htmlContent = buildHtmlReport(
      metrics,
      documents,
      selectedYear,
      options
    );

    return {
      title,
      author,
      generatedAt: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
      textContent: headerPrefix + rawTxt,
      htmlContent,
      documentCount: metrics.totalDocuments,
      activityCount: metrics.totalActivities,
      achievementCount: metrics.totalAchievements,
      milestoneCount: metrics.totalMilestones,
    };
  };

  // Automatically keep generated report synced when documents or toggles change if already generated or documents exist
  useEffect(() => {
    if (documents.length > 0) {
      setGeneratedSnapshot(buildSnapshot());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    documents,
    selectedYear,
    includeSummary,
    includeMonthly,
    includeAchievements,
    includeMilestones,
    includeDocuments,
  ]);

  const activeReport = generatedSnapshot ?? buildSnapshot();

  const triggerDownload = (content: string, filename: string, mime: string) => {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      window.setTimeout(() => {
        if (a.parentNode) {
          a.parentNode.removeChild(a);
        }
        URL.revokeObjectURL(url);
      }, 1500);
      setActionNotice(`Downloaded ${filename}`);
    } catch {
      const encoded = `data:${mime},${encodeURIComponent(content)}`;
      const a = document.createElement('a');
      a.href = encoded;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setActionNotice(`Downloaded ${filename}`);
    }
  };

  const getSlug = () =>
    (reportTitle.trim() || `year-in-review-${yearLabel}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'year-in-review-report';

  const handleGenerateReport = () => {
    const snap = buildSnapshot();
    setGeneratedSnapshot(snap);
    setActionNotice(
      documents.length === 0
        ? `Generated empty report template at ${snap.generatedAt}. Upload documents to include extracted activities and achievements.`
        : `Generated report "${snap.title}" at ${snap.generatedAt} (${snap.activityCount} activities, ${snap.achievementCount} achievements, ${snap.milestoneCount} milestones).`
    );
    window.setTimeout(() => {
      outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleDownloadTxt = () => {
    const snap = buildSnapshot();
    setGeneratedSnapshot(snap);
    triggerDownload(snap.textContent, `${getSlug()}.txt`, 'text/plain;charset=utf-8');
  };

  const handleDownloadHtml = () => {
    const snap = buildSnapshot();
    setGeneratedSnapshot(snap);
    triggerDownload(snap.htmlContent, `${getSlug()}.html`, 'text/html;charset=utf-8');
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Month', 'Activities', 'Achievements', 'Milestones'],
      ...metrics.monthlyStats.map((m) => [
        m.monthName,
        String(m.activities),
        String(m.achievements),
        String(m.milestones),
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    triggerDownload(csv, `${getSlug()}-monthly.csv`, 'text/csv;charset=utf-8');
  };

  const handleDownloadJson = () => {
    const payload = {
      title: reportTitle.trim() || `Year-in-Review (${yearLabel})`,
      preparedBy: authorName.trim() || undefined,
      reviewPeriod: yearLabel,
      generatedAt: new Date().toISOString(),
      summary: {
        totalDocuments: metrics.totalDocuments,
        totalWords: metrics.totalWords,
        totalActivities: metrics.totalActivities,
        totalAchievements: metrics.totalAchievements,
        totalMilestones: metrics.totalMilestones,
        achievementRatePercent: metrics.achievementRate,
        activeMonthsCount: metrics.activeMonthsCount,
      },
      monthlyStats: metrics.monthlyStats,
      categoryBreakdown: metrics.categoryBreakdown,
      achievements: metrics.achievements.map((a) => ({
        month: SHORT_MONTHS[a.monthIndex],
        year: a.year,
        text: a.text,
        source: a.documentName,
      })),
      milestones: metrics.milestones.map((m) => ({
        month: SHORT_MONTHS[m.monthIndex],
        year: m.year,
        text: m.text,
        source: m.documentName,
      })),
    };
    triggerDownload(
      JSON.stringify(payload, null, 2),
      `${getSlug()}.json`,
      'application/json;charset=utf-8'
    );
  };

  const handleCopyText = async () => {
    const snap = buildSnapshot();
    setGeneratedSnapshot(snap);
    try {
      await navigator.clipboard.writeText(snap.textContent);
      setCopied(true);
      setActionNotice('Copied generated report text to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setPreviewMode('text');
      setActionNotice(
        'Switched to Plain Text view below — select and copy or use Download .TXT.'
      );
    }
  };

  return (
    <div className="space-y-8">
      <section className="no-print flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Generate your Year-in-Review report and download it in HTML, TXT, CSV, JSON, or printable PDF format.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleGenerateReport}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-medium text-white shadow-sm hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Generate Report</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Report (.HTML)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .TXT</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>.CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>.JSON</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </section>

      {documents.length === 0 && (
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-950">
          <span>
            No documents uploaded yet. Upload files first so your generated report contains extracted activities and achievements.
          </span>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-800 whitespace-nowrap"
            >
              Upload Documents
            </button>
          )}
        </div>
      )}

      {actionNotice && (
        <div className="no-print flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-950">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{actionNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Report Builder Options */}
        <aside className="no-print lg:col-span-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] h-fit space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Report Settings
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Customize report details and choose sections to include.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="report-title-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Report Title
              </label>
              <input
                id="report-title-input"
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="report-author-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Prepared By (optional)
              </label>
              <input
                id="report-author-input"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name or team"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2.5">
            <p className="text-xs font-medium text-slate-700">
              Included Sections
            </p>
            {[
              {
                label: 'Executive Summary',
                checked: includeSummary,
                onChange: setIncludeSummary,
              },
              {
                label: 'Monthly Activity Table',
                checked: includeMonthly,
                onChange: setIncludeMonthly,
              },
              {
                label: 'Extracted Achievements',
                checked: includeAchievements,
                onChange: setIncludeAchievements,
              },
              {
                label: 'Extracted Milestones',
                checked: includeMilestones,
                onChange: setIncludeMilestones,
              },
              {
                label: 'Document Inventory',
                checked: includeDocuments,
                onChange: setIncludeDocuments,
              },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-sm text-slate-900 cursor-pointer hover:bg-slate-50"
              >
                <span>{opt.label}</span>
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.onChange(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={handleGenerateReport}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </aside>

        {/* Generated Report Output Sheet */}
        <div ref={outputRef} className="lg:col-span-8 space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-xs">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-slate-900">
                Generated Report Output
              </span>
              <span className="text-slate-400">·</span>
              <span>
                {generatedSnapshot
                  ? `Compiled at ${generatedSnapshot.generatedAt}`
                  : 'Live Preview'}
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPreviewMode('formatted')}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  previewMode === 'formatted'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Formatted View
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('text')}
                className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  previewMode === 'text'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Plain Text (.TXT)
              </button>
            </div>
          </div>

          {previewMode === 'text' ? (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-800 overflow-x-auto">
                {activeReport.textContent}
              </pre>
            </div>
          ) : (
            <article className="rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-10 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] space-y-8">
              <div className="pb-6 border-b border-slate-200 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-blue-600">
                    Annual Summary Report · {yearLabel}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">
                    {activeReport.title}
                  </h2>
                  {activeReport.author && (
                    <p className="mt-1 text-xs text-slate-600">
                      Prepared by {activeReport.author}
                    </p>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  Generated at {activeReport.generatedAt}
                </p>
              </div>

              {includeSummary && (
                <section className="space-y-4">
                  <h3 className="text-base font-semibold text-slate-900">
                    01. Executive Summary
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                    <div>
                      <p className="text-xs text-slate-500">Documents</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                        {metrics.totalDocuments}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Activities</p>
                      <p className="mt-1 text-lg font-semibold text-blue-600 tabular-nums">
                        {metrics.totalActivities}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Achievements</p>
                      <p className="mt-1 text-lg font-semibold text-emerald-600 tabular-nums">
                        {metrics.totalAchievements}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Milestones</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                        {metrics.totalMilestones}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {metrics.totalDocuments === 0
                      ? 'No uploaded documents are currently included in this review period.'
                      : `Rule-based extraction processed ${metrics.totalWords.toLocaleString()} words across ${
                          metrics.totalDocuments
                        } documents. Activity spanned ${
                          metrics.activeMonthsCount
                        } of 12 months with an achievement match rate of ${
                          metrics.achievementRate
                        }%.`}
                  </p>
                </section>
              )}

              {includeMonthly && (
                <section className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    02. Monthly Breakdown
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-4">Month</th>
                          <th className="py-2 px-3 text-right">Activities</th>
                          <th className="py-2 px-3 text-right">Achievements</th>
                          <th className="py-2 pl-3 text-right">Milestones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {metrics.monthlyStats.map((m) => (
                          <tr key={m.monthName}>
                            <td className="py-2 pr-4 font-medium text-slate-900">
                              {m.monthName}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">
                              {m.activities}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-emerald-700">
                              {m.achievements}
                            </td>
                            <td className="py-2 pl-3 text-right font-mono tabular-nums text-slate-900">
                              {m.milestones}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {includeAchievements && (
                <section className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    03. Extracted Achievements ({metrics.achievements.length})
                  </h3>
                  {metrics.achievements.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No achievement entries matched yet.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm text-slate-900">
                      {metrics.achievements.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2"
                        >
                          <span>{item.text}</span>
                          <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                            {SHORT_MONTHS[item.monthIndex]} {item.year}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {includeMilestones && (
                <section className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    04. Extracted Milestones ({metrics.milestones.length})
                  </h3>
                  {metrics.milestones.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No milestone entries matched yet.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm text-slate-900">
                      {metrics.milestones.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-2"
                        >
                          <span>{item.text}</span>
                          <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                            {SHORT_MONTHS[item.monthIndex]} {item.year}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {includeDocuments && (
                <section className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-900">
                    05. Document Inventory ({documents.length})
                  </h3>
                  {documents.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No documents uploaded.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-xs text-slate-600">
                      {documents.map((doc) => (
                        <li
                          key={doc.id}
                          className="flex items-center justify-between border-b border-slate-100 pb-2"
                        >
                          <span className="font-medium text-slate-900">
                            {doc.name}
                          </span>
                          <span className="tabular-nums">
                            {formatBytes(doc.sizeBytes)} ·{' '}
                            {doc.wordCount.toLocaleString()} words ·{' '}
                            {doc.activityCount} activities
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
