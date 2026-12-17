import { useEffect, useMemo, useState } from 'react';
import { FileUp, Menu } from 'lucide-react';
import { OverviewView } from './components/OverviewView';
import { ReportsView } from './components/ReportsView';
import { Sidebar } from './components/Sidebar';
import { UploadDocumentsView } from './components/UploadDocumentsView';
import { YearlySummaryView } from './components/YearlySummaryView';
import { AnalyzedDocument, NavSection } from './types';
import {
  analyzeRawDocument,
  analyzeUploadedFile,
  computeYearlyMetrics,
} from './utils/analyzer';

const STORAGE_KEY = 'year_in_review_analyst_docs_v1';

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Overview',
  upload: 'Upload Documents',
  summary: 'Yearly Summary',
  reports: 'Reports',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastUploadNotice, setLastUploadNotice] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [inspectDocId, setInspectDocId] = useState<string | null>(null);

  const [documents, setDocuments] = useState<AnalyzedDocument[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [documents]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const doc of documents) {
      years.add(doc.documentYear);
      for (const entry of doc.entries) {
        years.add(entry.year);
      }
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [documents]);

  const metrics = useMemo(
    () => computeYearlyMetrics(documents, selectedYear),
    [documents, selectedYear]
  );

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setIsProcessing(true);
    setLastUploadNotice(null);
    setUploadError(null);

    try {
      const analyzed = await Promise.all(
        files.map((f) => analyzeUploadedFile(f))
      );
      setDocuments((prev) => [...analyzed, ...prev]);
      if (analyzed[0]) {
        setInspectDocId(analyzed[0].id);
      }

      const totalNewActivities = analyzed.reduce(
        (sum, d) => sum + d.activityCount,
        0
      );
      const notes = analyzed
        .map((d) => d.extractionNote)
        .filter(Boolean);

      if (
        selectedYear !== 'all' &&
        !analyzed.some(
          (d) =>
            d.documentYear === selectedYear ||
            d.entries.some((e) => e.year === selectedYear)
        )
      ) {
        setSelectedYear('all');
      }

      if (totalNewActivities === 0) {
        setUploadError(
          notes[0] ??
            'Uploaded file contained no extractable text lines. Try a text-based PDF, .docx, .txt, .csv, or paste notes directly.'
        );
      } else {
        setLastUploadNotice(
          `Processed ${analyzed.length} ${
            analyzed.length === 1 ? 'file' : 'files'
          } and extracted ${totalNewActivities} activity ${
            totalNewActivities === 1 ? 'entry' : 'entries'
          }.`
        );
      }
    } catch {
      setUploadError(
        'Could not process one or more files. Please check the file format and try again.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnalyzePastedText = (title: string, text: string) => {
    const doc = analyzeRawDocument({
      name: title.endsWith('.txt') ? title : `${title}.txt`,
      sizeBytes: new Blob([text]).size,
      extension: 'txt',
      rawText: text,
      fallbackDate: new Date(),
    });
    setDocuments((prev) => [doc, ...prev]);
    setInspectDocId(doc.id);
    setUploadError(null);
    setLastUploadNotice(
      `Analyzed "${doc.name}" and extracted ${doc.activityCount} activity ${
        doc.activityCount === 1 ? 'entry' : 'entries'
      }.`
    );
  };

  const handleRemoveDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    if (inspectDocId === id) {
      setInspectDocId(null);
    }
  };

  const handleInspectDocument = (id: string) => {
    setInspectDocId(id);
    setActiveSection('upload');
  };

  const handleClearAll = () => {
    setDocuments([]);
    setSelectedYear('all');
    setLastUploadNotice(null);
    setUploadError(null);
    setInspectDocId(null);
  };

  return (
    <div className="min-h-screen flex bg-[#F3F5F8] text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        availableYears={availableYears}
        selectedYear={selectedYear}
        onSelectYear={setSelectedYear}
        totalDocuments={documents.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-900 hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">
                Year-in-Review
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('upload')}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>Upload Documents</span>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-5 py-7 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1200px]">
            {activeSection === 'overview' && (
              <OverviewView
                documents={documents}
                metrics={metrics}
                selectedYear={selectedYear}
                isProcessing={isProcessing}
                lastUploadNotice={lastUploadNotice}
                onFilesSelected={handleFilesSelected}
                onRemoveDocument={handleRemoveDocument}
                onInspectDocument={handleInspectDocument}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'upload' && (
              <UploadDocumentsView
                documents={documents}
                isProcessing={isProcessing}
                lastUploadNotice={lastUploadNotice}
                uploadError={uploadError}
                initialInspectDocId={inspectDocId}
                onFilesSelected={handleFilesSelected}
                onAnalyzePastedText={handleAnalyzePastedText}
                onRemoveDocument={handleRemoveDocument}
                onClearAll={handleClearAll}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'summary' && (
              <YearlySummaryView
                metrics={metrics}
                selectedYear={selectedYear}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'reports' && (
              <ReportsView
                documents={documents}
                metrics={metrics}
                selectedYear={selectedYear}
                onNavigate={setActiveSection}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
