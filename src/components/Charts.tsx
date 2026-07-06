import { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import { ChartDataPoint, CoinData, TimeRange } from '../types';
import { Calendar, DollarSign, TrendingUp, BarChart3, PieChart as PieIcon } from 'lucide-react';

// Custom tooltip for Area Price Chart
const CustomPriceTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900/90 border border-zinc-800/60 rounded-xl p-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono mb-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{data.formattedDate || label}</span>
        </div>
        <div className="text-sm font-bold font-mono text-emerald-400">
          ${data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
        </div>
        {data.volume && (
          <div className="text-[11px] text-zinc-400 font-mono mt-1">
            Vol: <span className="text-zinc-200">${data.volume.toLocaleString()}</span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// Custom tooltip for Volume Bar Chart
const CustomVolumeTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-zinc-900/90 border border-zinc-800/60 rounded-xl p-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono mb-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{data.formattedDate || label}</span>
        </div>
        <div className="text-xs font-semibold text-indigo-400 font-mono">
          Vol: ${data.volume.toLocaleString()}
        </div>
      </div>
    );
  }
  return null;
};

// --- PRICE TREND AREA CHART CARD ---
interface PriceChartProps {
  data: ChartDataPoint[];
  coinName: string;
  coinSymbol: string;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  loading?: boolean;
}

export function PriceTrendLineChart({
  data,
  coinName,
  coinSymbol,
  timeRange,
  setTimeRange,
  loading = false
}: PriceChartProps) {
  const timeRanges: { id: TimeRange; label: string }[] = [
    { id: '24h', label: '24h' },
    { id: '7d', label: '7D' },
    { id: '30d', label: '30D' },
    { id: '1y', label: '1Y' }
  ];

  // Determine change direction for color accent
  const firstPrice = data[0]?.price || 0;
  const lastPrice = data[data.length - 1]?.price || 0;
  const priceChange = lastPrice - firstPrice;
  const isPositive = priceChange >= 0;
  
  const strokeColor = isPositive ? '#10b981' : '#f43f5e';
  const fillGradientId = `chart-area-glow-${coinSymbol}`;

  return (
    <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg relative" id="price-trend-chart-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider font-sans">Historical Valuation</h4>
            <h3 className="text-lg font-bold text-white tracking-tight">
              {coinName} <span className="text-zinc-500 text-sm font-mono uppercase">({coinSymbol})</span>
            </h3>
          </div>
        </div>

        {/* Time Selector Buttons */}
        <div className="flex bg-zinc-900/40 p-1 rounded-xl border border-zinc-800/50 self-start md:self-auto shadow-inner">
          {timeRanges.map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeRange === range.id
                  ? 'bg-zinc-850 text-white shadow-md border border-zinc-750'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/30'
              }`}
              id={`time-btn-${range.id}`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-72 w-full flex items-center justify-center bg-zinc-900/20 rounded-2xl border border-zinc-800/40 animate-pulse">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
            <span className="text-xs text-zinc-500 font-mono">Analyzing Market Candlesticks...</span>
          </div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-72 w-full flex items-center justify-center text-zinc-500 font-mono text-sm border border-dashed border-zinc-800 rounded-lg">
          No historical tick data available
        </div>
      ) : (
        <div className="h-72 w-full overflow-hidden select-none">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={fillGradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.00} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#52525b" 
                fontSize={10} 
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#52525b" 
                fontSize={10} 
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                domain={['auto', 'auto']}
                tickFormatter={(val) => {
                  if (val >= 1000) return `$${(val / 1000).toFixed(1)}k`;
                  if (val < 1) return `$${val.toFixed(3)}`;
                  return `$${val.toFixed(1)}`;
                }}
              />
              <Tooltip content={<CustomPriceTooltip />} />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke={strokeColor} 
                strokeWidth={2}
                fillOpacity={1} 
                fill={`url(#${fillGradientId})`}
                activeDot={{ r: 5, strokeWidth: 0, fill: strokeColor }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}


// --- TRADING VOLUME BAR CHART CARD ---
interface VolumeChartProps {
  data: ChartDataPoint[];
  coinSymbol: string;
  loading?: boolean;
}

export function VolumeBarChart({ data, coinSymbol, loading = false }: VolumeChartProps) {
  return (
    <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg relative h-full flex flex-col justify-between" id="volume-chart-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider font-sans">Trading Volume Profile</h4>
          <h3 className="text-lg font-bold text-white tracking-tight">
            24h Liquidity Blocks <span className="text-zinc-500 text-sm font-mono uppercase">({coinSymbol})</span>
          </h3>
        </div>
      </div>

      {loading ? (
        <div className="h-[210px] w-full flex items-center justify-center bg-zinc-900/20 rounded-2xl border border-zinc-800/40 animate-pulse">
          <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
        </div>
      ) : data.length === 0 ? (
        <div className="h-[210px] w-full flex items-center justify-center text-zinc-500 font-mono text-sm border border-dashed border-zinc-800 rounded-lg">
          No volume index records
        </div>
      ) : (
        <div className="h-[210px] w-full select-none">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#52525b" 
                fontSize={9} 
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#52525b" 
                fontSize={9} 
                fontFamily="JetBrains Mono"
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => {
                  if (val >= 1000000000) return `$${(val / 1000000000).toFixed(1)}B`;
                  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
                  return `$${val.toLocaleString()}`;
                }}
              />
              <Tooltip content={<CustomVolumeTooltip />} />
              <Bar 
                dataKey="volume" 
                fill="#6366f1" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}


// --- MARKET CAP DISTRIBUTION PIE CHART CARD ---
interface PieChartProps {
  coins: CoinData[];
  onSelectCoin?: (coinId: string) => void;
  loading?: boolean;
}

export function MarketCapDistributionChart({ coins, onSelectCoin, loading = false }: PieChartProps) {
  // Take top 5 coins + sum others
  const topCount = 5;
  const sortedCoins = [...coins].sort((a, b) => b.market_cap - a.market_cap);
  const topCoins = sortedCoins.slice(0, topCount);
  const otherCoins = sortedCoins.slice(topCount);
  
  const totalMarketCap = coins.reduce((sum, c) => sum + c.market_cap, 0);
  const otherMarketCap = otherCoins.reduce((sum, c) => sum + c.market_cap, 0);

  const pieData = [
    ...topCoins.map(c => ({
      id: c.id,
      name: c.name,
      symbol: c.symbol,
      value: c.market_cap,
      percentage: (c.market_cap / totalMarketCap) * 100
    })),
    ...(otherMarketCap > 0 ? [{
      id: 'others',
      name: 'Other Assets',
      symbol: 'OTH',
      value: otherMarketCap,
      percentage: (otherMarketCap / totalMarketCap) * 100
    }] : [])
  ];

  // Neon palette for distribution
  const COLORS = ['#10b981', '#6366f1', '#3b82f6', '#f59e0b', '#ec4899', '#71717a'];

  return (
    <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg relative h-full flex flex-col justify-between" id="market-cap-pie-chart-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
          <PieIcon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider font-sans">Market Cap Weighting</h4>
          <h3 className="text-lg font-bold text-white tracking-tight">Dominance Hierarchy</h3>
        </div>
      </div>

      {loading ? (
        <div className="h-[210px] w-full flex items-center justify-center bg-zinc-900/20 rounded-2xl border border-zinc-800/40 animate-pulse">
          <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
        </div>
      ) : coins.length === 0 ? (
        <div className="h-[210px] w-full flex items-center justify-center text-zinc-500 font-mono text-sm border border-dashed border-zinc-800 rounded-lg">
          No asset data loaded
        </div>
      ) : (
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 py-2">
          {/* Donut Chart */}
          <div className="w-44 h-44 shrink-0 select-none relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="#09090b"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      className="cursor-pointer outline-none hover:opacity-85 transition-opacity"
                      onClick={() => entry.id !== 'others' && onSelectCoin?.(entry.id)}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: number) => [`$${val.toLocaleString()}`, 'Market Cap']}
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', fontFamily: 'JetBrains Mono', fontSize: '12px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Centered Total Dominance Indicator */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold font-sans tracking-wider">Top Asset</span>
              <span className="text-xs font-bold font-mono text-emerald-400 mt-0.5">
                {topCoins[0]?.symbol.toUpperCase() || 'N/A'}: {( (topCoins[0]?.market_cap / totalMarketCap) * 100 ).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Legends and Metrics */}
          <div className="flex-1 space-y-2 w-full">
            {pieData.map((data, index) => (
              <button
                key={data.id}
                onClick={() => data.id !== 'others' && onSelectCoin?.(data.id)}
                disabled={data.id === 'others'}
                className={`w-full flex items-center justify-between text-left p-1.5 rounded hover:bg-zinc-900/40 transition-colors ${
                  data.id !== 'others' ? 'cursor-pointer' : 'cursor-default'
                }`}
                id={`pie-legend-item-${data.id}`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <div 
                    className="w-2.5 h-2.5 rounded-full shrink-0" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                  />
                  <span className="text-xs font-semibold text-zinc-300 font-sans truncate">
                    {data.name}
                  </span>
                  <span className="text-[9px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-800 px-1 rounded uppercase">
                    {data.symbol}
                  </span>
                </div>
                <span className="text-xs font-bold font-mono text-zinc-400 shrink-0 pl-2">
                  {data.percentage.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
