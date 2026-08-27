import React, { useState, useEffect, useRef } from 'react';
import { MarketAsset, ThemeMode } from '../types';
import { Search, X, TrendingUp, TrendingDown, ArrowRight, CornerDownLeft } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  theme: ThemeMode;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  assets,
  onSelectAsset,
  theme,
}) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const filtered = assets.filter((asset) => {
    const matchesQuery =
      asset.symbol.toLowerCase().includes(query.toLowerCase()) ||
      asset.name.toLowerCase().includes(query.toLowerCase()) ||
      (asset.sector && asset.sector.toLowerCase().includes(query.toLowerCase())) ||
      (asset.subCategory && asset.subCategory.toLowerCase().includes(query.toLowerCase()));

    if (!matchesQuery) return false;
    if (filterType === 'all') return true;
    if (filterType === 'stocks') return asset.category === 'us-stocks' || asset.category === 'world-stocks';
    if (filterType === 'crypto') return asset.category === 'crypto';
    if (filterType === 'forex') return asset.category === 'forex';
    if (filterType === 'bonds') return asset.category === 'gov-bonds' || asset.category === 'corp-bonds';
    if (filterType === 'etfs') return asset.category === 'etfs';
    return true;
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        onSelectAsset(filtered[selectedIndex]);
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className={`relative w-full max-w-2xl rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150 ${
          isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-100 text-gray-900'
        }`}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className={`flex items-center px-4 py-3.5 border-b ${isDark ? 'border-[#2a2e39]' : 'border-gray-100'}`}>
          <Search className="w-5 h-5 opacity-40 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search markets, symbols, companies (e.g., NVDA, Bitcoin, S&P 500, EUR/USD)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className={`w-full text-base bg-transparent focus:outline-none ${
              isDark ? 'text-white placeholder-[#787b86]' : 'text-gray-900 placeholder-gray-400'
            }`}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full opacity-40 hover:opacity-100 mr-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
              isDark ? 'bg-[#2a2e39] text-[#787b86] hover:text-white' : 'bg-gray-100 text-gray-500 hover:text-gray-900'
            }`}
          >
            ESC
          </button>
        </div>

        {/* Quick Filter Tabs */}
        <div className={`px-4 py-2 border-b flex items-center gap-2 overflow-x-auto text-xs font-semibold ${
          isDark ? 'border-[#2a2e39] bg-[#171b26]' : 'border-gray-100 bg-gray-50/50'
        }`}>
          {[
            { id: 'all', label: 'All Instruments' },
            { id: 'stocks', label: 'Stocks & Indices' },
            { id: 'crypto', label: 'Crypto' },
            { id: 'forex', label: 'Forex' },
            { id: 'bonds', label: 'Bonds' },
            { id: 'etfs', label: 'ETFs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setFilterType(tab.id);
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition cursor-pointer ${
                filterType === tab.id
                  ? isDark ? 'bg-[#2962ff] text-white shadow-2xs' : 'bg-blue-600 text-white shadow-2xs'
                  : isDark 
                  ? 'bg-[#1e222d] text-[#787b86] hover:text-white border border-[#2a2e39]' 
                  : 'bg-white text-gray-600 hover:bg-gray-200/70 border border-gray-200/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className={`overflow-y-auto flex-1 divide-y p-2 ${isDark ? 'divide-[#2a2e39]' : 'divide-gray-100'}`}>
          {filtered.length === 0 ? (
            <div className="py-12 text-center opacity-40">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">No financial instruments found</p>
              <p className="text-xs mt-1">Try searching for symbols like "AAPL", "BTC", or "SPX"</p>
            </div>
          ) : (
            filtered.map((asset, index) => {
              const isSelected = index === selectedIndex;
              const isPositive = asset.change >= 0;

              return (
                <div
                  key={asset.id}
                  id={`search-result-${asset.id}`}
                  onClick={() => {
                    onSelectAsset(asset);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition ${
                    isSelected 
                      ? isDark ? 'bg-[#2a2e39] text-white' : 'bg-blue-50/80 text-blue-900' 
                      : isDark ? 'hover:bg-[#171b26]' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                      style={{ backgroundColor: asset.badgeBg || '#3b82f6' }}
                    >
                      {asset.badge || asset.symbol.slice(0, 3)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{asset.symbol}</span>
                        <span className="text-[11px] opacity-40 font-mono">• {asset.exchange}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded ${
                          isDark ? 'bg-[#131722] text-[#787b86]' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {asset.category}
                        </span>
                      </div>
                      <div className={`text-xs truncate max-w-xs ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>{asset.name}</div>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-4">
                    <div>
                      <div className={`font-mono font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        {asset.price.toLocaleString(undefined, {
                          minimumFractionDigits: asset.decimals || 2,
                          maximumFractionDigits: asset.decimals || 2,
                        })}
                      </div>
                      <div
                        className={`text-xs font-mono font-bold ${
                          isPositive ? 'text-emerald-500' : 'text-red-500'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {asset.changePercent.toFixed(2)}%
                      </div>
                    </div>

                    {isSelected && (
                      <CornerDownLeft className="w-4 h-4 text-blue-500 hidden sm:block" />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer Key Hints */}
        <div className={`px-4 py-2.5 border-t flex items-center justify-between text-[11px] ${
          isDark ? 'bg-[#171b26] border-[#2a2e39] text-[#787b86]' : 'bg-gray-50 border-gray-100 text-gray-400'
        }`}>
          <div className="flex items-center gap-3">
            <span><kbd className={`px-1 py-0.5 border rounded text-[10px] ${isDark ? 'bg-[#131722] border-[#2a2e39] text-white' : 'bg-white text-gray-600'}`}>↑</kbd> <kbd className={`px-1 py-0.5 border rounded text-[10px] ${isDark ? 'bg-[#131722] border-[#2a2e39] text-white' : 'bg-white text-gray-600'}`}>↓</kbd> navigate</span>
            <span><kbd className={`px-1 py-0.5 border rounded text-[10px] ${isDark ? 'bg-[#131722] border-[#2a2e39] text-white' : 'bg-white text-gray-600'}`}>↵</kbd> select</span>
            <span><kbd className={`px-1 py-0.5 border rounded text-[10px] ${isDark ? 'bg-[#131722] border-[#2a2e39] text-white' : 'bg-white text-gray-600'}`}>esc</kbd> close</span>
          </div>
          <span>TradingView Fast Search</span>
        </div>
      </div>
    </div>
  );
};
