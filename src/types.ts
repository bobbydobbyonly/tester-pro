export type MarketCategory = 
  | 'us-stocks'
  | 'world-stocks'
  | 'crypto'
  | 'futures'
  | 'forex'
  | 'gov-bonds'
  | 'corp-bonds'
  | 'etfs'
  | 'economy';

export type MarketRegion = 'All' | 'Americas' | 'Europe' | 'Asia-Pacific' | 'Global';

export type ThemeMode = 'dark' | 'light';

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketAsset {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  subCategory?: string;
  exchange: string;
  badge?: string | number;
  badgeBg?: string;
  badgeTextColor?: string;
  price: number;
  change: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  volume: string;
  marketCap?: string;
  peRatio?: number;
  dividendYield?: number;
  sparkline: number[];
  candles: Record<string, Candle[]>; // key: '1D' | '5D' | '1M' | '1Y' | 'ALL'
  technicalRating: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
  technicalScore: number; // 0-100 (50 is neutral, >70 is Strong Buy, <30 is Strong Sell)
  description: string;
  sector?: string;
  currency?: string;
  decimals?: number;
}

export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  flag: string;
  date: string;
  time: string;
  impact: 'High' | 'Medium' | 'Low';
  actual?: string;
  consensus: string;
  previous: string;
  unit?: string;
}

export interface SectorPerformance {
  name: string;
  symbol: string;
  changePercent: number;
  marketCap: string;
  topStock: string;
  iconName: string;
  weight?: number;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  category: string;
  sentiment: 'Bullish' | 'Neutral' | 'Bearish';
  relatedSymbol?: string;
}

export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
  depthPercent: number;
}

export interface TradeTapeItem {
  id: string;
  price: number;
  amount: number;
  time: string;
  side: 'buy' | 'sell';
}

export interface PaperPosition {
  id: string;
  assetId: string;
  symbol: string;
  name: string;
  side: 'buy' | 'sell';
  entryPrice: number;
  currentPrice: number;
  quantity: number;
  takeProfit?: number;
  stopLoss?: number;
  pnl: number;
  pnlPercent: number;
  openTime: string;
}

export interface ChartDrawing {
  id: string;
  type: 'trendline' | 'horizontal' | 'fib' | 'position' | 'box';
  points: { price: number; index: number }[];
  color: string;
  label?: string;
}

export interface CommunityIdea {
  id: string;
  symbol: string;
  title: string;
  author: string;
  timeAgo: string;
  sentiment: 'Long' | 'Short' | 'Neutral';
  likes: number;
  comments: number;
  chartImageUrl: string;
  description: string;
}

