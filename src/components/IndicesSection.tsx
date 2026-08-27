import React from 'react';
import { MarketAsset, ThemeMode } from '../types';
import { TrendingUp, TrendingDown, ChevronRight, Activity } from 'lucide-react';

interface IndicesSectionProps {
  indices: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  selectedAssetId?: string;
  theme: ThemeMode;
}

export const IndicesSection: React.FC<IndicesSectionProps> = ({
  indices,
  onSelectAsset,
  selectedAssetId,
  theme,
}) => {
  const isDark = theme === 'dark';

  return (
    <section className="mb-10">
      {/* Header matching HTML & screenshot */}
      <div className="flex items-center justify-between mb-4">
        <button
          id="indices-header-link"
          onClick={() => indices.length > 0 && onSelectAsset(indices[0])}
          className={`text-2xl sm:text-3xl font-bold flex items-center group cursor-pointer w-max focus:outline-none ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}
        >
          <span>Indices</span>
          <svg
            className={`w-5 h-5 sm:w-6 sm:h-6 ml-1 group-hover:translate-x-1 transition-transform ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 5l7 7-7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
            />
          </svg>
        </button>

        <span className={`text-xs font-medium hidden sm:inline-flex items-center gap-1.5 ${
          isDark ? 'text-[#787b86]' : 'text-gray-500'
        }`}>
          <Activity className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
          <span>Real-time feeds</span>
        </span>
      </div>

      {/* Grid of Index Cards matching screenshot & HTML */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {indices.map((index) => {
          const isSelected = selectedAssetId === index.id;
          const isPositive = index.change >= 0;
          
          // Badge color fallback
          const badgeBg = index.badgeBg || (index.id === 'sp500' ? '#b91c1c' : '#3b82f6');

          return (
            <div
              key={index.id}
              id={`index-card-${index.id}`}
              onClick={() => onSelectAsset(index)}
              className={`rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-all duration-200 border ${
                isSelected
                  ? isDark
                    ? 'bg-[#1e222d] border-[#2962ff] shadow-md ring-1 ring-[#2962ff]/40'
                    : 'bg-blue-50/50 border-blue-200 shadow-md ring-1 ring-blue-500/20'
                  : isDark
                  ? 'bg-[#1e222d] hover:bg-[#2a2e39] border-[#2a2e39]'
                  : 'bg-white hover:bg-gray-50 border-gray-100 hover:border-gray-200 shadow-sm'
              }`}
            >
              {/* Left Badge & Name (Exact visual from screenshot) */}
              <div className="flex items-center mr-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm mr-4 shrink-0 shadow-xs transition-transform group-hover:scale-105"
                  style={{ backgroundColor: badgeBg }}
                >
                  {index.badge || index.symbol}
                </div>
                <div>
                  <div className={`font-semibold text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {index.name}
                  </div>
                  <div className={`text-xs flex items-center gap-1 font-mono ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
                    <span>{index.exchange}</span>
                    <span>•</span>
                    <span className="font-semibold">{index.symbol}</span>
                  </div>
                </div>
              </div>

              {/* Right Price & Change */}
              <div className="text-right shrink-0">
                <div className={`font-mono font-bold text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {index.price.toLocaleString(undefined, {
                    minimumFractionDigits: index.decimals || 2,
                    maximumFractionDigits: index.decimals || 2,
                  })}
                </div>
                <div
                  className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-md mt-0.5 ${
                    isPositive
                      ? isDark ? 'text-emerald-400 bg-emerald-500/10' : 'text-emerald-700 bg-emerald-50'
                      : isDark ? 'text-red-400 bg-red-500/10' : 'text-red-700 bg-red-50'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3 mr-0.5 inline" />
                  ) : (
                    <TrendingDown className="w-3 h-3 mr-0.5 inline" />
                  )}
                  <span>
                    {isPositive ? '+' : ''}
                    {index.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
