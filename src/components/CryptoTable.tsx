import { useState, useEffect, MouseEvent } from 'react';
import { CoinData, CategoryFilter, SortConfig } from '../types';
import { getCoinCategory, generateHistoricalData } from '../data/fallbackData';
import { 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  ChevronDown, 
  Star, 
  StarOff, 
  TrendingUp, 
  TrendingDown, 
  ExternalLink,
  ChevronUp
} from 'lucide-react';

interface CryptoTableProps {
  coins: CoinData[];
  onSelectCoin: (coinId: string) => void;
  selectedCoinId: string;
}

export default function CryptoTable({ coins, onSelectCoin, selectedCoinId }: CryptoTableProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [showWatchlistOnly, setShowWatchlistOnly] = useState(false);
  
  // Default sorting by market cap rank ascending
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'market_cap_rank',
    direction: 'asc'
  });

  // Load watchlist from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('crypto_watchlist');
      if (stored) {
        setWatchlist(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse watchlist from localStorage', e);
    }
  }, []);

  // Toggle watchlist coin
  const toggleWatchlist = (id: string, e: MouseEvent) => {
    e.stopPropagation(); // don't trigger table row selection
    let next: string[];
    if (watchlist.includes(id)) {
      next = watchlist.filter(item => item !== id);
    } else {
      next = [...watchlist, id];
    }
    setWatchlist(next);
    localStorage.setItem('crypto_watchlist', JSON.stringify(next));
  };

  // Sort function
  const handleSort = (key: SortConfig['key']) => {
    let direction: SortConfig['direction'] = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Filter and sort coins
  const filteredAndSortedCoins = coins
    .filter((coin) => {
      // 1. Search Query filter (matches Name or Symbol)
      const matchesSearch = 
        coin.name.toLowerCase().includes(search.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(search.toLowerCase());

      // 2. Category Dropdown filter
      const coinCat = getCoinCategory(coin.id);
      const matchesCategory = category === 'all' || coinCat === category;

      // 3. Watchlist-only Toggle filter
      const matchesWatchlist = !showWatchlistOnly || watchlist.includes(coin.id);

      return matchesSearch && matchesCategory && matchesWatchlist;
    })
    .sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      // Handle null cases
      if (aVal === null) return 1;
      if (bVal === null) return -1;

      if (sortConfig.direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

  // Table header sort indicator
  const SortIndicator = ({ columnKey }: { columnKey: SortConfig['key'] }) => {
    if (sortConfig.key !== columnKey) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-30 group-hover:opacity-60 transition-opacity ml-1 shrink-0" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-indigo-400 ml-1 shrink-0" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-indigo-400 ml-1 shrink-0" />
    );
  };

  // Mini Sparkline generator for table cells (uses 10 ticks for performance and simplicity)
  const TableRowSparkline = ({ coinId, currentPrice, isPositive }: { coinId: string; currentPrice: number; isPositive: boolean }) => {
    // Generate deterministic dummy price array for stable visual rendering
    const ticks = 10;
    const priceArr: number[] = [];
    let price = currentPrice;
    // Simple deterministic seed based on letters of coinId
    const seed = coinId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    for (let i = 0; i < ticks; i++) {
      const randomFactor = Math.sin(seed + i * 1.5) * 0.03;
      price = price * (1 + randomFactor);
      priceArr.push(price);
    }
    
    const min = Math.min(...priceArr);
    const max = Math.max(...priceArr);
    const range = max - min === 0 ? 1 : max - min;
    const width = 80;
    const height = 24;

    const points = priceArr.map((v, index) => {
      const x = (index / (ticks - 1)) * (width - 2) + 1;
      const y = height - ((v - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const strokeColor = isPositive ? '#10b981' : '#f43f5e';

    return (
      <svg width={width} height={height} className="overflow-visible select-none">
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  return (
    <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl overflow-hidden shadow-lg" id="crypto-assets-table-card">
      {/* Controls Header Row */}
      <div className="p-5 border-b border-zinc-800/50 bg-zinc-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search assets (e.g., BTC, Solana)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-zinc-900/50 border border-zinc-800/60 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 font-sans shadow-inner transition-all"
            id="crypto-table-search-input"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Watchlist Filter Toggle */}
          <button
            onClick={() => setShowWatchlistOnly(!showWatchlistOnly)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              showWatchlistOnly 
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                : 'bg-zinc-900/50 border-zinc-800/60 text-zinc-400 hover:text-white hover:bg-zinc-800/30'
            }`}
            id="watchlist-filter-btn"
          >
            <Star className={`w-3.5 h-3.5 ${showWatchlistOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
            Watchlist {watchlist.length > 0 && `(${watchlist.length})`}
          </button>

          {/* Category Dropdown */}
          <div className="relative flex items-center">
            <span className="text-zinc-500 text-xs font-semibold mr-2 flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filter:
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryFilter)}
              className="px-3 py-2 bg-zinc-900/50 border border-zinc-800/60 rounded-xl text-xs font-semibold text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/50 cursor-pointer shadow-inner appearance-none pr-8 relative"
              id="category-filter-select"
            >
              <option value="all">All Ecosystems</option>
              <option value="layer1">Layer 1 Protocols</option>
              <option value="defi">DeFi Modules</option>
              <option value="meme">Meme Currencies</option>
              <option value="stablecoins">Stablecoins</option>
            </select>
            <div className="absolute right-2.5 pointer-events-none text-zinc-500">
              <ChevronDown className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800/50 text-[10px] text-zinc-500 uppercase tracking-wider font-semibold bg-zinc-900/10">
              <th className="py-4 pl-4 w-10 text-center">Pin</th>
              <th 
                onClick={() => handleSort('market_cap_rank')}
                className="py-4 px-3 w-14 text-center cursor-pointer hover:text-zinc-300 group transition-colors"
                id="th-sort-rank"
              >
                <div className="flex items-center justify-center">
                  Rank <SortIndicator columnKey="market_cap_rank" />
                </div>
              </th>
              <th className="py-4 px-4 min-w-[150px]">Asset</th>
              <th 
                onClick={() => handleSort('current_price')}
                className="py-4 px-4 text-right cursor-pointer hover:text-zinc-300 group transition-colors"
                id="th-sort-price"
              >
                <div className="flex items-center justify-end">
                  Price <SortIndicator columnKey="current_price" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('price_change_percentage_24h')}
                className="py-4 px-4 text-right cursor-pointer hover:text-zinc-300 group transition-colors"
                id="th-sort-change"
              >
                <div className="flex items-center justify-end">
                  24h Change <SortIndicator columnKey="price_change_percentage_24h" />
                </div>
              </th>
              <th className="py-4 px-4 text-right hidden lg:table-cell">24h Range</th>
              <th 
                onClick={() => handleSort('market_cap')}
                className="py-4 px-4 text-right hidden md:table-cell cursor-pointer hover:text-zinc-300 group transition-colors"
                id="th-sort-cap"
              >
                <div className="flex items-center justify-end">
                  Market Cap <SortIndicator columnKey="market_cap" />
                </div>
              </th>
              <th className="py-4 px-4 text-center hidden sm:table-cell w-28">Last 24h</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/30 font-sans">
            {filteredAndSortedCoins.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-zinc-500 font-mono text-xs">
                  No cryptocurrencies match your query filter.
                </td>
              </tr>
            ) : (
              filteredAndSortedCoins.map((coin) => {
                const isSelected = coin.id === selectedCoinId;
                const isPositive = coin.price_change_percentage_24h >= 0;
                const isPinned = watchlist.includes(coin.id);

                return (
                  <tr
                    key={coin.id}
                    onClick={() => onSelectCoin(coin.id)}
                    className={`group hover:bg-zinc-800/20 transition-all duration-150 cursor-pointer ${
                      isSelected ? 'bg-indigo-500/[0.03] border-l-2 border-l-indigo-500' : ''
                    }`}
                    id={`table-row-${coin.id}`}
                  >
                    {/* Watchlist Pin */}
                    <td className="py-4 pl-4 text-center">
                      <button
                        onClick={(e) => toggleWatchlist(coin.id, e)}
                        className={`p-1 rounded-md hover:bg-zinc-800/80 transition-colors cursor-pointer text-zinc-600 ${
                          isPinned ? 'text-amber-400' : 'hover:text-zinc-400'
                        }`}
                        id={`watchlist-pin-${coin.id}`}
                        title={isPinned ? 'Remove from watchlist' : 'Add to watchlist'}
                      >
                        <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400' : ''}`} />
                      </button>
                    </td>

                    {/* Rank */}
                    <td className="py-4 px-3 text-center text-xs font-mono text-zinc-500 font-semibold">
                      #{coin.market_cap_rank}
                    </td>

                    {/* Identity Info */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={coin.image} 
                          alt={coin.name} 
                          className="w-7 h-7 rounded-full shrink-0 select-none pointer-events-none bg-zinc-900"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            // Replace with a simple initial placeholder if API image fails
                            (e.target as HTMLImageElement).src = `https://placehold.co/40x40/18181b/ffffff?text=${coin.symbol.toUpperCase()}`;
                          }}
                        />
                        <div className="truncate">
                          <span className="block text-sm font-bold text-white tracking-tight leading-tight group-hover:text-indigo-400 transition-colors">
                            {coin.name}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[10px] text-zinc-500 uppercase font-mono font-bold leading-none mt-1">
                            {coin.symbol}
                            <span className="text-[9px] text-zinc-600 bg-zinc-900 border border-zinc-900 px-1 rounded-sm capitalize">
                              {getCoinCategory(coin.id)}
                            </span>
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Current Price */}
                    <td className="py-4 px-4 text-right text-sm font-bold font-mono text-white">
                      ${coin.current_price.toLocaleString(undefined, { 
                        minimumFractionDigits: coin.current_price < 1 ? 4 : 2,
                        maximumFractionDigits: coin.current_price < 1 ? 6 : 2
                      })}
                    </td>

                    {/* Change Percentage */}
                    <td className="py-4 px-4 text-right">
                      <span className={`inline-flex items-center gap-0.5 text-xs font-bold font-mono px-2 py-0.5 rounded ${
                        isPositive 
                          ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/10' 
                          : 'text-rose-400 bg-rose-500/10 border border-rose-500/10'
                      }`}>
                        {isPositive ? '+' : ''}{coin.price_change_percentage_24h.toFixed(2)}%
                      </span>
                    </td>

                    {/* Range 24h */}
                    <td className="py-4 px-4 text-right hidden lg:table-cell text-xs font-mono text-zinc-400">
                      <div className="text-[11px] text-zinc-300">H: ${coin.high_24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">L: ${coin.low_24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                    </td>

                    {/* Market Cap */}
                    <td className="py-4 px-4 text-right hidden md:table-cell text-xs font-mono font-bold text-zinc-300">
                      ${coin.market_cap.toLocaleString()}
                    </td>

                    {/* Mini Sparkline */}
                    <td className="py-4 px-4 text-center hidden sm:table-cell">
                      <div className="flex items-center justify-center">
                        <TableRowSparkline coinId={coin.id} currentPrice={coin.current_price} isPositive={isPositive} />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Grid Footer Summary */}
      <div className="p-5 border-t border-zinc-800/50 bg-zinc-950/20 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 font-mono">
        <div>
          Showing {filteredAndSortedCoins.length} of {coins.length} global crypto assets
        </div>
        <div className="flex items-center gap-1">
          <span>Click a row to load premium analytics & custom visual graphs</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-50 text-indigo-400" />
        </div>
      </div>
    </div>
  );
}
