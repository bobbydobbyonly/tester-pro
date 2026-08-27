import React, { useState } from 'react';
import { MarketAsset, ThemeMode } from '../types';
import { Bell, X, Check, ArrowUpRight, ArrowDownRight, ShieldCheck } from 'lucide-react';

interface PriceAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: MarketAsset | null;
  onSaveAlert: (assetId: string, targetPrice: number, direction: 'above' | 'below') => void;
  theme: ThemeMode;
}

export const PriceAlertModal: React.FC<PriceAlertModalProps> = ({
  isOpen,
  onClose,
  asset,
  onSaveAlert,
  theme,
}) => {
  if (!isOpen || !asset) return null;

  const isDark = theme === 'dark';
  const [targetPrice, setTargetPrice] = useState<string>((asset.price * 1.05).toFixed(asset.decimals || 2));
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(targetPrice);
    if (!isNaN(priceNum) && priceNum > 0) {
      onSaveAlert(asset.id, priceNum, direction);
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className={`w-full max-w-md rounded-2xl shadow-2xl border p-6 overflow-hidden relative ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-100 text-gray-900'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-full transition ${
            isDark ? 'text-[#787b86] hover:text-white hover:bg-[#2a2e39]' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2.5 rounded-xl ${isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Create Price Alert</h3>
            <p className={`text-xs ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>{asset.name} ({asset.symbol})</p>
          </div>
        </div>

        {saved ? (
          <div className="py-8 text-center animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6" />
            </div>
            <h4 className={`text-base font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Alert Configured!</h4>
            <p className={`text-xs mt-1 ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
              You will be notified when {asset.symbol} reaches {targetPrice} {asset.currency || 'USD'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className={`p-3 rounded-xl flex items-center justify-between text-xs ${
              isDark ? 'bg-[#131722]' : 'bg-gray-50'
            }`}>
              <span className={isDark ? 'text-[#787b86]' : 'text-gray-500'}>Current Market Price</span>
              <span className={`font-mono font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {asset.price.toLocaleString(undefined, {
                  minimumFractionDigits: asset.decimals || 2,
                  maximumFractionDigits: asset.decimals || 2,
                })} {asset.currency || 'USD'}
              </span>
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#d1d4dc]' : 'text-gray-700'}`}>
                Condition
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDirection('above')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                    direction === 'above'
                      ? isDark ? 'bg-[#2962ff] border-blue-500 text-white font-bold' : 'bg-blue-50 border-blue-500 text-blue-700'
                      : isDark ? 'border-[#2a2e39] text-[#787b86] hover:text-white' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                  <span>Crosses Above</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('below')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                    direction === 'below'
                      ? isDark ? 'bg-[#2962ff] border-blue-500 text-white font-bold' : 'bg-blue-50 border-blue-500 text-blue-700'
                      : isDark ? 'border-[#2a2e39] text-[#787b86] hover:text-white' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <ArrowDownRight className="w-4 h-4 text-red-500" />
                  <span>Crosses Below</span>
                </button>
              </div>
            </div>

            <div>
              <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-[#d1d4dc]' : 'text-gray-700'}`}>
                Target Price ({asset.currency || 'USD'})
              </label>
              <input
                type="number"
                step="any"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className={`w-full px-3.5 py-2 text-sm font-mono font-bold border rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                  isDark ? 'bg-[#131722] border-[#2a2e39] text-white' : 'bg-white border-gray-200 text-gray-900'
                }`}
                required
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className={`w-1/2 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  isDark ? 'border-[#2a2e39] text-[#787b86] hover:bg-[#2a2e39]' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition cursor-pointer shadow-xs"
              >
                Save Alert
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
