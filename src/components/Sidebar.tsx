import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Coins, 
  TrendingUp, 
  BarChart3, 
  Globe, 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  X,
  Star,
  Zap,
  Github
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isFallback: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, isFallback }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Close mobile sidebar on window resize if screen goes large
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Coins },
    { id: 'analytics', label: 'Historical Trends', icon: BarChart3 },
    { id: 'market-distribution', label: 'Cap Distribution', icon: TrendingUp },
    { id: 'global-overview', label: 'Global Overview', icon: Globe },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-zinc-900/20 backdrop-blur-xl border-r border-zinc-800/50 text-zinc-300">
      {/* Brand Logo Header */}
      <div className="flex items-center justify-between p-5 border-b border-zinc-800/50 h-16">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0 text-white">
            <Zap className="w-5 h-5 fill-white/10" />
          </div>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="font-bold text-lg text-white tracking-tight uppercase whitespace-nowrap"
            >
              Crypto<span className="text-indigo-400">Pulse</span>
            </motion.div>
          )}
        </div>

        {/* Collapse Button - Desktop only */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex p-1.5 hover:bg-zinc-800/40 rounded-md border border-zinc-850 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Toggle Sidebar"
          id="toggle-sidebar-desktop-btn"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Close Button - Mobile only */}
        <button 
          onClick={() => setIsMobileOpen(false)}
          className="lg:hidden p-1.5 hover:bg-zinc-800/40 rounded-md border border-zinc-850 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Close Mobile Sidebar"
          id="close-sidebar-mobile-btn"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer relative group ${
                isActive 
                  ? 'bg-zinc-800/50 text-indigo-400 border border-zinc-700/30' 
                  : 'hover:bg-zinc-800/30 hover:text-zinc-100 text-zinc-400 border border-transparent'
              }`}
              id={`sidebar-item-${item.id}`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-zinc-400 group-hover:text-zinc-200'}`} />
              {!isCollapsed && (
                <span className="truncate">{item.label}</span>
              )}
              {isCollapsed && (
                <div className="absolute left-14 bg-zinc-950 text-white text-xs px-2.5 py-1.5 rounded border border-zinc-800 shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Connection Mode Footer */}
      <div className="p-4 border-t border-zinc-800/50 bg-zinc-950/20">
        <div className="flex flex-col gap-2">
          {!isCollapsed ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Feed Status</span>
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                  isFallback 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                    : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isFallback ? 'bg-amber-400 animate-pulse' : 'bg-indigo-400 animate-pulse'}`}></span>
                  {isFallback ? 'Fallback Data' : 'Live CoinGecko'}
                </span>
              </div>
              
              <div className="p-2.5 bg-zinc-800/20 border border-zinc-800/40 rounded-lg">
                <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                  {isFallback 
                    ? 'CoinGecko limit reached. Displaying detailed local dataset with 24h market simulation.' 
                    : 'Real-time crypto asset feeds connected over secured public proxy layers.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className={`w-2 h-2 rounded-full ${isFallback ? 'bg-amber-400 animate-pulse' : 'bg-indigo-400 animate-pulse'}`} title={isFallback ? 'Fallback Data Active' : 'Live API Active'}></span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Header containing Hamburger Trigger */}
      <header className="lg:hidden flex items-center justify-between bg-zinc-950 border-b border-zinc-800 h-16 px-4 shrink-0 w-full sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400 shrink-0">
            <Zap className="w-5 h-5 fill-emerald-500/10" />
          </div>
          <span className="font-semibold text-white tracking-tight text-sm">
            CRYPTO<span className="text-emerald-400">PULSE</span>
          </span>
        </div>

        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-2 hover:bg-zinc-900 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Open Navigation"
          id="open-sidebar-mobile-btn"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Desktop Persistent Sidebar */}
      <aside 
        className={`hidden lg:block shrink-0 transition-all duration-300 h-screen sticky top-0 z-40 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer backdrop and panel */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Panel Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="absolute top-0 bottom-0 left-0 w-72 max-w-[85vw] h-full"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
