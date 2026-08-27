import React, { useState } from 'react';
import { SectorPerformance, ThemeMode } from '../types';
import { 
  Cpu, 
  Radio, 
  Landmark, 
  ShoppingBag, 
  Factory, 
  Activity, 
  Flame, 
  Zap, 
  Building, 
  TrendingUp, 
  TrendingDown, 
  Layers,
  Sparkles
} from 'lucide-react';

interface SectorHeatmapProps {
  sectors: SectorPerformance[];
  theme: ThemeMode;
  onSelectStock?: (symbol: string) => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  Cpu: <Cpu className="w-4 h-4" />,
  Radio: <Radio className="w-4 h-4" />,
  Landmark: <Landmark className="w-4 h-4" />,
  ShoppingBag: <ShoppingBag className="w-4 h-4" />,
  Factory: <Factory className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  Flame: <Flame className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Building: <Building className="w-4 h-4" />,
};

// Top components under each sector for realistic treemap
const SECTOR_COMPONENTS: Record<string, { symbol: string; name: string; change: number; weight: number }[]> = {
  XLK: [
    { symbol: 'NVDA', name: 'NVIDIA', change: 2.85, weight: 35 },
    { symbol: 'AAPL', name: 'Apple', change: 1.12, weight: 32 },
    { symbol: 'MSFT', name: 'Microsoft', change: 0.94, weight: 25 },
    { symbol: 'AVGO', name: 'Broadcom', change: 3.40, weight: 8 },
  ],
  XLC: [
    { symbol: 'GOOGL', name: 'Alphabet', change: 1.65, weight: 45 },
    { symbol: 'META', name: 'Meta Platforms', change: 2.10, weight: 40 },
    { symbol: 'NFLX', name: 'Netflix', change: -0.45, weight: 15 },
  ],
  XLF: [
    { symbol: 'JPM', name: 'JPMorgan Chase', change: 0.85, weight: 40 },
    { symbol: 'BAC', name: 'Bank of America', change: 0.42, weight: 30 },
    { symbol: 'GS', name: 'Goldman Sachs', change: 1.15, weight: 30 },
  ],
  XLY: [
    { symbol: 'AMZN', name: 'Amazon', change: 1.95, weight: 50 },
    { symbol: 'TSLA', name: 'Tesla', change: 3.20, weight: 35 },
    { symbol: 'HD', name: 'Home Depot', change: -0.80, weight: 15 },
  ],
  XLE: [
    { symbol: 'XOM', name: 'Exxon Mobil', change: -1.25, weight: 55 },
    { symbol: 'CVX', name: 'Chevron', change: -0.90, weight: 45 },
  ],
  XLV: [
    { symbol: 'LLY', name: 'Eli Lilly', change: 1.80, weight: 40 },
    { symbol: 'UNH', name: 'UnitedHealth', change: -0.30, weight: 35 },
    { symbol: 'JNJ', name: 'Johnson & Johnson', change: 0.15, weight: 25 },
  ],
  XLI: [
    { symbol: 'CAT', name: 'Caterpillar', change: 0.65, weight: 40 },
    { symbol: 'GE', name: 'GE Aerospace', change: 1.40, weight: 35 },
    { symbol: 'BA', name: 'Boeing', change: -1.80, weight: 25 },
  ],
  XLU: [
    { symbol: 'NEE', name: 'NextEra Energy', change: 0.40, weight: 55 },
    { symbol: 'SO', name: 'Southern Co', change: 0.20, weight: 45 },
  ],
  XLRE: [
    { symbol: 'PLD', name: 'Prologis', change: -0.65, weight: 50 },
    { symbol: 'AMT', name: 'American Tower', change: -0.40, weight: 50 },
  ],
};

export const SectorHeatmap: React.FC<SectorHeatmapProps> = ({ sectors, theme, onSelectStock }) => {
  const [viewMode, setViewMode] = useState<'sectors' | 'treemap'>('treemap');
  const isDark = theme === 'dark';

  return (
    <section className="mb-14">
      {/* Title Bar with Treemap Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              S&P 500 Market Heatmap
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-500">
              SECTOR TREE-MAP
            </span>
          </div>
          <p className={`text-xs ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
            Real-time market cap weighted heatmap & sector relative performance
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className={`p-0.5 rounded-xl border flex items-center text-xs font-semibold ${isDark ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-gray-100 border-gray-200'}`}>
            <button
              onClick={() => setViewMode('treemap')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                viewMode === 'treemap'
                  ? isDark ? 'bg-[#2962ff] text-white' : 'bg-white text-blue-600 shadow-2xs'
                  : isDark ? 'text-[#787b86]' : 'text-gray-500'
              }`}
            >
              Treemap View
            </button>
            <button
              onClick={() => setViewMode('sectors')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                viewMode === 'sectors'
                  ? isDark ? 'bg-[#2962ff] text-white' : 'bg-white text-blue-600 shadow-2xs'
                  : isDark ? 'text-[#787b86]' : 'text-gray-500'
              }`}
            >
              Sector Tiles
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'treemap' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {sectors.map((sec) => {
            const comps = SECTOR_COMPONENTS[sec.symbol] || [];
            const isPos = sec.changePercent >= 0;

            return (
              <div
                key={sec.symbol}
                className={`rounded-2xl p-4 border transition flex flex-col justify-between ${
                  isDark ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-gray-200 shadow-xs'
                }`}
              >
                {/* Sector Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
                      {ICONS_MAP[sec.iconName] || <Activity className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-bold text-xs">{sec.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{sec.marketCap} Cap</div>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                      isPos ? 'bg-emerald-500/15 text-emerald-500' : 'bg-red-500/15 text-red-500'
                    }`}
                  >
                    {isPos ? '+' : ''}{sec.changePercent.toFixed(2)}%
                  </span>
                </div>

                {/* Sub-stock Pro Tiles */}
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {comps.map((c) => {
                    const cPos = c.change >= 0;
                    const tileBg = cPos
                      ? c.change > 2.0 ? 'bg-[#089981]' : 'bg-[#089981]/80'
                      : c.change < -2.0 ? 'bg-[#f23645]' : 'bg-[#f23645]/80';

                    return (
                      <div
                        key={c.symbol}
                        onClick={() => onSelectStock && onSelectStock(c.symbol)}
                        className={`${tileBg} text-white p-2.5 rounded-xl transition-all transform hover:scale-[1.03] cursor-pointer shadow-2xs flex flex-col justify-between min-h-[64px]`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold font-mono text-xs">{c.symbol}</span>
                          <span className="text-[10px] font-mono font-bold">
                            {cPos ? '+' : ''}{c.change.toFixed(2)}%
                          </span>
                        </div>
                        <div className="text-[10px] opacity-85 truncate mt-1">
                          {c.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {sectors.map((sec) => {
            const isPos = sec.changePercent >= 0;
            const bgShade = isPos
              ? sec.changePercent > 1.0 ? 'bg-[#089981] text-white' : 'bg-[#089981]/90 text-white'
              : sec.changePercent < -1.0 ? 'bg-[#f23645] text-white' : 'bg-[#f23645]/90 text-white';

            return (
              <div
                key={sec.symbol}
                id={`sector-card-${sec.symbol}`}
                className={`${bgShade} rounded-xl p-3.5 flex flex-col justify-between transition-transform hover:scale-[1.02] shadow-xs cursor-pointer min-h-[100px]`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 opacity-90 text-xs font-semibold">
                    {ICONS_MAP[sec.iconName] || <Activity className="w-4 h-4" />}
                    <span>{sec.symbol}</span>
                  </div>
                  <div className="flex items-center font-mono font-extrabold text-sm">
                    {isPos ? '+' : ''}{sec.changePercent.toFixed(2)}%
                  </div>
                </div>

                <div className="mt-2">
                  <div className="font-bold text-xs truncate">{sec.name}</div>
                  <div className="text-[10px] opacity-80 mt-0.5 truncate">
                    Leader: {sec.topStock}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
