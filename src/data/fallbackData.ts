import { CoinData, ChartDataPoint, GlobalStats } from '../types';

export const FALLBACK_COINS: CoinData[] = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
    current_price: 68420.50,
    market_cap: 1342500000000,
    market_cap_rank: 1,
    total_volume: 28450000000,
    high_24h: 69150.00,
    low_24h: 67800.20,
    price_change_24h: 380.30,
    price_change_percentage_24h: 0.56,
    market_cap_change_24h: 7450000000,
    market_cap_change_percentage_24h: 0.56,
    circulating_supply: 19680000,
    total_supply: 21000000,
    max_supply: 21000000,
    ath: 73738.00,
    ath_change_percentage: -7.21,
    last_updated: new Date().toISOString()
  },
  {
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    current_price: 3512.40,
    market_cap: 421500000000,
    market_cap_rank: 2,
    total_volume: 16200000000,
    high_24h: 3585.00,
    low_24h: 3460.10,
    price_change_24h: -42.80,
    price_change_percentage_24h: -1.20,
    market_cap_change_24h: -5120000000,
    market_cap_change_percentage_24h: -1.20,
    circulating_supply: 120100000,
    total_supply: 120100000,
    max_supply: null,
    ath: 4878.26,
    ath_change_percentage: -27.99,
    last_updated: new Date().toISOString()
  },
  {
    id: 'binancecoin',
    symbol: 'bnb',
    name: 'BNB',
    image: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
    current_price: 588.20,
    market_cap: 86700000000,
    market_cap_rank: 3,
    total_volume: 1850000000,
    high_24h: 594.50,
    low_24h: 576.80,
    price_change_24h: 9.40,
    price_change_percentage_24h: 1.62,
    market_cap_change_24h: 1380000000,
    market_cap_change_percentage_24h: 1.62,
    circulating_supply: 147500000,
    total_supply: 147500000,
    max_supply: 200000000,
    ath: 686.31,
    ath_change_percentage: -14.29,
    last_updated: new Date().toISOString()
  },
  {
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    current_price: 146.75,
    market_cap: 67800000000,
    market_cap_rank: 4,
    total_volume: 3200000000,
    high_24h: 148.90,
    low_24h: 135.20,
    price_change_24h: 10.25,
    price_change_percentage_24h: 7.51,
    market_cap_change_24h: 4680000000,
    market_cap_change_percentage_24h: 7.51,
    circulating_supply: 462000000,
    total_supply: 578000000,
    max_supply: null,
    ath: 259.96,
    ath_change_percentage: -43.54,
    last_updated: new Date().toISOString()
  },
  {
    id: 'ripple',
    symbol: 'xrp',
    name: 'Ripple',
    image: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
    current_price: 0.524,
    market_cap: 29100000000,
    market_cap_rank: 5,
    total_volume: 980000000,
    high_24h: 0.531,
    low_24h: 0.518,
    price_change_24h: 0.002,
    price_change_percentage_24h: 0.38,
    market_cap_change_24h: 110000000,
    market_cap_change_percentage_24h: 0.38,
    circulating_supply: 55600000000,
    total_supply: 99900000000,
    max_supply: 100000000000,
    ath: 3.40,
    ath_change_percentage: -84.58,
    last_updated: new Date().toISOString()
  },
  {
    id: 'cardano',
    symbol: 'ada',
    name: 'Cardano',
    image: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
    current_price: 0.382,
    market_cap: 13600000000,
    market_cap_rank: 6,
    total_volume: 420000000,
    high_24h: 0.395,
    low_24h: 0.375,
    price_change_24h: -0.011,
    price_change_percentage_24h: -2.80,
    market_cap_change_24h: -380000000,
    market_cap_change_percentage_24h: -2.80,
    circulating_supply: 35600000000,
    total_supply: 45000000000,
    max_supply: 45000000000,
    ath: 3.09,
    ath_change_percentage: -87.64,
    last_updated: new Date().toISOString()
  },
  {
    id: 'dogecoin',
    symbol: 'doge',
    name: 'Dogecoin',
    image: 'https://assets.coingecko.com/coins/images/325/large/dogecoin.png',
    current_price: 0.118,
    market_cap: 17100000000,
    market_cap_rank: 7,
    total_volume: 1250000000,
    high_24h: 0.125,
    low_24h: 0.112,
    price_change_24h: 0.005,
    price_change_percentage_24h: 4.42,
    market_cap_change_24h: 720000000,
    market_cap_change_percentage_24h: 4.42,
    circulating_supply: 144900000000,
    total_supply: null,
    max_supply: null,
    ath: 0.731,
    ath_change_percentage: -83.85,
    last_updated: new Date().toISOString()
  },
  {
    id: 'tether',
    symbol: 'usdt',
    name: 'Tether',
    image: 'https://assets.coingecko.com/coins/images/325/large/Tether.png',
    current_price: 1.00,
    market_cap: 112000000000,
    market_cap_rank: 8,
    total_volume: 42000000000,
    high_24h: 1.002,
    low_24h: 0.998,
    price_change_24h: 0.0001,
    price_change_percentage_24h: 0.01,
    market_cap_change_24h: 56000000,
    market_cap_change_percentage_24h: 0.05,
    circulating_supply: 112000000000,
    total_supply: 112000000000,
    max_supply: null,
    ath: 1.32,
    ath_change_percentage: -24.22,
    last_updated: new Date().toISOString()
  },
  {
    id: 'polkadot',
    symbol: 'dot',
    name: 'Polkadot',
    image: 'https://assets.coingecko.com/coins/images/12171/large/polkadot.png',
    current_price: 6.12,
    market_cap: 8800000000,
    market_cap_rank: 9,
    total_volume: 210000000,
    high_24h: 6.24,
    low_24h: 5.98,
    price_change_24h: -0.04,
    price_change_percentage_24h: -0.65,
    market_cap_change_24h: -56000000,
    market_cap_change_percentage_24h: -0.65,
    circulating_supply: 1430000000,
    total_supply: 1430000000,
    max_supply: null,
    ath: 54.98,
    ath_change_percentage: -88.87,
    last_updated: new Date().toISOString()
  },
  {
    id: 'chainlink',
    symbol: 'link',
    name: 'Chainlink',
    image: 'https://assets.coingecko.com/coins/images/877/large/chainlink-link.png',
    current_price: 13.85,
    market_cap: 8100000000,
    market_cap_rank: 10,
    total_volume: 380000000,
    high_24h: 14.15,
    low_24h: 13.40,
    price_change_24h: 0.35,
    price_change_percentage_24h: 2.59,
    market_cap_change_24h: 205000000,
    market_cap_change_percentage_24h: 2.59,
    circulating_supply: 587000000,
    total_supply: 1000000000,
    max_supply: 1000000000,
    ath: 52.70,
    ath_change_percentage: -73.72,
    last_updated: new Date().toISOString()
  },
  {
    id: 'polygon',
    symbol: 'matic',
    name: 'Polygon',
    image: 'https://assets.coingecko.com/coins/images/4713/large/polygon.png',
    current_price: 0.545,
    market_cap: 5400000000,
    market_cap_rank: 11,
    total_volume: 290000000,
    high_24h: 0.562,
    low_24h: 0.538,
    price_change_24h: -0.008,
    price_change_percentage_24h: -1.45,
    market_cap_change_24h: -80000000,
    market_cap_change_percentage_24h: -1.45,
    circulating_supply: 9900000000,
    total_supply: 10000000000,
    max_supply: 10000000000,
    ath: 2.92,
    ath_change_percentage: -81.33,
    last_updated: new Date().toISOString()
  },
  {
    id: 'avalanche-2',
    symbol: 'avax',
    name: 'Avalanche',
    image: 'https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png',
    current_price: 26.50,
    market_cap: 10400000000,
    market_cap_rank: 12,
    total_volume: 350000000,
    high_24h: 27.20,
    low_24h: 25.80,
    price_change_24h: 0.45,
    price_change_percentage_24h: 1.73,
    market_cap_change_24h: 175000000,
    market_cap_change_percentage_24h: 1.73,
    circulating_supply: 393000000,
    total_supply: 442000000,
    max_supply: 720000000,
    ath: 144.96,
    ath_change_percentage: -81.72,
    last_updated: new Date().toISOString()
  }
];

export const FALLBACK_GLOBAL_STATS: GlobalStats = {
  totalMarketCap: 2240500000000,
  totalVolume: 92400000000,
  btcDominance: 54.3,
  marketCapChange24hPercentage: 0.42,
  activeCryptocurrencies: 14238
};

// Help match coins to category filters
export const getCoinCategory = (coinId: string): string => {
  const layer1 = ['bitcoin', 'ethereum', 'binancecoin', 'solana', 'ripple', 'cardano', 'polkadot', 'avalanche-2'];
  const defi = ['chainlink', 'polygon', 'ethereum', 'solana'];
  const meme = ['dogecoin'];
  const stablecoins = ['tether'];

  if (stablecoins.includes(coinId)) return 'stablecoins';
  if (meme.includes(coinId)) return 'meme';
  if (defi.includes(coinId)) return 'defi';
  if (layer1.includes(coinId)) return 'layer1';
  return 'layer1';
};

// Helper to generate realistic historical price movements
export const generateHistoricalData = (coinId: string, currentPrice: number, days: number = 30): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // Different coins have different price trends/volatilities for visual diversity
  let trendMultiplier = 1.0;
  let volatility = 0.03; // default 3% daily volatility

  switch (coinId) {
    case 'bitcoin':
      trendMultiplier = 1.02; // general upwards trend
      volatility = 0.02;
      break;
    case 'ethereum':
      trendMultiplier = 0.99; // general down trending wave
      volatility = 0.025;
      break;
    case 'solana':
      trendMultiplier = 1.15; // highly bullish
      volatility = 0.05;
      break;
    case 'dogecoin':
      trendMultiplier = 1.05;
      volatility = 0.08; // very volatile
      break;
    case 'tether':
      trendMultiplier = 1.0;
      volatility = 0.001; // extremely stable
      break;
    default:
      trendMultiplier = 1.01;
      volatility = 0.035;
  }

  // Generate backwards from today
  let runningPrice = currentPrice;
  const tempPoints: { timestamp: number; price: number; volume: number }[] = [];

  for (let i = 0; i < days; i++) {
    const timestamp = now - i * dayMs;
    // Walk back with some randomness
    const dailyChange = (Math.random() - 0.48) * volatility; // slightly asymmetric so it doesn't just drift out
    // Apply retro-trend when walking backwards
    runningPrice = runningPrice / (1 + dailyChange);
    
    // Add deterministic trend wave
    const wave = Math.sin((i / days) * Math.PI * 2.5) * (currentPrice * volatility * 1.5);
    const finalPrice = Math.max(0.001, runningPrice + wave);

    // Base volume off coin market cap size
    const baseVolume = currentPrice > 1000 ? 15000000000 : 500000000;
    const finalVolume = baseVolume * (0.6 + Math.random() * 0.8);

    tempPoints.push({
      timestamp,
      price: Number(finalPrice.toFixed(coinId === 'bitcoin' || coinId === 'ethereum' || coinId === 'binancecoin' ? 2 : 4)),
      volume: Math.round(finalVolume)
    });
  }

  // Return chronologically ordered
  return tempPoints.reverse().map((point) => {
    const d = new Date(point.timestamp);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const formattedDate = d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    return {
      timestamp: point.timestamp,
      date: dateStr,
      formattedDate,
      price: point.price,
      volume: point.volume
    };
  });
};
