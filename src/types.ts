export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  last_updated: string;
}

export interface ChartDataPoint {
  timestamp: number;
  date: string;
  formattedDate: string;
  price: number;
  volume: number;
}

export interface CoinHistoricalData {
  [coinId: string]: ChartDataPoint[];
}

export interface GlobalStats {
  totalMarketCap: number;
  totalVolume: number;
  btcDominance: number;
  marketCapChange24hPercentage: number;
  activeCryptocurrencies: number;
}

export type TimeRange = '24h' | '7d' | '30d' | '1y';

export type CategoryFilter = 'all' | 'layer1' | 'defi' | 'meme' | 'stablecoins';

export interface SortConfig {
  key: 'current_price' | 'market_cap' | 'price_change_percentage_24h' | 'market_cap_rank';
  direction: 'asc' | 'desc';
}
