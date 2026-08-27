import React from 'react';
import { MarketAsset, ThemeMode } from '../types';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface TickerTapeProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  selectedAssetId?: string;
  theme: ThemeMode;
}

export const TickerTape: React.FC<TickerTapeProps> = ({
  assets,
  onSelectAsset,
  selectedAssetId,
  theme,
}) => {
  // Highlight marquee items: SPX, NDX, DJI, BTC, ETH, EUR/USD, GOLD, OIL, US10Y, NVDA, AAPL, TSLA
  const tapeAssets = assets.filter((a) => 
    ['sp500', 'nasdaq100', 'dow30', 'btc', 'eth', 'eurusd', 'gold', 'crude-oil', 'us10y', 'nvda', 'aapl', 'tsla'].includes(a.id)
  );

  const displayList = tapeAssets.length > 0 ? [...tapeAssets, ...tapeAssets] : [...assets.slice(0, 10), ...assets.slice(0, 10)];

  const isDark = theme === 'dark';

  return (
    <div 
      className={`border-b text-xs overflow-hidden select-none py-1.5 transition-colors ${
        isDark 
          ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]' 
          : 'bg-[#f8f9fd] border-gray-200/80 text-gray-800'
      }`}
    >
      <div className="flex items-center">
        {/* Live Badge */}
        <div className={`px-3 py-0.5 flex items-center gap-1.5 shrink-0 border-r font-mono text-[10px] font-bold uppercase tracking-wider z-10 ${
          isDark ? 'bg-[#1e222d] border-[#2a2e39] text-emerald-400' : 'bg-white border-gray-200 text-emerald-600'
        }`}>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
          <span>Live Feeds</span>
        </div>

        {/* Scrolling Ticker Track */}
        <div className="flex-1 overflow-x-auto no-scrollbar flex items-center space-x-6 px-4 whitespace-nowrap">
          {displayList.map((item, idx) => {
            const isPos = item.change >= 0;
            const isSelected = selectedAssetId === item.id;
            
            return (
              <button
                key={`${item.id}-${idx}`}
                onClick={() => onSelectAsset(item)}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md transition-all cursor-pointer group ${
                  isSelected 
                    ? isDark ? 'bg-[#2a2e39] text-white shadow-xs' : 'bg-blue-50 text-blue-900 border border-blue-200' 
                    : isDark ? 'hover:bg-[#1e222d]' : 'hover:bg-gray-200/60'
                }`}
              >
                <span className={`font-bold font-mono text-xs ${isDark ? 'text-[#e0e3eb]' : 'text-gray-900'}`}>
                  {item.symbol}
                </span>

                <span className="font-mono text-xs font-semibold">
                  {item.price.toLocaleString(undefined, {
                    minimumFractionDigits: item.decimals || 2,
                    maximumFractionDigits: item.decimals || 2,
                  })}
                </span>

                <span
                  className={`font-mono text-[11px] font-bold flex items-center gap-0.5 ${
                    isPos ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {isPos ? '+' : ''}
                  {item.changePercent.toFixed(2)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
