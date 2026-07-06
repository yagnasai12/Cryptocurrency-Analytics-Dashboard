import { motion } from 'motion/react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  id: string;
  title: string;
  value: string | number;
  changePercentage?: number;
  description?: string;
  icon: LucideIcon;
  sparklineData?: number[];
  loading?: boolean;
  colorTheme?: 'emerald' | 'indigo' | 'amber' | 'blue';
}

export default function StatCard({
  id,
  title,
  value,
  changePercentage,
  description,
  icon: Icon,
  sparklineData = [50, 48, 52, 49, 53, 56, 54, 58, 62, 59, 64],
  loading = false,
  colorTheme = 'indigo'
}: StatCardProps) {
  
  // Theme color maps for Tailwind classes
  const colors = {
    emerald: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      gradient: 'from-emerald-500/10 to-transparent',
      glow: 'shadow-emerald-500/5'
    },
    indigo: {
      text: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
      gradient: 'from-indigo-500/10 to-transparent',
      glow: 'shadow-indigo-500/5'
    },
    amber: {
      text: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      gradient: 'from-amber-500/10 to-transparent',
      glow: 'shadow-amber-500/5'
    },
    blue: {
      text: 'text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/20',
      gradient: 'from-blue-500/10 to-transparent',
      glow: 'shadow-blue-500/5'
    }
  }[colorTheme];

  if (loading) {
    return (
      <div 
        className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg relative overflow-hidden"
        id={`stat-card-loading-${id}`}
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="h-4 w-28 bg-zinc-800/60 rounded animate-pulse" />
          <div className="h-10 w-10 bg-zinc-800/60 rounded-xl animate-pulse" />
        </div>
        <div className="h-8 w-36 bg-zinc-800/60 rounded animate-pulse mb-3" />
        <div className="h-3 w-48 bg-zinc-800/60 rounded animate-pulse" />
        <div className="absolute inset-x-0 bottom-0 h-10 bg-zinc-900/20 animate-pulse" />
      </div>
    );
  }

  // Generate SVG path for sparkline
  const generateSparklineSvg = (data: number[]) => {
    if (data.length < 2) return { path: '', area: '' };
    const width = 140;
    const height = 40;
    const padding = 2;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min === 0 ? 1 : max - min;

    const points = data.map((val, index) => {
      const x = (index / (data.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((val - min) / range) * (height - padding * 2) - padding;
      return { x, y };
    });

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`;

    return { path: pathD, area: areaD };
  };

  const { path, area } = generateSparklineSvg(sparklineData);
  const isPositive = changePercentage === undefined || changePercentage >= 0;

  return (
    <div 
      className={`bg-zinc-900/40 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-lg hover:border-zinc-700/50 hover:bg-zinc-800/30 transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${colors.glow}`}
      id={`stat-card-${id}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-sans">
            {title}
          </span>
          <h3 className="text-2xl font-bold font-mono tracking-tight text-white mt-1.5">
            {value}
          </h3>
        </div>
        
        <div className={`p-2.5 rounded-xl border ${colors.bg} ${colors.border} ${colors.text} shrink-0 shadow-inner`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-end justify-between mt-4 gap-4">
        {/* Detail text or change indicator */}
        <div className="flex flex-col gap-0.5 min-w-[100px]">
          {changePercentage !== undefined ? (
            <div className="flex items-center gap-1">
              <span className={`inline-flex items-center text-xs font-semibold font-mono px-1.5 py-0.5 rounded ${
                isPositive 
                  ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/10' 
                  : 'text-rose-400 bg-rose-500/10 border border-rose-500/10'
              }`}>
                {isPositive ? <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> : <TrendingDown className="w-3.5 h-3.5 mr-0.5" />}
                {isPositive ? '+' : ''}{changePercentage.toFixed(2)}%
              </span>
              <span className="text-[10px] text-zinc-500 font-sans font-medium whitespace-nowrap">24h change</span>
            </div>
          ) : (
            <p className="text-[11px] text-zinc-500 font-sans leading-tight">
              {description}
            </p>
          )}
        </div>

        {/* Dynamic Sparkline */}
        {sparklineData && sparklineData.length > 1 && (
          <div className="w-28 h-10 shrink-0 select-none">
            <svg viewBox="0 0 140 40" className="w-full h-full">
              <defs>
                <linearGradient id={`sparkline-gradient-${id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isPositive ? '#10b981' : '#f43f5e'} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={isPositive ? '#10b981' : '#f43f5e'} stopOpacity="0.00" />
                </linearGradient>
              </defs>
              <path
                d={area}
                fill={`url(#sparkline-gradient-${id})`}
              />
              <path
                d={path}
                fill="none"
                stroke={isPositive ? '#10b981' : '#f43f5e'}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
