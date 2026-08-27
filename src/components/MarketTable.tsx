import React, { useState } from 'react';
import { MarketAsset, ThemeMode } from '../types';
import { TrendingUp, TrendingDown, Star, ArrowUpDown, ChevronRight, BarChart2 } from 'lucide-react';

interface MarketTableProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  selectedAssetId?: string;
  categoryTitle: string;
  watchlist: string[];
  onToggleWatchlist: (assetId: string) => void;
  theme: ThemeMode;
}

export const MarketTable: React.FC<MarketTableProps> = ({
  assets,
  onSelectAsset,
  selectedAssetId,
  categoryTitle,
  watchlist,
  onToggleWatchlist,
  theme,
}) => {
  const [sortField, setSortField] = useState<'price' | 'changePercent' | 'symbol'>('changePercent');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filterQuery, setFilterQuery] = useState('');

  const isDark = theme === 'dark';

  const handleSort = (field: 'price' | 'changePercent' | 'symbol') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredAssets = assets
    .filter(
      (a) =>
        a.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
        a.symbol.toLowerCase().includes(filterQuery.toLowerCase()) ||
        (a.subCategory && a.subCategory.toLowerCase().includes(filterQuery.toLowerCase()))
    )
    .sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

  return (
    <section className="mb-14">
      {/* Title & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <span>{categoryTitle}</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              isDark ? 'bg-[#2a2e39] text-[#787b86]' : 'bg-gray-100 text-gray-400'
            }`}>
              {filteredAssets.length} assets
            </span>
          </h2>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
            Live terminal pricing, order flow and technical gauges. Click any asset to load the interactive chart.
          </p>
        </div>

        {/* Search within table */}
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Filter symbols & names..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className={`w-full px-3 py-1.5 text-xs rounded-xl border focus:outline-none transition ${
              isDark
                ? 'bg-[#1e222d] border-[#2a2e39] text-white focus:border-blue-500'
                : 'bg-gray-50 border-gray-200 text-gray-900 focus:bg-white focus:ring-2 focus:ring-blue-500'
            }`}
          />
        </div>
      </div>

      {/* Table Card */}
      <div className={`rounded-2xl border shadow-xs overflow-hidden ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-gray-100'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className={`border-b text-[10px] font-bold uppercase tracking-wider ${
              isDark ? 'bg-[#171b26] border-[#2a2e39] text-[#787b86]' : 'bg-gray-50/70 border-gray-100 text-gray-500'
            }`}>
              <tr>
                <th className="py-3 px-4 w-10">★</th>
                <th
                  onClick={() => handleSort('symbol')}
                  className={`py-3 px-4 cursor-pointer transition ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}
                >
                  <div className="flex items-center gap-1">
                    <span>Symbol / Name</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('price')}
                  className={`py-3 px-4 text-right cursor-pointer transition ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Last Price</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('changePercent')}
                  className={`py-3 px-4 text-right cursor-pointer transition ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>24h Change</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right hidden md:table-cell">24h High / Low</th>
                <th className="py-3 px-4 text-right hidden lg:table-cell">Volume</th>
                <th className="py-3 px-4 text-center hidden sm:table-cell">Technical Rating</th>
                <th className="py-3 px-4 text-center hidden xl:table-cell w-28">7D Trend</th>
                <th className="py-3 px-4 text-right w-16">Action</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-[#2a2e39]' : 'divide-gray-100'}`}>
              {filteredAssets.map((asset) => {
                const isSelected = selectedAssetId === asset.id;
                const isPositive = asset.change >= 0;
                const isSaved = watchlist.includes(asset.id);

                return (
                  <tr
                    key={asset.id}
                    id={`market-row-${asset.id}`}
                    onClick={() => onSelectAsset(asset)}
                    className={`cursor-pointer transition-colors group ${
                      isSelected
                        ? isDark ? 'bg-[#131722]' : 'bg-blue-50/60'
                        : isDark ? 'hover:bg-[#131722]/60' : 'hover:bg-gray-50/80'
                    }`}
                  >
                    {/* Watchlist Star */}
                    <td className="py-3 px-4" onClick={(e) => { e.stopPropagation(); onToggleWatchlist(asset.id); }}>
                      <button
                        className="p-1 rounded transition cursor-pointer text-gray-400 hover:text-amber-400"
                        title={isSaved ? 'Remove from watchlist' : 'Add to watchlist'}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            isSaved ? 'fill-amber-400 text-amber-400' : 'currentColor'
                          }`}
                        />
                      </button>
                    </td>

                    {/* Symbol & Name */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {asset.badge ? (
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white font-bold text-[10px] shrink-0"
                            style={{ backgroundColor: asset.badgeBg || '#3b82f6' }}
                          >
                            {asset.badge}
                          </div>
                        ) : (
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 ${
                            isDark ? 'bg-[#2a2e39] text-[#d1d4dc]' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {asset.symbol.slice(0, 3)}
                          </div>
                        )}
                        <div>
                          <div className={`font-bold text-sm transition-colors ${
                            isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900 group-hover:text-blue-600'
                          }`}>
                            {asset.symbol}
                          </div>
                          <div className={`text-[11px] truncate max-w-[140px] sm:max-w-[200px] ${
                            isDark ? 'text-[#787b86]' : 'text-gray-400'
                          }`}>
                            {asset.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Last Price */}
                    <td className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>
                      {asset.price.toLocaleString(undefined, {
                        minimumFractionDigits: asset.decimals || 2,
                        maximumFractionDigits: asset.decimals || 2,
                      })}
                      <span className="text-[10px] font-normal opacity-50 ml-1">{asset.currency || 'USD'}</span>
                    </td>

                    {/* Change % & Value */}
                    <td className="py-3 px-4 text-right">
                      <div
                        className={`inline-flex items-center font-mono font-bold px-2 py-0.5 rounded text-xs ${
                          isPositive
                            ? isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-700'
                            : isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {asset.changePercent.toFixed(2)}%
                      </div>
                      <div className="text-[10px] font-mono opacity-50 mt-0.5">
                        {isPositive ? '+' : ''}
                        {asset.change.toFixed(asset.decimals || 2)}
                      </div>
                    </td>

                    {/* 24h High / Low */}
                    <td className={`py-3 px-4 text-right font-mono text-[11px] hidden md:table-cell ${
                      isDark ? 'text-[#787b86]' : 'text-gray-600'
                    }`}>
                      <div>H: <span className="text-emerald-500 font-semibold">{asset.high24h}</span></div>
                      <div>L: <span className="text-red-500 font-semibold">{asset.low24h}</span></div>
                    </td>

                    {/* Volume */}
                    <td className={`py-3 px-4 text-right font-mono text-xs hidden lg:table-cell ${
                      isDark ? 'text-[#787b86]' : 'text-gray-600'
                    }`}>
                      {asset.volume}
                    </td>

                    {/* Technical Rating */}
                    <td className="py-3 px-4 text-center hidden sm:table-cell">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          asset.technicalRating.includes('Buy')
                            ? 'bg-emerald-500/20 text-emerald-500'
                            : asset.technicalRating.includes('Sell')
                            ? 'bg-red-500/20 text-red-500'
                            : isDark ? 'bg-[#2a2e39] text-[#787b86]' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {asset.technicalRating}
                      </span>
                    </td>

                    {/* Sparkline mini chart */}
                    <td className="py-3 px-4 hidden xl:table-cell">
                      <div className="h-6 w-24 flex items-end gap-0.5">
                        {asset.sparkline.map((val, i) => {
                          const min = Math.min(...asset.sparkline);
                          const max = Math.max(...asset.sparkline);
                          const pct = ((val - min) / (max - min || 1)) * 100;
                          return (
                            <div
                              key={i}
                              className={`w-1.5 rounded-xs transition-all ${
                                isPositive ? 'bg-emerald-500' : 'bg-red-500'
                              }`}
                              style={{ height: `${Math.max(15, pct)}%` }}
                            />
                          );
                        })}
                      </div>
                    </td>

                    {/* View Chart Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAsset(asset);
                        }}
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                          isDark 
                            ? 'text-[#787b86] hover:text-white hover:bg-[#2a2e39]' 
                            : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                        }`}
                        title="Open full interactive chart"
                      >
                        <BarChart2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
