export interface HistoryPoint {
  month: string;
  price: number;
}

export type NewsImpact = 'pozytywny' | 'neutralny' | 'negatywny';

export interface NewsItem {
  title: string;
  source: string;
  impact: NewsImpact;
}

export interface GroundingSource {
  title: string;
  url: string;
}

export interface AssetAnalysis {
  name: string;
  ticker: string;
  currentPrice: string;
  change7d: string;
  change30d: string;
  sentimentScore: number;
  sentimentSummary: string;
  history6m: HistoryPoint[];
  news: NewsItem[];
  pros: [string, string];
  cons: [string, string];
  dcaAdvice: string;
  sources: GroundingSource[];
  updatedAt: string;
  isDemo?: boolean;
}

export interface WatchlistItem {
  ticker: string;
  name: string;
  lastPrice: string;
  change30d: string;
  updatedAt: string;
}

export type RiskProfile = 'ostrożny' | 'zbalansowany' | 'wzrostowy';

export interface DcaAllocationBucket {
  id: 'bonds' | 'etf' | 'satellite';
  name: string;
  subtitle: string;
  percentage: number;
  amountPln: number;
  color: string;
}

export interface DcaAllocationResult {
  totalPln: number;
  profile: RiskProfile;
  buckets: DcaAllocationBucket[];
}

export interface QuickAssetOption {
  label: string;
  query: string;
  ticker: string;
}
