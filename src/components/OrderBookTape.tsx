import React, { useState, useEffect, useMemo } from 'react';
import { MarketAsset, OrderBookEntry, TradeTapeItem, ThemeMode } from '../types';
import { Layers, Activity, ArrowUpRight, ArrowDownRight, RefreshCw, BarChart2 } from 'lucide-react';

interface OrderBookTapeProps {
  asset: MarketAsset;
  theme: ThemeMode;
}

export const OrderBookTape: React.FC<OrderBookTapeProps> = ({ asset, theme }) => {
  const [tab, setTab] = useState<'book' | 'tape' | 'stats'>('book');
  const [bids, setBids] = useState<OrderBookEntry[]>([]);
  const [asks, setAsks] = useState<OrderBookEntry[]>([]);
  const [trades, setTrades] = useState<TradeTapeItem[]>([]);

  const isDark = theme === 'dark';
  const decimals = asset.decimals ?? 2;

  // Generate initial order book around current asset price
  useEffect(() => {
    const current = asset.price;
    const tick = current > 1000 ? 1 : current > 100 ? 0.05 : 0.001;

    const newBids: OrderBookEntry[] = [];
    const newAsks: OrderBookEntry[] = [];

    let cumBid = 0;
    for (let i = 1; i <= 8; i++) {
      const price = current - i * tick * (1 + Math.random() * 0.5);
      const amount = Number((Math.random() * 5 + 0.5).toFixed(3));
      cumBid += amount;
      newBids.push({
        price: Number(price.toFixed(decimals)),
        amount,
        total: Number(cumBid.toFixed(3)),
        depthPercent: 0,
      });
    }

    let cumAsk = 0;
    for (let i = 1; i <= 8; i++) {
      const price = current + i * tick * (1 + Math.random() * 0.5);
      const amount = Number((Math.random() * 5 + 0.5).toFixed(3));
      cumAsk += amount;
      newAsks.push({
        price: Number(price.toFixed(decimals)),
        amount,
        total: Number(cumAsk.toFixed(3)),
        depthPercent: 0,
      });
    }

    // Calc depth percentages
    const maxTotal = Math.max(cumBid, cumAsk) || 1;
    newBids.forEach((b) => (b.depthPercent = Math.min(100, (b.total / maxTotal) * 100)));
    newAsks.forEach((a) => (a.depthPercent = Math.min(100, (a.total / maxTotal) * 100)));

    setBids(newBids);
    setAsks(newAsks);

    // Initial trades tape
    const initialTrades: TradeTapeItem[] = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const t = new Date(now.getTime() - i * 3000);
      const timeStr = t.toTimeString().split(' ')[0];
      const isBuy = Math.random() > 0.48;
      const tradePrice = isBuy ? current + (Math.random() * tick) : current - (Math.random() * tick);
      initialTrades.push({
        id: `trade-${Date.now()}-${i}`,
        price: Number(tradePrice.toFixed(decimals)),
        amount: Number((Math.random() * 3 + 0.1).toFixed(3)),
        time: timeStr,
        side: isBuy ? 'buy' : 'sell',
      });
    }
    setTrades(initialTrades);
  }, [asset.id, asset.price, decimals]);

  // Live order book & tape tick simulation
  useEffect(() => {
    const interval = setInterval(() => {
      const isBuy = Math.random() > 0.49;
      const tick = asset.price > 1000 ? 0.8 : asset.price > 100 ? 0.04 : 0.0005;
      const tradePrice = isBuy
        ? asset.price + (Math.random() * tick * 0.5)
        : asset.price - (Math.random() * tick * 0.5);
      const amount = Number((Math.random() * 2.5 + 0.05).toFixed(3));
      const nowStr = new Date().toTimeString().split(' ')[0];

      const newTrade: TradeTapeItem = {
        id: `trade-${Date.now()}`,
        price: Number(tradePrice.toFixed(decimals)),
        amount,
        time: nowStr,
        side: isBuy ? 'buy' : 'sell',
      };

      setTrades((prev) => [newTrade, ...prev.slice(0, 19)]);
    }, 1800);

    return () => clearInterval(interval);
  }, [asset.price, decimals]);

  const spread = useMemo(() => {
    if (!asks.length || !bids.length) return 0;
    return Math.max(0, asks[0].price - bids[0].price);
  }, [asks, bids]);

  const spreadPercent = useMemo(() => {
    if (!asset.price) return 0;
    return (spread / asset.price) * 100;
  }, [spread, asset.price]);

  return (
    <div
      className={`rounded-2xl border transition-colors flex flex-col h-full overflow-hidden shadow-xs ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-200 text-gray-900'
      }`}
    >
      {/* Header Tabs */}
      <div
        className={`flex items-center justify-between px-4 py-2.5 border-b ${
          isDark ? 'border-[#2a2e39] bg-[#171b26]' : 'border-gray-100 bg-gray-50/70'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTab('book')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              tab === 'book'
                ? isDark
                  ? 'bg-[#2962ff] text-white shadow-2xs'
                  : 'bg-blue-600 text-white shadow-2xs'
                : isDark
                ? 'text-[#787b86] hover:text-[#d1d4dc]'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Order Book (L2)</span>
          </button>

          <button
            onClick={() => setTab('tape')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              tab === 'tape'
                ? isDark
                  ? 'bg-[#2962ff] text-white shadow-2xs'
                  : 'bg-blue-600 text-white shadow-2xs'
                : isDark
                ? 'text-[#787b86] hover:text-[#d1d4dc]'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Time & Sales</span>
          </button>

          <button
            onClick={() => setTab('stats')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              tab === 'stats'
                ? isDark
                  ? 'bg-[#2962ff] text-white shadow-2xs'
                  : 'bg-blue-600 text-white shadow-2xs'
                : isDark
                ? 'text-[#787b86] hover:text-[#d1d4dc]'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Key Metrics</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className={isDark ? 'text-[#787b86]' : 'text-gray-400'}>Spread:</span>
          <span className="font-bold text-blue-500">
            {spread.toFixed(decimals)} ({spreadPercent.toFixed(3)}%)
          </span>
        </div>
      </div>

      {/* Content Panes */}
      <div className="p-3 flex-1 flex flex-col justify-between text-xs overflow-y-auto max-h-[380px]">
        {tab === 'book' && (
          <div className="space-y-2 flex-1 flex flex-col justify-between">
            {/* Table Header */}
            <div
              className={`grid grid-cols-3 text-[10px] font-bold uppercase tracking-wider pb-1 border-b ${
                isDark ? 'border-[#2a2e39] text-[#787b86]' : 'border-gray-100 text-gray-400'
              }`}
            >
              <div>Price ({asset.currency || 'USD'})</div>
              <div className="text-right">Size</div>
              <div className="text-right">Total Depth</div>
            </div>

            {/* Asks (Sells - Red) in reverse order */}
            <div className="space-y-0.5">
              {asks.slice(0, 5).reverse().map((ask, idx) => (
                <div
                  key={`ask-${idx}`}
                  className="grid grid-cols-3 text-[11px] font-mono py-0.5 relative group cursor-pointer"
                >
                  {/* Depth Bar Background */}
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-red-500/10 pointer-events-none rounded-xs transition-all"
                    style={{ width: `${ask.depthPercent}%` }}
                  />
                  <span className="font-bold text-red-500 z-10">{ask.price.toFixed(decimals)}</span>
                  <span className="text-right z-10 opacity-90">{ask.amount.toFixed(3)}</span>
                  <span
                    className={`text-right z-10 font-medium ${
                      isDark ? 'text-[#787b86]' : 'text-gray-400'
                    }`}
                  >
                    {ask.total.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>

            {/* Mid Price Spread Divider */}
            <div
              className={`my-1 py-1 px-2.5 rounded-lg flex items-center justify-between border font-mono ${
                isDark
                  ? 'bg-[#131722] border-[#2a2e39] text-white'
                  : 'bg-gray-50 border-gray-200 text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm">
                  {asset.price.toLocaleString(undefined, {
                    minimumFractionDigits: decimals,
                    maximumFractionDigits: decimals,
                  })}
                </span>
                <span
                  className={`text-[10px] font-bold flex items-center ${
                    asset.change >= 0 ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {asset.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {asset.changePercent.toFixed(2)}%
                </span>
              </div>
              <span className="text-[10px] text-gray-400">Exchange Mid</span>
            </div>

            {/* Bids (Buys - Green) */}
            <div className="space-y-0.5">
              {bids.slice(0, 5).map((bid, idx) => (
                <div
                  key={`bid-${idx}`}
                  className="grid grid-cols-3 text-[11px] font-mono py-0.5 relative group cursor-pointer"
                >
                  {/* Depth Bar Background */}
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none rounded-xs transition-all"
                    style={{ width: `${bid.depthPercent}%` }}
                  />
                  <span className="font-bold text-emerald-500 z-10">{bid.price.toFixed(decimals)}</span>
                  <span className="text-right z-10 opacity-90">{bid.amount.toFixed(3)}</span>
                  <span
                    className={`text-right z-10 font-medium ${
                      isDark ? 'text-[#787b86]' : 'text-gray-400'
                    }`}
                  >
                    {bid.total.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tape' && (
          <div className="space-y-1.5 flex-1">
            <div
              className={`grid grid-cols-3 text-[10px] font-bold uppercase tracking-wider pb-1 border-b ${
                isDark ? 'border-[#2a2e39] text-[#787b86]' : 'border-gray-100 text-gray-400'
              }`}
            >
              <div>Price ({asset.currency || 'USD'})</div>
              <div className="text-right">Quantity</div>
              <div className="text-right">Time</div>
            </div>

            <div className="space-y-1 max-h-[300px] overflow-y-auto">
              {trades.map((t) => {
                const isBuy = t.side === 'buy';
                return (
                  <div
                    key={t.id}
                    className={`grid grid-cols-3 text-[11px] font-mono py-1 px-1 rounded transition-colors ${
                      isBuy ? 'hover:bg-emerald-500/10' : 'hover:bg-red-500/10'
                    }`}
                  >
                    <span className={`font-bold ${isBuy ? 'text-emerald-500' : 'text-red-500'}`}>
                      {t.price.toFixed(decimals)}
                    </span>
                    <span className="text-right font-medium">{t.amount.toFixed(3)}</span>
                    <span className={`text-right text-[10px] ${isDark ? 'text-[#787b86]' : 'text-gray-400'}`}>
                      {t.time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'stats' && (
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'}`}>
              <div className="text-[10px] text-gray-400 uppercase font-semibold">24h Volume</div>
              <div className="font-mono font-bold text-sm mt-0.5">{asset.volume}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'}`}>
              <div className="text-[10px] text-gray-400 uppercase font-semibold">24h High / Low</div>
              <div className="font-mono font-bold text-xs mt-0.5">
                {asset.high24h.toFixed(decimals)} / {asset.low24h.toFixed(decimals)}
              </div>
            </div>
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'}`}>
              <div className="text-[10px] text-gray-400 uppercase font-semibold">Market Cap</div>
              <div className="font-mono font-bold text-sm mt-0.5">{asset.marketCap || 'N/A'}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'}`}>
              <div className="text-[10px] text-gray-400 uppercase font-semibold">Technical Gauge</div>
              <div className="font-mono font-bold text-xs mt-0.5 text-blue-500">
                {asset.technicalRating} ({asset.technicalScore}/100)
              </div>
            </div>
            {asset.peRatio && (
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'}`}>
                <div className="text-[10px] text-gray-400 uppercase font-semibold">P/E Ratio</div>
                <div className="font-mono font-bold text-sm mt-0.5">{asset.peRatio}</div>
              </div>
            )}
            {asset.dividendYield && (
              <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'}`}>
                <div className="text-[10px] text-gray-400 uppercase font-semibold">Dividend Yield</div>
                <div className="font-mono font-bold text-sm mt-0.5">{asset.dividendYield}%</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
