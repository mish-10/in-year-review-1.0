import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  Trash2,
} from 'lucide-react';
import { AnalyzedDocument, NavSection } from '../types';
import { formatBytes, SHORT_MONTHS } from '../utils/analyzer';
import { UploadZone } from './UploadZone';

interface UploadDocumentsViewProps {
  documents: AnalyzedDocument[];
  isProcessing: boolean;
  lastUploadNotice: string | null;
  uploadError: string | null;
  initialInspectDocId: string | null;
  onFilesSelected: (files: FileList | File[]) => Promise<void>;
  onAnalyzePastedText: (title: string, text: string) => void;
  onRemoveDocument: (id: string) => void;
  onClearAll: () => void;
  onNavigate: (section: NavSection) => void;
}

export function UploadDocumentsView({
  documents,
  isProcessing,
  lastUploadNotice,
  uploadError,
  initialInspectDocId,
  onFilesSelected,
  onAnalyzePastedText,
  onRemoveDocument,
  onClearAll,
  onNavigate,
}: UploadDocumentsViewProps) {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    initialInspectDocId
  );
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteBody, setPasteBody] = useState('');

  useEffect(() => {
    if (initialInspectDocId) {
      setSelectedDocId(initialInspectDocId);
    }
  }, [initialInspectDocId]);

  const inspectedDoc =
    documents.find((d) => d.id === selectedDocId) ?? documents[0] ?? null;

  const handlePasteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pasteBody.trim()) return;
    onAnalyzePastedText(
      pasteTitle.trim() || `Year Notes (${new Date().toLocaleDateString()})`,
      pasteBody.trim()
    );
    setPasteTitle('');
    setPasteBody('');
    setShowPasteBox(false);
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Upload Documents
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload PDFs, Word documents, text logs, CSVs, or JSON files to generate extracted activities, achievements, and milestones immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {showPasteBox ? 'Close Text Input' : 'Paste Notes Directly'}
          </button>

          {documents.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap"
            >
              Clear All Documents
            </button>
          )}
        </div>
      </section>

      {lastUploadNotice && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-950">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{lastUploadNotice}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('summary')}
              className="text-xs font-medium text-emerald-800 hover:text-emerald-950 whitespace-nowrap"
            >
              View Yearly Summary
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
            >
              <span>Generate Report</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-900">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{uploadError}</span>
        </div>
      )}

      {showPasteBox && (
        <form
          onSubmit={handlePasteSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Paste Annual Notes or Activity Log
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Include month names or dates on lines (e.g. "March: Completed quarterly audit") for accurate monthly charting.
            </p>
          </div>
          <input
            type="text"
            value={pasteTitle}
            onChange={(e) => setPasteTitle(e.target.value)}
            placeholder="Document title (e.g. 2026 Accomplishments.txt)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          <textarea
            rows={6}
            value={pasteBody}
            onChange={(e) => setPasteBody(e.target.value)}
            placeholder="Paste one activity, achievement, or milestone per line..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowPasteBox(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!pasteBody.trim()}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Analyze Pasted Text
            </button>
          </div>
        </form>
      )}

      <UploadZone
        onFilesSelected={onFilesSelected}
        isProcessing={isProcessing}
      />

      {/* Immediate Generated Output & File Inspector (shown right after upload!) */}
      {documents.length > 0 && (
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Uploaded Files ({documents.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                Download Report
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-3 pr-4">Document</th>
                    <th className="py-3 px-3 text-right">Words</th>
                    <th className="py-3 px-3 text-right">Activities</th>
                    <th className="py-3 px-3 text-right">Achievements</th>
                    <th className="py-3 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {documents.map((doc) => {
                    const isSelected = inspectedDoc?.id === doc.id;
                    return (
                      <tr
                        key={doc.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="h-4 w-4 shrink-0 text-blue-600" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900 max-w-[180px]">
                                {doc.name}
                              </p>
                              <p className="text-xs text-slate-500 tabular-nums">
                                {formatBytes(doc.sizeBytes)} · {doc.documentYear}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {doc.wordCount.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-900 tabular-nums">
                          {doc.activityCount}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-emerald-700 font-medium tabular-nums">
                          {doc.achievementCount}
                        </td>
                        <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedDocId(doc.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors mr-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Output</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveDocument(doc.id)}
                            className="inline-flex items-center rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            aria-label={`Remove ${doc.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Generated Extraction Output Panel */}
          <div className="xl:col-span-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
            {inspectedDoc ? (
              <div>
                <div className="pb-4 border-b border-slate-200 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-blue-600">
                      Generated Analysis Output
                    </p>
                    <h3 className="mt-1 truncate text-base font-semibold text-slate-900">
                      {inspectedDoc.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {inspectedDoc.activityCount} activities · {inspectedDoc.achievementCount} achievements · {inspectedDoc.milestoneCount} milestones
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('overview')}
                    className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Open Dashboard
                  </button>
                </div>

                {inspectedDoc.extractionNote && (
                  <p className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    {inspectedDoc.extractionNote}
                  </p>
                )}

                <div className="mt-4 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {inspectedDoc.entries.length === 0 ? (
                    <div className="py-6 text-center space-y-2">
                      <p className="text-xs font-medium text-slate-800">
                        No extractable text lines found in this file.
                      </p>
                      <p className="text-xs text-slate-500">
                        If this is a scanned image PDF, export it with selectable text or paste the notes directly above.
                      </p>
                    </div>
                  ) : (
                    inspectedDoc.entries.slice(0, 60).map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                      >
                        <p className="text-xs leading-relaxed text-slate-900">
                          {entry.text}
                        </p>
                        <p className="mt-1.5 text-[11px] text-slate-500">
                          {SHORT_MONTHS[entry.monthIndex]} {entry.year} · {entry.category}
                          {entry.isAchievement ? ' · Achievement' : ''}
                          {entry.isMilestone ? ' · Milestone' : ''}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* Rule-Based Extraction Guide */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)]">
        <h2 className="text-base font-semibold text-slate-900">
          How Rule-Based Extraction Works
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <p className="text-sm font-medium text-slate-900">
              1. Text & Document Parsing
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Extracts text from PDF pages, Word (.docx) paragraphs, .txt/.md/.log lines, CSV rows, and JSON entries locally in your browser.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">
              2. Date & Month Matching
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Detects month names (Jan–Dec), numeric dates (YYYY-MM-DD, MM/DD), and quarters (Q1–Q4), falling back to file dates when omitted.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">
              3. Keyword Classification
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Classifies entries into Achievements (e.g., completed, shipped, won, improved) and Milestones (e.g., launch, release, phase, target met).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
