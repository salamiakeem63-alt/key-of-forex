export type AnalysisSide = 'Buy' | 'Sell' | 'Wait';

export type AnalysisStatus = 'Analysis ready' | 'Trade active' | 'Closed';

export type AssetCategory = 'Forex' | 'Crypto' | 'Metals';

export interface TradingAnalysis {
  id: string;
  pair: string;
  side: AnalysisSide;
  status: AnalysisStatus;
  entry: string;
  stop: string;
  target: string;
  result: string;
  notes: string;
  chartImage: string;
  isPublished: boolean;
  authorId: string;
  createdAtIso: string;
  updatedAtIso: string;
  isSample?: boolean;
}

export interface CourseStep {
  title: string;
  paragraphs: string[];
  example: string;
}

export interface CourseModule {
  title: string;
  subtitle: string;
  steps: CourseStep[];
}

export interface MarketSessionWindow {
  name: string;
  startHourUtc: number;
  endHourUtc: number;
  isOpen: boolean;
}

export type InstrumentKey = string;
