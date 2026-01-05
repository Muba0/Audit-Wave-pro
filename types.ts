
export type AnalysisType = 'transcript' | 'trends' | 'compliance';

export interface AuditReport {
  overallScore?: number;
  transcript?: TranscriptItem[];
  behavioralPatterns?: BehavioralPattern[];
  complianceMetrics?: ComplianceMetric[];
  coachingPlan?: string[];
  sentimentTimeline?: SentimentSegment[];
}

export interface ComplianceMetric {
  label: string;
  passed: boolean;
  score: number;
  reasoning: string;
  icon: string;
}

export interface BehavioralPattern {
  name: string;
  severity: 'low' | 'medium' | 'high';
  count: number;
  description: string;
}

export interface SentimentSegment {
  startPercentage: number;
  endPercentage: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface TranscriptItem {
  timestamp: string;
  seconds: number;
  speaker: string;
  text: string;
  flag?: {
    type: 'red' | 'green';
    label: string;
    reasoning: string;
  };
  isValidated?: boolean;
}

export interface AnalysisState {
  isAnalyzing: boolean;
  activeModule: AnalysisType | null;
  report: AuditReport | null;
  error: string | null;
  progress: number;
}
