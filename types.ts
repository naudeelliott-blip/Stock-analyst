
export interface FinancialMetric {
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  description?: string;
}

export interface ChartDataPoint {
  period: string;
  revenue: number;
  netIncome: number;
  margin: number;
}

export interface CompanyAnalysis {
  ticker: string;
  name: string;
  summary: string;
  currentPrice: string;
  dailyChange: string;
  dailyChangePercent: string;
  metrics: {
    valuation: FinancialMetric[];
    profitability: FinancialMetric[];
    efficiency: FinancialMetric[];
    management: FinancialMetric[];
  };
  historicalData: ChartDataPoint[];
  riskFactors: string[];
  sources: Array<{ title: string; uri: string }>;
}

export interface WatchlistItem {
  ticker: string;
  name: string;
  addedAt: number;
  userSummary: string;
  currentPrice: string;
  dailyChangePercent: string;
}

export interface MarketNews {
  title: string;
  summary: string;
  source: string;
  time: string;
  url: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface TrendingStock {
  ticker: string;
  name: string;
  price: string;
  change: string;
}

export interface AppState {
  currentAnalysis: CompanyAnalysis | null;
  watchlist: WatchlistItem[];
  isLoading: boolean;
  isOverviewLoading: boolean;
  error: string | null;
  marketNews: MarketNews[];
  trendingStocks: TrendingStock[];
}
