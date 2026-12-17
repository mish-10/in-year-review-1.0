import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AnalyzedDocument,
  CategoryStat,
  EntryCategory,
  ExtractedEntry,
  MonthlyStat,
  YearlyMetrics,
} from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const ACHIEVEMENT_KEYWORDS = [
  'achieved',
  'achievement',
  'accomplished',
  'completed',
  'finished',
  'shipped',
  'delivered',
  'won',
  'award',
  'awarded',
  'promoted',
  'promotion',
  'certified',
  'certification',
  'exceeded',
  'improved',
  'increased',
  'reduced',
  'solved',
  'resolved',
  'published',
  'approved',
  'graduated',
  'passed',
  'recognized',
  'recognition',
  'success',
  'successful',
  'earned',
  'secured',
  'built',
  'created',
  'developed',
  'implemented',
  'optimized',
  'streamlined',
  'saved',
  'reached',
  'led',
  'upgraded',
  'automated',
];

const MILESTONE_KEYWORDS = [
  'milestone',
  'launched',
  'launch',
  'release',
  'released',
  'phase',
  'anniversary',
  'kickoff',
  'rollout',
  'go-live',
  'golive',
  'deadline',
  'target',
  'goal',
  'major',
  'v1',
  'v2',
  'v3',
  'version',
  'q1',
  'q2',
  'q3',
  'q4',
  'first',
  'record',
  '100%',
  'deployed',
  'deployment',
  'completed',
];

const WORK_KEYWORDS = [
  'project',
  'feature',
  'client',
  'sprint',
  'release',
  'deploy',
  'deployed',
  'build',
  'built',
  'design',
  'designed',
  'report',
  'audit',
  'review',
  'budget',
  'campaign',
  'product',
  'pipeline',
  'migration',
  'task',
  'ticket',
  'delivered',
  'shipped',
  'system',
  'sales',
  'revenue',
  'developed',
  'implemented',
  'app',
  'service',
  'dashboard',
];

const LEARNING_KEYWORDS = [
  'learned',
  'learning',
  'course',
  'workshop',
  'training',
  'book',
  'read',
  'certification',
  'certified',
  'study',
  'studied',
  'conference',
  'seminar',
  'skill',
  'tutorial',
  'research',
  'degree',
  'exam',
  'practice',
];

const TEAM_KEYWORDS = [
  'team',
  'meeting',
  'mentored',
  'mentor',
  'collaborated',
  'collaboration',
  'onboarding',
  'onboarded',
  'hired',
  'interview',
  'presentation',
  'presented',
  'demo',
  'stakeholder',
  'cross-functional',
  'partnered',
  'led',
  'managed',
  'feedback',
  'organized',
];

const MONTH_PATTERNS: Array<{ index: number; regex: RegExp }> = [
  { index: 0, regex: /\b(january|jan)\b/i },
  { index: 1, regex: /\b(february|feb)\b/i },
  { index: 2, regex: /\b(march|mar)\b/i },
  { index: 3, regex: /\b(april|apr)\b/i },
  { index: 4, regex: /\b(may)\b/i },
  { index: 5, regex: /\b(june|jun)\b/i },
  { index: 6, regex: /\b(july|jul)\b/i },
  { index: 7, regex: /\b(august|aug)\b/i },
  { index: 8, regex: /\b(september|sept|sep)\b/i },
  { index: 9, regex: /\b(october|oct)\b/i },
  { index: 10, regex: /\b(november|nov)\b/i },
  { index: 11, regex: /\b(december|dec)\b/i },
];

function detectMonthInText(text: string): number | null {
  for (const { index, regex } of MONTH_PATTERNS) {
    if (regex.test(text)) {
      return index;
    }
  }

  const isoMatch = text.match(/\b20\d{2}[-/](0?[1-9]|1[0-2])(?:[-/]\d{1,2})?\b/);
  if (isoMatch) {
    const m = parseInt(isoMatch[1], 10);
    if (m >= 1 && m <= 12) return m - 1;
  }

  const slashMatch = text.match(/\b(0?[1-9]|1[0-2])\/(0?[1-9]|[12]\d|3[01])(?:\/20\d{2})?\b/);
  if (slashMatch) {
    const m = parseInt(slashMatch[1], 10);
    if (m >= 1 && m <= 12) return m - 1;
  }

  const quarterMatch = text.match(/\bQ([1-4])\b/i);
  if (quarterMatch) {
    const q = parseInt(quarterMatch[1], 10);
    return (q - 1) * 3 + 1;
  }

  return null;
}

function detectYearInText(text: string): number | null {
  const match = text.match(/\b(202[0-9]|201[5-9])\b/);
  return match ? parseInt(match[1], 10) : null;
}

function findMatchedKeywords(lowerText: string, dictionary: string[]): string[] {
  const matched: string[] = [];
  for (const kw of dictionary) {
    if (kw.includes(' ') || kw.includes('%') || kw.includes('-')) {
      if (lowerText.includes(kw)) matched.push(kw);
    } else {
      const regex = new RegExp(`\\b${kw}\\b`, 'i');
      if (regex.test(lowerText)) matched.push(kw);
    }
  }
  return matched;
}

function classifyCategory(lowerText: string): EntryCategory {
  const workScore = findMatchedKeywords(lowerText, WORK_KEYWORDS).length;
  const learnScore = findMatchedKeywords(lowerText, LEARNING_KEYWORDS).length;
  const teamScore = findMatchedKeywords(lowerText, TEAM_KEYWORDS).length;

  if (workScore === 0 && learnScore === 0 && teamScore === 0) {
    return 'General Notes';
  }
  if (learnScore >= workScore && learnScore >= teamScore) {
    return 'Learning & Growth';
  }
  if (teamScore > workScore && teamScore >= learnScore) {
    return 'Team & Collaboration';
  }
  return 'Work & Projects';
}

function cleanLine(raw: string): string {
  return raw
    .replace(/^[-*•+]+\s*/, '')
    .replace(/^\d+[.)]\s*/, '')
    .replace(/^#+\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitLongParagraphsIntoEntries(lines: string[]): string[] {
  const result: string[] = [];
  for (const rawLine of lines) {
    const line = cleanLine(rawLine);
    if (!line || line.length < 4 || /^[-=_*]{3,}$/.test(line)) continue;

    if (line.length > 140) {
      const sentences = line
        .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
        .map((s) => cleanLine(s))
        .filter((s) => s.length >= 4);
      if (sentences.length > 1) {
        result.push(...sentences);
        continue;
      }
    }
    result.push(line);
  }
  return result;
}

function extractLinesFromJson(rawText: string): string[] {
  try {
    const parsed = JSON.parse(rawText);
    const lines: string[] = [];

    const walk = (node: unknown, prefix = '') => {
      if (node == null) return;
      if (typeof node === 'string') {
        const trimmed = node.trim();
        if (trimmed.length >= 4) {
          lines.push(prefix ? `${prefix}: ${trimmed}` : trimmed);
        }
      } else if (Array.isArray(node)) {
        for (const item of node) {
          if (item && typeof item === 'object' && !Array.isArray(item)) {
            const obj = item as Record<string, unknown>;
            const summaryParts = Object.entries(obj)
              .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
              .map(([k, v]) => `${k}: ${String(v)}`);
            if (summaryParts.length > 0) {
              lines.push(summaryParts.join(' · '));
            } else {
              walk(item);
            }
          } else {
            walk(item);
          }
        }
      } else if (typeof node === 'object') {
        for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
          if (typeof val === 'string' || typeof val === 'number') {
            lines.push(`${key}: ${String(val)}`);
          } else {
            walk(val, key);
          }
        }
      }
    };

    walk(parsed);
    return lines;
  } catch {
    return rawText.split(/\r?\n/);
  }
}

function extractLinesFromCsv(rawText: string): string[] {
  const rows = rawText
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean);
  if (rows.length <= 1) return rows;

  const headers = rows[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim());
  const dataRows = rows.slice(1);

  return dataRows.map((row) => {
    const cells = row.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
    return cells
      .map((cell, idx) => (headers[idx] ? `${headers[idx]}: ${cell}` : cell))
      .filter((pair) => !pair.endsWith(': '))
      .join(' · ');
  });
}

function extractFallbackPdfStrings(buffer: ArrayBuffer): string {
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(buffer);

  // Extract literal PDF text operators (text) Tj / [(text)] TJ
  const tjChunks: string[] = [];
  const parenRegex = /\(([^()\\]{3,}(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g;
  let match: RegExpExecArray | null;
  while ((match = parenRegex.exec(raw)) !== null) {
    const cleaned = match[1]
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, ' ')
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/\\\\/g, '\\')
      .trim();
    if (/[A-Za-z0-9]{3,}/.test(cleaned)) {
      tjChunks.push(cleaned);
    }
  }
  if (tjChunks.length >= 2) {
    return tjChunks.join('\n');
  }

  // General readable ASCII runs fallback
  const asciiMatches = raw.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:!?'"()/\-_%@#&]{6,}/g);
  if (!asciiMatches) return '';
  return asciiMatches
    .filter(
      (chunk) =>
        !/^(obj|endobj|stream|endstream|xref|trailer|startxref|PDF-|FlateDecode|FontDescriptor|MediaBox)/i.test(
          chunk.trim()
        )
    )
    .join('\n');
}

async function extractTextFromPdf(buffer: ArrayBuffer): Promise<string> {
  try {
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: true,
    });
    const pdf = await loadingTask.promise;
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const textItem = item as {
          str: string;
          transform?: number[];
          hasEOL?: boolean;
        };
        const y = textItem.transform ? Math.round(textItem.transform[5]) : null;

        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = textItem.str;
        } else {
          currentLine += (currentLine && textItem.str ? ' ' : '') + textItem.str;
        }

        if (textItem.hasEOL && currentLine.trim()) {
          lines.push(currentLine.trim());
          currentLine = '';
          lastY = null;
        } else {
          lastY = y;
        }
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trim());
      }

      pageTexts.push(lines.join('\n'));
    }

    const joined = pageTexts.join('\n').trim();
    if (joined) return joined;
  } catch {
    // Fall through to stream parser if worker initialization fails in sandboxed iframe
  }

  return extractFallbackPdfStrings(buffer);
}

async function extractTextFromDocx(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('Missing word/document.xml inside DOCX archive.');
  }

  const xmlText = await docXmlFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
  const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));

  const lines: string[] = [];
  for (const p of paragraphs) {
    const textNodes = Array.from(p.getElementsByTagNameNS('*', 't'));
    const line = textNodes.map((n) => n.textContent || '').join('').trim();
    if (line) {
      lines.push(line);
    }
  }

  if (lines.length > 0) {
    return lines.join('\n');
  }

  // Regex fallback if XML namespace parsing yielded empty nodes
  return xmlText
    .replace(/<w:p[^>]*>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

async function extractTextFromOfficeZip(
  buffer: ArrayBuffer,
  extension: string
): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const xmlPaths: string[] = [];

  zip.forEach((relativePath) => {
    if (
      (extension === 'xlsx' &&
        (relativePath.includes('sharedStrings.xml') ||
          relativePath.includes('sheet'))) ||
      (extension === 'pptx' && relativePath.startsWith('ppt/slides/slide')) ||
      (extension === 'odt' && relativePath === 'content.xml')
    ) {
      if (relativePath.endsWith('.xml')) {
        xmlPaths.push(relativePath);
      }
    }
  });

  const chunks: string[] = [];
  for (const path of xmlPaths.sort()) {
    const file = zip.file(path);
    if (!file) continue;
    const xml = await file.async('string');
    const text = xml
      .replace(/<\/(a:p|text:p|si|row|p)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .trim();
    if (text) chunks.push(text);
  }

  return chunks.join('\n');
}

function extractPrintableTextFromBinary(buffer: ArrayBuffer): string {
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const raw = decoder.decode(buffer);
  const matches = raw.match(/[A-Za-z0-9][A-Za-z0-9 ,.;:!?'"()/\-_%@#&]{5,}/g);
  if (!matches) return '';
  return matches.join('\n');
}

export function analyzeRawDocument(params: {
  name: string;
  sizeBytes: number;
  extension: string;
  rawText: string;
  fallbackDate?: Date;
  extractionNote?: string;
}): AnalyzedDocument {
  const {
    name,
    sizeBytes,
    extension,
    rawText,
    fallbackDate = new Date(),
    extractionNote,
  } = params;

  const fallbackMonth = fallbackDate.getMonth();
  const fallbackYear = fallbackDate.getFullYear();

  let candidateLines: string[] = [];
  if (extension === 'json') {
    candidateLines = extractLinesFromJson(rawText);
  } else if (extension === 'csv' || extension === 'tsv') {
    candidateLines = extractLinesFromCsv(rawText);
  } else {
    candidateLines = rawText.split(/\r?\n/);
  }

  const cleanedLines = splitLongParagraphsIntoEntries(candidateLines);

  const documentYear =
    detectYearInText(name) ?? detectYearInText(rawText) ?? fallbackYear;
  const documentDefaultMonth = detectMonthInText(name) ?? fallbackMonth;

  const docId = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  let currentMonthContext = documentDefaultMonth;
  let currentYearContext = documentYear;

  const entries: ExtractedEntry[] = cleanedLines.map((line, index) => {
    const detectedMonth = detectMonthInText(line);
    if (detectedMonth !== null) {
      currentMonthContext = detectedMonth;
    }
    const detectedYear = detectYearInText(line);
    if (detectedYear !== null) {
      currentYearContext = detectedYear;
    }

    const lower = line.toLowerCase();
    const achievementHits = findMatchedKeywords(lower, ACHIEVEMENT_KEYWORDS);
    const milestoneHits = findMatchedKeywords(lower, MILESTONE_KEYWORDS);

    const isAchievement = achievementHits.length > 0;
    const isMilestone = milestoneHits.length > 0;
    const isActivity = true;

    return {
      id: `${docId}_entry_${index}`,
      documentId: docId,
      documentName: name,
      text: line,
      monthIndex: detectedMonth ?? currentMonthContext,
      year: detectedYear ?? currentYearContext,
      isActivity,
      isAchievement,
      isMilestone,
      category: classifyCategory(lower),
      matchedKeywords: Array.from(
        new Set([...achievementHits, ...milestoneHits])
      ),
    };
  });

  const words = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;

  return {
    id: docId,
    name,
    sizeBytes,
    extension,
    uploadedAt: new Date().toISOString(),
    documentYear,
    wordCount: words,
    lineCount: cleanedLines.length,
    rawTextPreview: rawText.slice(0, 4000),
    extractionNote,
    entries,
    activityCount: entries.length,
    achievementCount: entries.filter((e) => e.isAchievement).length,
    milestoneCount: entries.filter((e) => e.isMilestone).length,
  };
}

export async function analyzeUploadedFile(file: File): Promise<AnalyzedDocument> {
  const extension = (file.name.split('.').pop() || 'txt').toLowerCase();
  const fallbackDate = new Date(file.lastModified || Date.now());

  let rawText = '';
  let extractionNote: string | undefined;

  const plainTextExtensions = [
    'txt',
    'md',
    'markdown',
    'csv',
    'json',
    'log',
    'tsv',
    'yaml',
    'yml',
    'rtf',
    'html',
    'htm',
    'xml',
  ];

  if (plainTextExtensions.includes(extension) || file.type.startsWith('text/')) {
    rawText = await file.text();
    if (extension === 'rtf') {
      rawText = rawText
        .replace(/\\[a-z]+\d* ?/gi, ' ')
        .replace(/[{}]/g, ' ')
        .replace(/\s+/g, ' ');
    } else if (extension === 'html' || extension === 'htm' || extension === 'xml') {
      rawText = rawText
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<\/(p|div|li|tr|h[1-6]|br)>/gi, '\n')
        .replace(/<[^>]+>/g, ' ');
    }
  } else if (extension === 'pdf' || file.type === 'application/pdf') {
    const buffer = await file.arrayBuffer();
    rawText = await extractTextFromPdf(buffer);
    if (!rawText.trim()) {
      extractionNote =
        'No selectable text found in this PDF (it may be a scanned image PDF). Try uploading a text-based PDF, .docx, or .txt file.';
    }
  } else if (
    extension === 'docx' ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    try {
      const buffer = await file.arrayBuffer();
      rawText = await extractTextFromDocx(buffer);
      if (!rawText.trim()) {
        extractionNote = 'No paragraph text found in this Word document.';
      }
    } catch {
      extractionNote =
        'Could not read DOCX archive structure. Ensure the file is a valid .docx document.';
    }
  } else if (extension === 'xlsx' || extension === 'pptx' || extension === 'odt') {
    try {
      const buffer = await file.arrayBuffer();
      rawText = await extractTextFromOfficeZip(buffer, extension);
      if (!rawText.trim()) {
        extractionNote = `No text content found inside .${extension} file.`;
      }
    } catch {
      extractionNote = `Could not parse .${extension} file structure.`;
    }
  } else {
    const buffer = await file.arrayBuffer();
    rawText = extractPrintableTextFromBinary(buffer);
    if (!rawText.trim()) {
      extractionNote =
        'Unsupported binary format. Please upload .pdf, .docx, .txt, .md, .csv, or .json files.';
    } else {
      extractionNote = `Extracted readable text segments from .${extension} file.`;
    }
  }

  return analyzeRawDocument({
    name: file.name,
    sizeBytes: file.size,
    extension,
    rawText,
    fallbackDate,
    extractionNote,
  });
}

export function computeYearlyMetrics(
  documents: AnalyzedDocument[],
  selectedYear: number | 'all'
): YearlyMetrics {
  const filteredDocs =
    selectedYear === 'all'
      ? documents
      : documents.filter(
          (doc) =>
            doc.documentYear === selectedYear ||
            doc.entries.some((entry) => entry.year === selectedYear)
        );

  const allEntries: ExtractedEntry[] = filteredDocs.flatMap((doc) =>
    selectedYear === 'all'
      ? doc.entries
      : doc.entries.filter((entry) => entry.year === selectedYear)
  );

  const monthlyStats: MonthlyStat[] = MONTH_NAMES.map((monthName, idx) => ({
    monthIndex: idx,
    monthName,
    shortName: SHORT_MONTHS[idx],
    activities: 0,
    achievements: 0,
    milestones: 0,
    total: 0,
  }));

  const categoryCounts: Record<EntryCategory, number> = {
    'Work & Projects': 0,
    'Learning & Growth': 0,
    'Team & Collaboration': 0,
    'General Notes': 0,
  };

  for (const entry of allEntries) {
    const m = monthlyStats[entry.monthIndex];
    if (m) {
      if (entry.isActivity) m.activities += 1;
      if (entry.isAchievement) m.achievements += 1;
      if (entry.isMilestone) m.milestones += 1;
      m.total += 1;
    }
    categoryCounts[entry.category] += 1;
  }

  const totalEntries = allEntries.length;
  const categoryBreakdown: CategoryStat[] = (
    Object.keys(categoryCounts) as EntryCategory[]
  ).map((category) => ({
    category,
    count: categoryCounts[category],
    percentage:
      totalEntries > 0
        ? Math.round((categoryCounts[category] / totalEntries) * 100)
        : 0,
  }));

  const achievements = allEntries.filter((e) => e.isAchievement);
  const milestones = allEntries.filter((e) => e.isMilestone);
  const activities = allEntries.filter((e) => e.isActivity);

  const activeMonths = monthlyStats.filter((m) => m.activities > 0);
  const mostActive =
    activeMonths.length > 0
      ? activeMonths.reduce((best, cur) =>
          cur.activities > best.activities ? cur : best
        )
      : null;

  const peakDoc =
    filteredDocs.length > 0
      ? filteredDocs.reduce((best, cur) =>
          cur.activityCount > best.activityCount ? cur : best
        )
      : null;

  const totalWords = filteredDocs.reduce((sum, d) => sum + d.wordCount, 0);
  const totalLines = filteredDocs.reduce((sum, d) => sum + d.lineCount, 0);

  return {
    totalDocuments: filteredDocs.length,
    totalWords,
    totalLines,
    totalActivities: activities.length,
    totalAchievements: achievements.length,
    totalMilestones: milestones.length,
    achievementRate:
      activities.length > 0
        ? Math.round((achievements.length / activities.length) * 100)
        : 0,
    avgEntriesPerDoc:
      filteredDocs.length > 0
        ? Math.round((activities.length / filteredDocs.length) * 10) / 10
        : 0,
    activeMonthsCount: activeMonths.length,
    mostActiveMonth: mostActive
      ? { name: mostActive.monthName, count: mostActive.activities }
      : null,
    peakDocument: peakDoc
      ? { name: peakDoc.name, count: peakDoc.activityCount }
      : null,
    monthlyStats,
    categoryBreakdown,
    achievements,
    milestones,
    activities,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildTextReport(
  metrics: YearlyMetrics,
  documents: AnalyzedDocument[],
  selectedYear: number | 'all',
  options: {
    includeSummary: boolean;
    includeMonthly: boolean;
    includeAchievements: boolean;
    includeMilestones: boolean;
    includeDocuments: boolean;
  }
): string {
  const yearLabel = selectedYear === 'all' ? 'All Years' : String(selectedYear);
  const lines: string[] = [
    `YEAR-IN-REVIEW ANALYST REPORT (${yearLabel})`,
    `Generated: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`,
    '============================================================',
    '',
  ];

  if (options.includeSummary) {
    lines.push('1. EXECUTIVE SUMMARY');
    lines.push(`- Total Documents Processed: ${metrics.totalDocuments}`);
    lines.push(`- Total Activities Extracted: ${metrics.totalActivities}`);
    lines.push(`- Total Achievements Matched: ${metrics.totalAchievements}`);
    lines.push(`- Total Milestones Matched: ${metrics.totalMilestones}`);
    lines.push(`- Achievement Ratio: ${metrics.achievementRate}%`);
    lines.push(`- Active Months: ${metrics.activeMonthsCount} / 12`);
    lines.push(
      `- Peak Month: ${
        metrics.mostActiveMonth
          ? `${metrics.mostActiveMonth.name} (${metrics.mostActiveMonth.count} activities)`
          : 'N/A'
      }`
    );
    lines.push('');
  }

  if (options.includeMonthly) {
    lines.push('2. MONTHLY ACTIVITY BREAKDOWN');
    for (const m of metrics.monthlyStats) {
      lines.push(
        `- ${m.monthName.padEnd(10, ' ')} | Activities: ${String(
          m.activities
        ).padStart(3, ' ')} | Achievements: ${String(m.achievements).padStart(
          3,
          ' '
        )} | Milestones: ${String(m.milestones).padStart(3, ' ')}`
      );
    }
    lines.push('');
  }

  if (options.includeAchievements) {
    lines.push(`3. EXTRACTED ACHIEVEMENTS (${metrics.achievements.length})`);
    if (metrics.achievements.length === 0) {
      lines.push('- No achievement entries detected yet.');
    } else {
      for (const item of metrics.achievements) {
        lines.push(
          `- [${SHORT_MONTHS[item.monthIndex]} ${item.year}] ${item.text} (${item.documentName})`
        );
      }
    }
    lines.push('');
  }

  if (options.includeMilestones) {
    lines.push(`4. EXTRACTED MILESTONES (${metrics.milestones.length})`);
    if (metrics.milestones.length === 0) {
      lines.push('- No milestone entries detected yet.');
    } else {
      for (const item of metrics.milestones) {
        lines.push(
          `- [${SHORT_MONTHS[item.monthIndex]} ${item.year}] ${item.text} (${item.documentName})`
        );
      }
    }
    lines.push('');
  }

  if (options.includeDocuments) {
    lines.push(`5. UPLOADED DOCUMENTS (${documents.length})`);
    if (documents.length === 0) {
      lines.push('- No documents uploaded.');
    } else {
      for (const doc of documents) {
        lines.push(
          `- ${doc.name} | ${formatBytes(doc.sizeBytes)} | ${
            doc.wordCount
          } words | ${doc.activityCount} activities`
        );
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildHtmlReport(
  metrics: YearlyMetrics,
  documents: AnalyzedDocument[],
  selectedYear: number | 'all',
  options: {
    title?: string;
    author?: string;
    includeSummary: boolean;
    includeMonthly: boolean;
    includeAchievements: boolean;
    includeMilestones: boolean;
    includeDocuments: boolean;
  }
): string {
  const yearLabel = selectedYear === 'all' ? 'All Years' : String(selectedYear);
  const reportTitle = escapeHtml(
    options.title?.trim() || `Year-in-Review (${yearLabel})`
  );
  const authorLine = options.author?.trim()
    ? `Prepared by ${escapeHtml(options.author.trim())} · `
    : '';
  const generatedDate = escapeHtml(
    new Date().toLocaleDateString('en-US', { dateStyle: 'long' })
  );

  const sections: string[] = [];

  if (options.includeSummary) {
    sections.push(`
      <section>
        <h2>01. Executive Summary</h2>
        <div class="kpi-grid">
          <div class="kpi"><div class="label">Documents</div><div class="val">${metrics.totalDocuments}</div></div>
          <div class="kpi"><div class="label">Activities</div><div class="val">${metrics.totalActivities}</div></div>
          <div class="kpi"><div class="label">Achievements</div><div class="val">${metrics.totalAchievements}</div></div>
          <div class="kpi"><div class="label">Milestones</div><div class="val">${metrics.totalMilestones}</div></div>
        </div>
        <p>Rule-based extraction processed ${metrics.totalWords.toLocaleString()} words across ${metrics.totalDocuments} documents, spanning ${metrics.activeMonthsCount} of 12 months with an achievement rate of ${metrics.achievementRate}%.</p>
      </section>
    `);
  }

  if (options.includeMonthly) {
    const rows = metrics.monthlyStats
      .map(
        (m) => `
        <tr>
          <td>${escapeHtml(m.monthName)}</td>
          <td class="num">${m.activities}</td>
          <td class="num">${m.achievements}</td>
          <td class="num">${m.milestones}</td>
        </tr>`
      )
      .join('');

    sections.push(`
      <section>
        <h2>02. Monthly Activity Breakdown</h2>
        <table>
          <thead><tr><th>Month</th><th class="num">Activities</th><th class="num">Achievements</th><th class="num">Milestones</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </section>
    `);
  }

  if (options.includeAchievements) {
    const items =
      metrics.achievements.length === 0
        ? '<p class="muted">No achievement entries matched.</p>'
        : `<ul>${metrics.achievements
            .map(
              (a) =>
                `<li><strong>[${SHORT_MONTHS[a.monthIndex]} ${a.year}]</strong> ${escapeHtml(a.text)} <span class="muted">(${escapeHtml(a.documentName)})</span></li>`
            )
            .join('')}</ul>`;

    sections.push(`
      <section>
        <h2>03. Extracted Achievements (${metrics.achievements.length})</h2>
        ${items}
      </section>
    `);
  }

  if (options.includeMilestones) {
    const items =
      metrics.milestones.length === 0
        ? '<p class="muted">No milestone entries matched.</p>'
        : `<ul>${metrics.milestones
            .map(
              (m) =>
                `<li><strong>[${SHORT_MONTHS[m.monthIndex]} ${m.year}]</strong> ${escapeHtml(m.text)} <span class="muted">(${escapeHtml(m.documentName)})</span></li>`
            )
            .join('')}</ul>`;

    sections.push(`
      <section>
        <h2>04. Extracted Milestones (${metrics.milestones.length})</h2>
        ${items}
      </section>
    `);
  }

  if (options.includeDocuments) {
    const items =
      documents.length === 0
        ? '<p class="muted">No documents uploaded.</p>'
        : `<ul>${documents
            .map(
              (d) =>
                `<li><strong>${escapeHtml(d.name)}</strong> — ${escapeHtml(formatBytes(d.sizeBytes))} · ${d.wordCount.toLocaleString()} words · ${d.activityCount} activities</li>`
            )
            .join('')}</ul>`;

    sections.push(`
      <section>
        <h2>05. Document Inventory (${documents.length})</h2>
        ${items}
      </section>
    `);
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${reportTitle}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px 16px; }
    .sheet { max-width: 820px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 40px; }
    header { border-bottom: 1px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 28px; }
    .kicker { font-size: 12px; font-weight: 600; color: #2563eb; margin: 0 0 6px; }
    h1 { font-size: 26px; margin: 0 0 8px; color: #0f172a; }
    .meta { font-size: 13px; color: #64748b; margin: 0; }
    section { margin-bottom: 28px; }
    h2 { font-size: 16px; color: #0f172a; margin: 0 0 12px; }
    p { font-size: 14px; line-height: 1.6; color: #334155; }
    .muted { color: #64748b; font-size: 13px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 14px; }
    .kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; }
    .kpi .label { font-size: 12px; color: #64748b; }
    .kpi .val { font-size: 22px; font-weight: 700; color: #0f172a; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { color: #64748b; font-weight: 600; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    ul { padding-left: 18px; margin: 0; }
    li { font-size: 13.5px; line-height: 1.6; color: #1e293b; margin-bottom: 6px; }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <p class="kicker">Annual Summary Report · ${escapeHtml(yearLabel)}</p>
      <h1>${reportTitle}</h1>
      <p class="meta">${authorLine}Generated ${generatedDate}</p>
    </header>
    ${sections.join('\n')}
  </div>
</body>
</html>`;
}
