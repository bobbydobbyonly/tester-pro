import React, { useState } from 'react';
import { MarketAsset, PaperPosition, ThemeMode } from '../types';
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  Check, 
  X, 
  ShieldCheck, 
  TrendingUp, 
  TrendingDown, 
  ChevronUp, 
  ChevronDown, 
  Clock, 
  Briefcase, 
  Percent 
} from 'lucide-react';

interface PaperTradingPanelProps {
  asset: MarketAsset;
  theme: ThemeMode;
  positions: PaperPosition[];
  onOpenPosition: (pos: Omit<PaperPosition, 'id' | 'pnl' | 'pnlPercent' | 'openTime'>) => void;
  onClosePosition: (id: string) => void;
  balance: number;
  onResetBalance?: () => void;
}

export const PaperTradingPanel: React.FC<PaperTradingPanelProps> = ({
  asset,
  theme,
  positions,
  onOpenPosition,
  onClosePosition,
  balance,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<'ticket' | 'positions' | 'history'>('ticket');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [quantity, setQuantity] = useState<number>(10);
  const [limitPrice, setLimitPrice] = useState<number>(asset.price);
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [notification, setNotification] = useState<string | null>(null);

  const isDark = theme === 'dark';
  const decimals = asset.decimals ?? 2;

  // Calculate position value & required margin
  const orderPrice = orderType === 'market' ? asset.price : (limitPrice || asset.price);
  const totalValue = quantity * orderPrice;

  // Calculate total equity & open PnL
  const totalUnrealizedPnL = positions.reduce((acc, p) => acc + p.pnl, 0);
  const totalEquity = balance + totalUnrealizedPnL;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;
    if (totalValue > balance) {
      setNotification('Insufficient paper balance to execute order');
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    onOpenPosition({
      assetId: asset.id,
      symbol: asset.symbol,
      name: asset.name,
      side,
      entryPrice: orderPrice,
      currentPrice: asset.price,
      quantity,
      takeProfit: takeProfit ? parseFloat(takeProfit) : undefined,
      stopLoss: stopLoss ? parseFloat(stopLoss) : undefined,
    });

    setNotification(`Successfully executed ${side.toUpperCase()} ${quantity} ${asset.symbol} @ ${orderPrice.toFixed(decimals)}`);
    setTimeout(() => setNotification(null), 3000);
    setActiveTab('positions');
  };

  return (
    <div
      className={`rounded-2xl border transition-all overflow-hidden shadow-sm mb-10 ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-200 text-gray-900'
      }`}
    >
      {/* Terminal Title Bar */}
      <div
        className={`flex items-center justify-between px-4 py-3 border-b cursor-pointer select-none ${
          isDark ? 'border-[#2a2e39] bg-[#171b26]' : 'border-gray-100 bg-gray-50/80'
        }`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm">Pro Paper Trading Simulator</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 font-mono">
                SIMULATION LIVE
              </span>
            </div>
            <p className={`text-[11px] ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
              Virtual capital execution with real-time slippage and position manager
            </p>
          </div>
        </div>

        {/* Equity Stats Header Pill */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-4 font-mono text-xs">
            <div>
              <span className={`text-[10px] uppercase block ${isDark ? 'text-[#787b86]' : 'text-gray-400'}`}>
                Virtual Balance
              </span>
              <span className="font-bold">
                ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className={`text-[10px] uppercase block ${isDark ? 'text-[#787b86]' : 'text-gray-400'}`}>
                Total Equity
              </span>
              <span className="font-bold">
                ${totalEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className={`text-[10px] uppercase block ${isDark ? 'text-[#787b86]' : 'text-gray-400'}`}>
                Open P&L
              </span>
              <span
                className={`font-bold flex items-center gap-0.5 ${
                  totalUnrealizedPnL >= 0 ? 'text-emerald-500' : 'text-red-500'
                }`}
              >
                {totalUnrealizedPnL >= 0 ? '+' : ''}
                ${totalUnrealizedPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <button className={`p-1 rounded-lg ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-200'}`}>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div>
          {/* Notification banner */}
          {notification && (
            <div className="bg-blue-600 text-white text-xs font-semibold py-2 px-4 flex items-center justify-between animate-in fade-in">
              <span>{notification}</span>
              <button onClick={() => setNotification(null)} className="p-0.5 hover:bg-blue-700 rounded">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Navigation Sub-tabs */}
          <div
            className={`flex items-center gap-2 px-4 py-2 border-b text-xs font-semibold ${
              isDark ? 'border-[#2a2e39] bg-[#1a1d26]' : 'border-gray-100 bg-gray-50/50'
            }`}
          >
            <button
              onClick={() => setActiveTab('ticket')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer ${
                activeTab === 'ticket'
                  ? isDark
                    ? 'bg-[#2962ff] text-white'
                    : 'bg-blue-600 text-white'
                  : isDark
                  ? 'text-[#787b86] hover:text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Order Ticket ({asset.symbol})
            </button>

            <button
              onClick={() => setActiveTab('positions')}
              className={`px-3 py-1 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'positions'
                  ? isDark
                    ? 'bg-[#2962ff] text-white'
                    : 'bg-blue-600 text-white'
                  : isDark
                  ? 'text-[#787b86] hover:text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>Open Positions</span>
              <span className="px-1.5 py-0.2 rounded-full bg-blue-500/20 text-xs font-mono font-bold">
                {positions.length}
              </span>
            </button>
          </div>

          <div className="p-4 sm:p-5">
            {activeTab === 'ticket' && (
              <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
                {/* Side Selection */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-1 opacity-70">
                    Order Action
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSide('buy')}
                      className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
                        side === 'buy'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isDark
                          ? 'bg-[#131722] text-[#787b86] border border-[#2a2e39]'
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                      <span>BUY / LONG</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSide('sell')}
                      className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer ${
                        side === 'sell'
                          ? 'bg-red-600 text-white shadow-xs'
                          : isDark
                          ? 'bg-[#131722] text-[#787b86] border border-[#2a2e39]'
                          : 'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}
                    >
                      <ArrowDownRight className="w-4 h-4" />
                      <span>SELL / SHORT</span>
                    </button>
                  </div>
                </div>

                {/* Order Type & Price */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider opacity-70">
                      Order Type
                    </label>
                    <div className="flex gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setOrderType('market')}
                        className={`cursor-pointer ${orderType === 'market' ? 'text-blue-500 font-bold underline' : 'opacity-60'}`}
                      >
                        Market
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType('limit')}
                        className={`cursor-pointer ${orderType === 'limit' ? 'text-blue-500 font-bold underline' : 'opacity-60'}`}
                      >
                        Limit
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      disabled={orderType === 'market'}
                      value={orderType === 'market' ? asset.price : limitPrice}
                      onChange={(e) => setLimitPrice(parseFloat(e.target.value))}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-mono font-bold border transition ${
                        orderType === 'market'
                          ? isDark ? 'bg-[#131722]/50 border-[#2a2e39] text-[#787b86]' : 'bg-gray-100 border-gray-200 text-gray-500'
                          : isDark ? 'bg-[#131722] border-blue-500 text-white' : 'bg-white border-blue-500 text-gray-900'
                      }`}
                    />
                    <span className="absolute right-3 top-2 text-[10px] opacity-60 font-mono">
                      {orderType === 'market' ? 'LIVE MKT' : asset.currency || 'USD'}
                    </span>
                  </div>
                </div>

                {/* Quantity & Value */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider opacity-70">
                      Quantity (Units)
                    </label>
                    <span className="text-[11px] font-mono text-blue-500">
                      Est. ~${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-mono font-bold border ${
                        isDark ? 'bg-[#131722] border-[#2a2e39] text-white' : 'bg-white border-gray-200 text-gray-900'
                      }`}
                    />
                    {[10, 50, 100].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuantity(preset)}
                        className={`px-2 py-2 text-[10px] font-mono rounded-lg border cursor-pointer ${
                          quantity === preset
                            ? 'border-blue-500 text-blue-500 font-bold'
                            : isDark ? 'border-[#2a2e39] text-[#787b86] hover:text-white' : 'border-gray-200 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Execute Button */}
                <div>
                  <button
                    type="submit"
                    className={`w-full py-2.5 rounded-xl font-extrabold text-xs text-white shadow-md transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      side === 'buy'
                        ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-98'
                        : 'bg-red-600 hover:bg-red-700 active:scale-98'
                    }`}
                  >
                    <span>EXECUTE {side.toUpperCase()}</span>
                    <span className="font-mono opacity-90">({asset.symbol})</span>
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'positions' && (
              <div>
                {positions.length === 0 ? (
                  <div className="py-8 text-center">
                    <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-semibold">No active open positions</p>
                    <p className={`text-xs mt-1 ${isDark ? 'text-[#787b86]' : 'text-gray-400'}`}>
                      Select an instrument and execute a simulated order to test your trading strategies.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className={`border-b text-[10px] font-bold uppercase tracking-wider ${isDark ? 'border-[#2a2e39] text-[#787b86]' : 'border-gray-100 text-gray-400'}`}>
                        <tr>
                          <th className="py-2.5 px-3">Symbol / Side</th>
                          <th className="py-2.5 px-3 text-right">Quantity</th>
                          <th className="py-2.5 px-3 text-right">Entry Price</th>
                          <th className="py-2.5 px-3 text-right">Mark Price</th>
                          <th className="py-2.5 px-3 text-right">Unrealized P&L</th>
                          <th className="py-2.5 px-3 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100/10">
                        {positions.map((pos) => {
                          const isProfit = pos.pnl >= 0;
                          return (
                            <tr key={pos.id} className={isDark ? 'hover:bg-[#131722]/50' : 'hover:bg-gray-50'}>
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                      pos.side === 'buy'
                                        ? 'bg-emerald-500/20 text-emerald-500'
                                        : 'bg-red-500/20 text-red-500'
                                    }`}
                                  >
                                    {pos.side}
                                  </span>
                                  <span className="font-bold text-sm font-sans">{pos.symbol}</span>
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-bold">{pos.quantity}</td>
                              <td className="py-3 px-3 text-right">${pos.entryPrice.toFixed(2)}</td>
                              <td className="py-3 px-3 text-right font-bold">${pos.currentPrice.toFixed(2)}</td>
                              <td className="py-3 px-3 text-right">
                                <div className={`font-bold ${isProfit ? 'text-emerald-500' : 'text-red-500'}`}>
                                  {isProfit ? '+' : ''}${pos.pnl.toFixed(2)} ({isProfit ? '+' : ''}{pos.pnlPercent.toFixed(2)}%)
                                </div>
                              </td>
                              <td className="py-3 px-3 text-center">
                                <button
                                  onClick={() => onClosePosition(pos.id)}
                                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-500/20 hover:bg-red-500 hover:text-white transition cursor-pointer"
                                >
                                  Close
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
