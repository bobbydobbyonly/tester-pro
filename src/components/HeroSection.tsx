import React, { useState } from 'react';
import { MarketCategory, MarketRegion, ThemeMode } from '../types';
import { Globe, Check, Radio } from 'lucide-react';

interface HeroSectionProps {
  activeCategory: MarketCategory;
  onSelectCategory: (category: MarketCategory) => void;
  selectedRegion: MarketRegion;
  onSelectRegion: (region: MarketRegion) => void;
  theme: ThemeMode;
}

const CATEGORIES: { id: MarketCategory; label: string; count?: string }[] = [
  { id: 'us-stocks', label: 'US stocks' },
  { id: 'world-stocks', label: 'World stocks' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'gov-bonds', label: 'Government bonds' },
  { id: 'corp-bonds', label: 'Corporate bonds' },
  { id: 'etfs', label: 'ETFs' },
  { id: 'economy', label: 'Economy' },
];

const REGIONS: { id: MarketRegion; label: string; desc: string }[] = [
  { id: 'All', label: 'All markets', desc: 'Global multi-asset overview' },
  { id: 'Americas', label: 'Americas', desc: 'NYSE, NASDAQ, TSX, B3' },
  { id: 'Europe', label: 'Europe', desc: 'LSE, XETRA, Euronext, SIX' },
  { id: 'Asia-Pacific', label: 'Asia-Pacific', desc: 'TSE, HKEX, SGX, ASX' },
  { id: 'Global', label: '24/7 Digital & FX', desc: 'Crypto, Forex & Global Futures' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  activeCategory,
  onSelectCategory,
  selectedRegion,
  onSelectRegion,
  theme,
}) => {
  const [regionDropdownOpen, setRegionDropdownOpen] = useState(false);
  const isDark = theme === 'dark';

  return (
    <section className="text-center mb-10 relative">
      {/* Live Market Pulse Bar */}
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs mb-5 font-medium transition-colors ${
        isDark 
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
          : 'bg-emerald-50 border-emerald-100 text-emerald-800'
      }`}>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="font-bold">Live Market Data</span>
        <span className="opacity-40">•</span>
        <span className="font-mono text-[11px]">NYSE / NASDAQ REGULAR SESSION</span>
      </div>

      {/* Main Hero Title with Dropdown Chevron matching the screenshot */}
      <div className="relative inline-block mb-6">
        <button
          id="hero-markets-title-btn"
          onClick={() => setRegionDropdownOpen(!regionDropdownOpen)}
          className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight flex items-center justify-center mx-auto transition cursor-pointer group select-none focus:outline-none ${
            isDark ? 'text-white hover:text-[#d1d4dc]' : 'text-gray-900 hover:text-gray-700'
          }`}
          aria-expanded={regionDropdownOpen}
        >
          <span>Markets, everywhere</span>
          <svg
            className={`w-8 h-8 sm:w-10 sm:h-10 ml-2 sm:ml-3 transition-transform duration-200 ${
              isDark ? 'text-white' : 'text-gray-900'
            } ${
              regionDropdownOpen ? 'rotate-180' : 'group-hover:translate-y-0.5'
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 9l-7 7-7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
            />
          </svg>
        </button>

        {/* Region Switcher Dropdown */}
        {regionDropdownOpen && (
          <div 
            className={`absolute left-1/2 -translate-x-1/2 mt-3 w-72 sm:w-80 rounded-2xl shadow-2xl border p-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-left ${
              isDark 
                ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' 
                : 'bg-white border-gray-100 text-gray-900'
            }`}
            onMouseLeave={() => setRegionDropdownOpen(false)}
          >
            <div className="px-3 py-2 text-xs font-semibold opacity-50 uppercase tracking-wider flex items-center justify-between">
              <span>Filter by Region</span>
              <Globe className="w-3.5 h-3.5 opacity-60" />
            </div>
            <div className="space-y-1">
              {REGIONS.map((region) => {
                const isSelected = selectedRegion === region.id;
                return (
                  <button
                    key={region.id}
                    onClick={() => {
                      onSelectRegion(region.id);
                      setRegionDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl transition flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? isDark ? 'bg-[#2962ff] text-white font-semibold' : 'bg-blue-50 text-blue-900 font-semibold'
                        : isDark ? 'hover:bg-[#2a2e39] text-[#d1d4dc]' : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{region.label}</div>
                      <div className="text-xs opacity-60 font-normal">{region.desc}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Filter Pills matching the screenshot */}
      <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 text-sm font-medium max-w-4xl mx-auto px-2">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              id={`filter-pill-${cat.id}`}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full cursor-pointer transition-all duration-150 select-none text-xs sm:text-sm font-medium ${
                isActive
                  ? isDark
                    ? 'bg-[#2a2e39] text-white font-semibold shadow-xs border border-[#363a45]'
                    : 'bg-gray-100 text-gray-900 shadow-xs font-semibold ring-1 ring-gray-200/60'
                  : isDark
                  ? 'text-[#787b86] hover:bg-[#1e222d] hover:text-white'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </section>
  );
};
