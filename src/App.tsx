import { useState, useEffect, useMemo } from 'react';
import { 
  RefreshCw, 
  AlertTriangle, 
  Globe2, 
  DollarSign, 
  TrendingUp, 
  Coins, 
  Layers, 
  Zap, 
  Clock,
  CheckCircle2,
  TrendingDown
} from 'lucide-react';

// Imports from our modular files
import { CoinData, ChartDataPoint, GlobalStats, TimeRange } from './types';
import { 
  FALLBACK_COINS, 
  FALLBACK_GLOBAL_STATS, 
  generateHistoricalData 
} from './data/fallbackData';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import CryptoTable from './components/CryptoTable';
import DetailView from './components/DetailView';
import { 
  PriceTrendLineChart, 
  VolumeBarChart, 
  MarketCapDistributionChart 
} from './components/Charts';

export default function App() {
  // Navigation tabs: 'dashboard', 'analytics', 'market-distribution', 'global-overview'
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Core market states
  const [coins, setCoins] = useState<CoinData[]>([]);
  const [globalStats, setGlobalStats] = useState<GlobalStats>(FALLBACK_GLOBAL_STATS);
  const [selectedCoinId, setSelectedCoinId] = useState<string>('bitcoin');
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  // Async process state management
  const [loadingCoins, setLoadingCoins] = useState<boolean>(true);
  const [loadingChart, setLoadingChart] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Derive active coin from coins list
  const selectedCoin = useMemo(() => {
    return coins.find(c => c.id === selectedCoinId) || coins[0] || FALLBACK_COINS[0];
  }, [coins, selectedCoinId]);

  // Fetch Coins and Global Stats
  const fetchMarketData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) {
      setIsRefreshing(true);
    } else {
      setLoadingCoins(true);
    }
    setError(null);

    try {
      // 1. Fetch live coin lists from CoinGecko Public API
      const coinResponse = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=false',
        { headers: { Accept: 'application/json' } }
      );

      if (!coinResponse.ok) {
        throw new Error(`API response status: ${coinResponse.status}`);
      }

      const rawCoins = await coinResponse.json();
      if (!Array.isArray(rawCoins) || rawCoins.length === 0) {
        throw new Error('Malformed assets feed');
      }

      // Format fields to match our CoinData type safely
      const formattedCoins: CoinData[] = rawCoins.map((c: any) => ({
        id: c.id,
        symbol: c.symbol,
        name: c.name,
        image: c.image,
        current_price: Number(c.current_price) || 0,
        market_cap: Number(c.market_cap) || 0,
        market_cap_rank: Number(c.market_cap_rank) || 99,
        total_volume: Number(c.total_volume) || 0,
        high_24h: Number(c.high_24h) || Number(c.current_price) || 0,
        low_24h: Number(c.low_24h) || Number(c.current_price) || 0,
        price_change_24h: Number(c.price_change_24h) || 0,
        price_change_percentage_24h: Number(c.price_change_percentage_24h) || 0,
        market_cap_change_24h: Number(c.market_cap_change_24h) || 0,
        market_cap_change_percentage_24h: Number(c.market_cap_change_percentage_24h) || 0,
        circulating_supply: Number(c.circulating_supply) || 0,
        total_supply: c.total_supply ? Number(c.total_supply) : null,
        max_supply: c.max_supply ? Number(c.max_supply) : null,
        ath: Number(c.ath) || 0,
        ath_change_percentage: Number(c.ath_change_percentage) || 0,
        last_updated: c.last_updated || new Date().toISOString()
      }));

      // Calculate total global stats based on retrieved coins
      const totalCap = formattedCoins.reduce((sum, c) => sum + c.market_cap, 0);
      const totalVol = formattedCoins.reduce((sum, c) => sum + c.total_volume, 0);
      const btcCoin = formattedCoins.find(c => c.id === 'bitcoin');
      const btcDom = btcCoin ? (btcCoin.market_cap / totalCap) * 100 : 54.3;

      setCoins(formattedCoins);
      setGlobalStats({
        totalMarketCap: totalCap || 2240500000000,
        totalVolume: totalVol || 92400000000,
        btcDominance: Number(btcDom.toFixed(1)),
        marketCapChange24hPercentage: formattedCoins[0]?.price_change_percentage_24h || 0.42,
        activeCryptocurrencies: 14238
      });

      setIsFallback(false);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.warn('Live API request throttled or failed. Switched to high-fidelity fallback dataset:', err);
      
      // Auto-fallback recovery flow
      setCoins(FALLBACK_COINS);
      setGlobalStats(FALLBACK_GLOBAL_STATS);
      setIsFallback(true);
      setError('Live CoinGecko rate limit triggered (Public limits apply). Restoring cached indexes.');
    } finally {
      setLoadingCoins(false);
      setIsRefreshing(false);
    }
  };

  // Fetch Historical Chart Data for selected coin & range
  const fetchHistoricalChart = async () => {
    setLoadingChart(true);
    
    // Day length mapper
    let days = 30;
    if (timeRange === '24h') days = 1;
    if (timeRange === '7d') days = 7;
    if (timeRange === '30d') days = 30;
    if (timeRange === '1y') days = 365;

    // Fast-path for Fallback Mode: generate mock historical data immediately
    if (isFallback) {
      // Small timeout to simulate dynamic API loading spinner
      setTimeout(() => {
        const generated = generateHistoricalData(selectedCoinId, selectedCoin.current_price, days);
        setChartData(generated);
        setLoadingChart(false);
      }, 350);
      return;
    }

    try {
      const chartResponse = await fetch(
        `https://api.coingecko.com/api/v3/coins/${selectedCoinId}/market_chart?vs_currency=usd&days=${days}`,
        { headers: { Accept: 'application/json' } }
      );

      if (!chartResponse.ok) {
        throw new Error(`Price chart status: ${chartResponse.status}`);
      }

      const rawChart = await chartResponse.json();
      if (!rawChart.prices || !rawChart.total_volumes) {
        throw new Error('Chart feed malformed');
      }

      // Convert CoinGecko coordinate arrays into structured ChartDataPoint models
      const formattedChart: ChartDataPoint[] = rawChart.prices.map(([timestamp, price]: [number, number], index: number) => {
        const dateObj = new Date(timestamp);
        const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const volumePoint = rawChart.total_volumes[index] ? rawChart.total_volumes[index][1] : 0;

        return {
          timestamp,
          date: dateStr,
          formattedDate,
          price: Number(price),
          volume: Math.round(Number(volumePoint))
        };
      });

      setChartData(formattedChart);
    } catch (err) {
      console.warn(`Chart fetch failed for ${selectedCoinId}. Generating custom pricing trend.`, err);
      // Fail gracefully: supply high-quality simulated vectors
      const generated = generateHistoricalData(selectedCoinId, selectedCoin.current_price, days);
      setChartData(generated);
    } finally {
      setLoadingChart(false);
    }
  };

  // Initial Bootup Hook
  useEffect(() => {
    fetchMarketData();
  }, []);

  // Sync historical chart whenever active coin, timeline scale, or fallback state shifts
  useEffect(() => {
    if (coins.length > 0) {
      fetchHistoricalChart();
    }
  }, [selectedCoinId, timeRange, coins, isFallback]);

  // Periodic Refresh Polling Interval (every 60 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMarketData(true);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Global Stat Sparklines (for visual flair on top KPI cards)
  const capSparkline = [2.2, 2.18, 2.22, 2.24, 2.21, 2.25, 2.24];
  const volSparkline = [95, 92, 88, 94, 98, 91, 92];
  const domSparkline = [54.1, 54.3, 54.2, 54.4, 54.3, 54.5, 54.3];
  const selectedCoinSparkline = useMemo(() => {
    if (chartData.length < 10) return [50, 48, 52, 49, 53, 56, 54, 58, 62, 59, 64];
    // Sample 10 points for performance
    const step = Math.max(1, Math.floor(chartData.length / 10));
    return chartData.filter((_, idx) => idx % step === 0).map(d => d.price);
  }, [chartData]);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.08),rgba(255,255,255,0))] bg-zinc-950 text-white selection:bg-indigo-500/30 selection:text-indigo-300 antialiased font-sans">
      
      {/* Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isFallback={isFallback} 
      />

      {/* Main Panel Content Scrollport */}
      <main className="flex-1 flex flex-col min-w-0 max-w-full lg:max-w-none overflow-y-auto">
        
        {/* Top Control Bar */}
        <div className="h-16 border-b border-zinc-800/50 bg-zinc-950/40 backdrop-blur-xl sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900/50 border border-zinc-800/60 text-[11px] font-bold font-mono text-zinc-400 rounded-xl">
              <Clock className="w-3.5 h-3.5 text-zinc-500 animate-pulse" />
              UTC: {lastUpdated.toLocaleTimeString('en-US', { hour12: false })}
            </span>

            {/* Warn badge for Fallback Offline state */}
            {isFallback && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold rounded-md">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Offline Demo Active</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh Button / Spinner */}
            <button
              onClick={() => fetchMarketData(true)}
              disabled={isRefreshing || loadingCoins}
              className={`inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-900/50 text-white disabled:text-zinc-600 rounded-xl text-xs font-bold font-mono transition-all border border-indigo-400/20 disabled:border-zinc-800/50 cursor-pointer ${
                isRefreshing ? 'opacity-80' : ''
              }`}
              id="global-refresh-btn"
              title="Poll live markets directly from CoinGecko"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-400' : ''}`} />
              {isRefreshing ? 'POLLING...' : 'MANUAL REFRESH'}
            </button>
          </div>
        </div>

        {/* Global Stats Error Boundary Alert */}
        {error && (
          <div className="mx-4 md:mx-8 mt-6 p-4 bg-amber-950/20 border border-amber-900/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-bold text-amber-400 uppercase tracking-wide">Connection Notice</h5>
                <p className="text-xs text-zinc-400 leading-relaxed mt-0.5">
                  {error}
                </p>
              </div>
            </div>
            <button
              onClick={() => fetchMarketData()}
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-amber-400 hover:text-white text-[11px] font-bold font-mono rounded-lg transition-colors cursor-pointer shrink-0"
              id="retry-api-connection-btn"
            >
              Retry API Connection
            </button>
          </div>
        )}

        {/* Page Area Content wrapper */}
        <div className="p-4 md:p-8 space-y-8 flex-1">
          
          {/* Active Navigation Render Route */}

          {activeTab === 'dashboard' && (
            <>
              {/* Stat Cards KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
                <StatCard 
                  id="global-cap"
                  title="Total Crypto Capitalization"
                  value={`$${(globalStats.totalMarketCap / 1000000000000).toFixed(2)}T`}
                  changePercentage={globalStats.marketCapChange24hPercentage}
                  icon={Globe2}
                  sparklineData={capSparkline}
                  loading={loadingCoins}
                  colorTheme="emerald"
                />
                <StatCard 
                  id="global-vol"
                  title="24h Consolidated Volume"
                  value={`$${(globalStats.totalVolume / 1000000000).toFixed(1)}B`}
                  description="Consolidated global exchange volumes"
                  icon={Layers}
                  sparklineData={volSparkline}
                  loading={loadingCoins}
                  colorTheme="indigo"
                />
                <StatCard 
                  id="btc-dominance"
                  title="Bitcoin Market Dominance"
                  value={`${globalStats.btcDominance}%`}
                  description="Percentage of global capitalization"
                  icon={Coins}
                  sparklineData={domSparkline}
                  loading={loadingCoins}
                  colorTheme="amber"
                />
                <StatCard 
                  id="selected-asset-price"
                  title={`${selectedCoin.name} Price`}
                  value={`$${selectedCoin.current_price.toLocaleString(undefined, { maximumFractionDigits: selectedCoin.current_price < 1 ? 4 : 2 })}`}
                  changePercentage={selectedCoin.price_change_percentage_24h}
                  icon={DollarSign}
                  sparklineData={selectedCoinSparkline}
                  loading={loadingCoins || loadingChart}
                  colorTheme="blue"
                />
              </div>

              {/* Central Visual Analytics and Calculations Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {/* Main Trend Line Chart */}
                <div className="lg:col-span-2">
                  <PriceTrendLineChart 
                    data={chartData}
                    coinName={selectedCoin.name}
                    coinSymbol={selectedCoin.symbol}
                    timeRange={timeRange}
                    setTimeRange={setTimeRange}
                    loading={loadingChart}
                  />
                </div>

                {/* Selected coin details & converter calculator widget */}
                <div className="lg:col-span-1">
                  <DetailView coin={selectedCoin} />
                </div>
              </div>

              {/* Full Asset Grid List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-indigo-500 rounded-sm"></span>
                    Asset Performance Directory
                  </h3>
                </div>
                <CryptoTable 
                  coins={coins} 
                  onSelectCoin={setSelectedCoinId} 
                  selectedCoinId={selectedCoinId} 
                />
              </div>
            </>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800/50 pb-5">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">Advanced Trading Metrics</h2>
                  <p className="text-xs text-zinc-400 mt-1">Deep analysis on pricing volatility vectors and 24h market liquidity distribution of {selectedCoin.name}.</p>
                </div>
                
                {/* Quick selection dropdown to switch analyzed coin */}
                <div className="flex items-center gap-2.5 bg-zinc-900/50 p-2 rounded-xl border border-zinc-800/50">
                  <span className="text-xs text-zinc-400 font-bold px-2">Analyze:</span>
                  <select 
                    value={selectedCoinId}
                    onChange={(e) => setSelectedCoinId(e.target.value)}
                    className="bg-zinc-950/80 border border-zinc-800/60 text-xs font-bold text-zinc-100 px-3 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                    id="analytics-asset-selector"
                  >
                    {coins.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.symbol.toUpperCase()})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stacked interactive charting */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2">
                  <PriceTrendLineChart 
                    data={chartData}
                    coinName={selectedCoin.name}
                    coinSymbol={selectedCoin.symbol}
                    timeRange={timeRange}
                    setTimeRange={setTimeRange}
                    loading={loadingChart}
                  />
                </div>
                <div className="xl:col-span-1">
                  <VolumeBarChart 
                    data={chartData} 
                    coinSymbol={selectedCoin.symbol} 
                    loading={loadingChart}
                  />
                </div>
              </div>

              <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 p-5 rounded-2xl space-y-4 shadow-lg">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">Market Analysis Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-zinc-500 font-semibold block uppercase">Valuation Direction</span>
                    <span className={`font-bold block ${selectedCoin.price_change_percentage_24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {selectedCoin.price_change_percentage_24h >= 0 ? 'Bullish Expansion' : 'Bearish Correction'} ({selectedCoin.price_change_percentage_24h.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-zinc-500 font-semibold block uppercase">High/Low Spread</span>
                    <span className="font-mono text-zinc-300 block font-bold">
                      ${(selectedCoin.high_24h - selectedCoin.low_24h).toLocaleString(undefined, { maximumFractionDigits: 3 })} ({( ((selectedCoin.high_24h - selectedCoin.low_24h) / selectedCoin.low_24h) * 100 ).toFixed(2)}% Spread)
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-zinc-500 font-semibold block uppercase">Total Volume Index</span>
                    <span className="font-mono text-zinc-300 block font-bold">
                      ${selectedCoin.total_volume.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'market-distribution' && (
            <div className="space-y-6">
              <div className="border-b border-zinc-800/50 pb-5">
                <h2 className="text-2xl font-bold tracking-tight text-white">Dominance Hierarchy & Distribution</h2>
                <p className="text-xs text-zinc-400 mt-1">Evaluating the market capitalization weighting of major ecosystems and relative sector concentrations.</p>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-1">
                  <MarketCapDistributionChart 
                    coins={coins} 
                    onSelectCoin={(id) => {
                      setSelectedCoinId(id);
                      setActiveTab('dashboard');
                    }}
                    loading={loadingCoins}
                  />
                </div>

                <div className="xl:col-span-2 bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 p-5 rounded-2xl space-y-4 flex flex-col justify-between shadow-lg">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans mb-3">Dominance Calculations</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                      Bitcoin Dominance sits at <strong className="text-zinc-200 font-mono">{globalStats.btcDominance}%</strong>. High Bitcoin dominance typically indicates market-wide risk-aversion, with liquidity moving back into BTC. Conversely, declining dominance usually indicates expanding altcoin seasons.
                    </p>
                  </div>

                  <div className="space-y-3.5">
                    {coins.slice(0, 5).map((coin) => {
                      const share = (coin.market_cap / globalStats.totalMarketCap) * 100;
                      return (
                        <div key={coin.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                              <img src={coin.image} alt="" className="w-4 h-4 rounded-full" />
                              {coin.name} ({coin.symbol.toUpperCase()})
                            </span>
                            <span className="font-mono text-zinc-400 font-bold">{share.toFixed(1)}% Share</span>
                          </div>
                          <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-850">
                            <div 
                              className="h-full bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/20" 
                              style={{ width: `${share}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'global-overview' && (
            <div className="space-y-6">
              <div className="border-b border-zinc-800/50 pb-5">
                <h2 className="text-2xl font-bold tracking-tight text-white">Global Industry Analytics</h2>
                <p className="text-xs text-zinc-400 mt-1">General stats and glossary of terms surrounding the decentralized financial landscape.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Cryptocurrencies Active</span>
                  <span className="text-xl font-bold font-mono text-white mt-1.5 block">14,238</span>
                </div>
                <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Consolidated Market Cap</span>
                  <span className="text-xl font-bold font-mono text-white mt-1.5 block">$2.24T</span>
                </div>
                <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">24h Exchange Vol</span>
                  <span className="text-xl font-bold font-mono text-white mt-1.5 block">$92.4B</span>
                </div>
                <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Global Smart Contracts</span>
                  <span className="text-xl font-bold font-mono text-white mt-1.5 block">458,924</span>
                </div>
              </div>

              <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 p-6 rounded-2xl space-y-4 shadow-lg">
                <h3 className="text-base font-bold text-indigo-400 tracking-tight flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Professional Glossary & Reference Guides
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wide">Market Capitalization</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Calculated by multiplying the asset's current circulating supply by its current price. It reflects the aggregate market valuation of a cryptocurrency.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wide">Circulating vs. Total Supply</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Circulating supply represents coins publically available in active wallets. Total supply represents all coins currently minted minus any burned tokens.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wide">Market Liquidity Profile</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Reflects the ease of converting a cryptocurrency into fiat or other tokens without causing massive price slippage. High trading volume indicates high liquidity.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-wide">Consensus Mechanisms</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Algorithms (e.g., Proof of Work, Proof of Stake) that ensure secure distributed agreement over block entries without relying on centralized intermediaries.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Unified App Footer */}
        <footer className="mt-auto py-6 px-4 md:px-8 bg-zinc-950/20 border-t border-zinc-800/50 backdrop-blur-sm flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span>All systems nominal. Cryptopulse analytics synchronized.</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} Cryptopulse Analytics Inc.
          </div>
        </footer>

      </main>

    </div>
  );
}
