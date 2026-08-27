import React from 'react';
import { NewsItem, ThemeMode } from '../types';
import { Newspaper, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface NewsSectionProps {
  news: NewsItem[];
  theme: ThemeMode;
  onSelectSymbol?: (symbol: string) => void;
}

export const NewsSection: React.FC<NewsSectionProps> = ({ news, theme, onSelectSymbol }) => {
  const isDark = theme === 'dark';

  return (
    <section className="mb-14" id="news">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className={`text-xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <Newspaper className="w-5 h-5 text-purple-500" />
            <span>Top Market Stories & Analysis</span>
          </h3>
          <p className={`text-xs ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
            Curated real-time financial reporting and macroeconomic briefings
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {news.map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl p-5 border shadow-xs transition flex flex-col justify-between ${
              isDark 
                ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#363a45]' 
                : 'bg-white border-gray-100 hover:shadow-md'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                  isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-50 text-blue-600'
                }`}>
                  {item.source}
                </span>
                <span className="text-[11px] opacity-50">{item.timeAgo}</span>
              </div>
              <h4 className={`font-bold text-sm leading-snug transition cursor-pointer ${
                isDark ? 'text-white hover:text-blue-400' : 'text-gray-900 hover:text-blue-600'
              }`}>
                {item.title}
              </h4>
            </div>

            <div className={`flex items-center justify-between pt-4 mt-3 border-t ${
              isDark ? 'border-[#2a2e39]' : 'border-gray-100'
            }`}>
              {item.relatedSymbol ? (
                <button
                  onClick={() => onSelectSymbol && onSelectSymbol(item.relatedSymbol!)}
                  className={`inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded cursor-pointer transition ${
                    isDark 
                      ? 'bg-[#131722] text-[#d1d4dc] hover:text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{item.relatedSymbol}</span>
                </button>
              ) : (
                <span className="text-xs opacity-50">{item.category}</span>
              )}

              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded ${
                  item.sentiment === 'Bullish'
                    ? isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-700'
                    : item.sentiment === 'Bearish'
                    ? isDark ? 'bg-red-500/15 text-red-400' : 'bg-red-50 text-red-700'
                    : isDark ? 'bg-[#2a2e39] text-[#787b86]' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {item.sentiment === 'Bullish' && <TrendingUp className="w-3 h-3" />}
                {item.sentiment === 'Bearish' && <TrendingDown className="w-3 h-3" />}
                {item.sentiment === 'Neutral' && <Minus className="w-3 h-3" />}
                <span>{item.sentiment}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
