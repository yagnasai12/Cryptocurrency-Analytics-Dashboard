import { useState, useEffect } from 'react';
import { CoinData } from '../types';
import { 
  Calculator, 
  Coins, 
  Info, 
  TrendingUp, 
  Scale, 
  Clock, 
  ArrowRightLeft,
  Crown,
  Share2
} from 'lucide-react';

interface DetailViewProps {
  coin: CoinData | undefined;
}

export default function DetailView({ coin }: DetailViewProps) {
  const [cryptoAmount, setCryptoAmount] = useState<string>('1');
  const [usdAmount, setUsdAmount] = useState<string>('');

  // Handle selected coin change or rate change
  useEffect(() => {
    if (coin) {
      const initialUsd = (1 * coin.current_price).toFixed(2);
      setUsdAmount(initialUsd);
      setCryptoAmount('1');
    }
  }, [coin]);

  if (!coin) {
    return (
      <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-6 h-full flex flex-col items-center justify-center text-center shadow-lg">
        <div className="p-3 bg-zinc-900/50 border border-zinc-800/40 rounded-full text-zinc-650 mb-3 animate-pulse">
          <Coins className="w-8 h-8" />
        </div>
        <p className="text-sm font-semibold text-zinc-400">No Asset Selected</p>
        <p className="text-xs text-zinc-500 mt-1 max-w-[200px]">Select a cryptocurrency from the list below to evaluate technical specifications.</p>
      </div>
    );
  }

  // Dual-conversion calculator handlers
  const handleCryptoChange = (val: string) => {
    setCryptoAmount(val);
    if (val === '') {
      setUsdAmount('');
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setUsdAmount((num * coin.current_price).toFixed(2));
    } else {
      setUsdAmount('');
    }
  };

  const handleUsdChange = (val: string) => {
    setUsdAmount(val);
    if (val === '') {
      setCryptoAmount('');
      return;
    }
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setCryptoAmount((num / coin.current_price).toFixed(6));
    } else {
      setCryptoAmount('');
    }
  };

  // Supply percentage ratio
  const supplyRatio = coin.total_supply && coin.circulating_supply
    ? (coin.circulating_supply / coin.total_supply) * 100
    : null;

  return (
    <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg space-y-6" id={`detail-view-${coin.id}`}>
      {/* Header Profile */}
      <div className="flex items-center justify-between border-b border-zinc-800/50 pb-4">
        <div className="flex items-center gap-3">
          <img 
            src={coin.image} 
            alt={coin.name} 
            className="w-10 h-10 rounded-full select-none"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-tight">{coin.name}</h3>
              <span className="text-[10px] font-mono font-bold uppercase text-zinc-500 bg-zinc-900 border border-zinc-850 px-1.5 py-0.5 rounded">
                {coin.symbol}
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium">Rank #{coin.market_cap_rank} Asset Profile</p>
          </div>
        </div>

        {/* Dynamic Badge */}
        <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg">
          <Crown className="w-3.5 h-3.5 fill-amber-500/10" /> Top {coin.market_cap_rank <= 5 ? 'Tier' : 'Market'}
        </span>
      </div>

      {/* Deep Statistics Grid */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 font-sans">
          Technical Specifications
        </h4>

        <div className="grid grid-cols-2 gap-3.5">
          {/* ATH */}
          <div className="bg-zinc-900/50 border border-zinc-800/40 rounded-xl p-3">
            <span className="text-[10px] text-zinc-500 font-semibold uppercase block">All-Time High</span>
            <span className="text-sm font-bold font-mono text-zinc-200 block mt-1">
              ${coin.ath.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
            <span className="text-[10px] font-mono text-rose-500 block mt-0.5 font-bold">
              {coin.ath_change_percentage.toFixed(1)}% from peak
            </span>
          </div>

          {/* Supply Coverage */}
          <div className="bg-zinc-900/50 border border-zinc-800/40 rounded-xl p-3">
            <span className="text-[10px] text-zinc-500 font-semibold uppercase block">Circulating Supply</span>
            <span className="text-sm font-bold font-mono text-zinc-200 block mt-1">
              {coin.circulating_supply.toLocaleString()}
            </span>
            <span className="text-[10px] font-mono text-zinc-500 block mt-0.5">
              {supplyRatio ? `${supplyRatio.toFixed(1)}% of total` : 'Unlimited supply cap'}
            </span>
          </div>

          {/* 24h High */}
          <div className="bg-zinc-900/50 border border-zinc-800/40 rounded-xl p-3">
            <span className="text-[10px] text-zinc-500 font-semibold uppercase block">24h Peak Valuation</span>
            <span className="text-sm font-bold font-mono text-emerald-400 block mt-1">
              ${coin.high_24h.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </span>
          </div>

          {/* 24h Low */}
          <div className="bg-zinc-900/50 border border-zinc-800/40 rounded-xl p-3">
            <span className="text-[10px] text-zinc-500 font-semibold uppercase block">24h Floor Valuation</span>
            <span className="text-sm font-bold font-mono text-rose-400 block mt-1">
              ${coin.low_24h.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Conversions Widget */}
      <div className="bg-zinc-900/30 border border-zinc-800/40 p-4 rounded-2xl space-y-3.5 shadow-inner">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-indigo-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-sans">
            Liquidity Converter
          </h4>
        </div>

        <div className="space-y-3">
          {/* Crypto Field */}
          <div className="relative">
            <span className="absolute inset-y-0 right-3 flex items-center text-xs font-mono font-bold text-zinc-500 uppercase pointer-events-none">
              {coin.symbol}
            </span>
            <input
              type="number"
              value={cryptoAmount}
              onChange={(e) => handleCryptoChange(e.target.value)}
              placeholder="0.00"
              step="any"
              className="w-full pl-3 pr-16 py-2 bg-zinc-950/80 border border-zinc-800/60 rounded-xl text-sm font-bold font-mono text-white placeholder-zinc-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 shadow-inner"
              id="crypto-calc-input"
            />
          </div>

          {/* Swap Indicator icon */}
          <div className="flex justify-center">
            <div className="p-1.5 bg-zinc-900 border border-zinc-800/50 rounded-lg text-indigo-400">
              <ArrowRightLeft className="w-3.5 h-3.5 rotate-90" />
            </div>
          </div>

          {/* Fiat Field */}
          <div className="relative">
            <span className="absolute inset-y-0 right-3 flex items-center text-xs font-mono font-bold text-zinc-500 pointer-events-none">
              USD ($)
            </span>
            <input
              type="number"
              value={usdAmount}
              onChange={(e) => handleUsdChange(e.target.value)}
              placeholder="0.00"
              step="any"
              className="w-full pl-3 pr-16 py-2 bg-zinc-950/80 border border-zinc-800/60 rounded-xl text-sm font-bold font-mono text-white placeholder-zinc-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 shadow-inner"
              id="usd-calc-input"
            />
          </div>
        </div>

        <p className="text-[10px] text-zinc-500 font-sans leading-normal">
          Calculations are based on the live index price of <strong className="text-zinc-400 font-mono">${coin.current_price.toLocaleString()}</strong>. Standard network transaction & smart contract fees are not included.
        </p>
      </div>

      {/* Coin Insights Footer */}
      <div className="flex items-start gap-2.5 p-3 bg-zinc-900/10 border border-zinc-800/30 rounded-xl">
        <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
        <p className="text-[11px] text-zinc-400 leading-normal font-sans">
          This system is configured to monitor high-frequency liquidity pools. Make sure to review block network congestion levels before initiating real transactions.
        </p>
      </div>
    </div>
  );
}
