export type NavSection = 'overview' | 'upload' | 'summary' | 'reports';

export type EntryCategory =
  | 'Work & Projects'
  | 'Learning & Growth'
  | 'Team & Collaboration'
  | 'General Notes';

export interface ExtractedEntry {
  id: string;
  documentId: string;
  documentName: string;
  text: string;
  monthIndex: number; // 0 = Jan ... 11 = Dec
  year: number;
  isActivity: boolean;
  isAchievement: boolean;
  isMilestone: boolean;
  category: EntryCategory;
  matchedKeywords: string[];
}

export interface AnalyzedDocument {
  id: string;
  name: string;
  sizeBytes: number;
  extension: string;
  uploadedAt: string;
  documentYear: number;
  wordCount: number;
  lineCount: number;
  rawTextPreview: string;
  extractionNote?: string;
  entries: ExtractedEntry[];
  activityCount: number;
  achievementCount: number;
  milestoneCount: number;
}

export interface MonthlyStat {
  monthIndex: number;
  monthName: string;
  shortName: string;
  activities: number;
  achievements: number;
  milestones: number;
  total: number;
}

export interface CategoryStat {
  category: EntryCategory;
  count: number;
  percentage: number;
}

export interface YearlyMetrics {
  totalDocuments: number;
  totalWords: number;
  totalLines: number;
  totalActivities: number;
  totalAchievements: number;
  totalMilestones: number;
  achievementRate: number;
  avgEntriesPerDoc: number;
  activeMonthsCount: number;
  mostActiveMonth: { name: string; count: number } | null;
  peakDocument: { name: string; count: number } | null;
  monthlyStats: MonthlyStat[];
  categoryBreakdown: CategoryStat[];
  achievements: ExtractedEntry[];
  milestones: ExtractedEntry[];
  activities: ExtractedEntry[];
}
