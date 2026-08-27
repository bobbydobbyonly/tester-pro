import React, { useState } from 'react';
import { ThemeMode } from '../types';
import { X, Sparkles, CheckCircle2, TrendingUp, ShieldCheck, Zap, ArrowRight, Star } from 'lucide-react';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeMode;
}

export const GetStartedModal: React.FC<GetStartedModalProps> = ({ isOpen, onClose, theme }) => {
  const [step, setStep] = useState<'plan' | 'success'>('plan');
  const [selectedTier, setSelectedTier] = useState<'free' | 'essential' | 'plus'>('essential');
  const isDark = theme === 'dark';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className={`w-full max-w-2xl rounded-3xl shadow-2xl border p-6 sm:p-8 overflow-hidden relative max-h-[90vh] overflow-y-auto ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-100 text-gray-900'
      }`}>
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-full transition ${
            isDark ? 'text-[#787b86] hover:text-white hover:bg-[#2a2e39]' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'plan' ? (
          <div>
            <div className="text-center max-w-md mx-auto mb-8">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-3 ${
                isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-50 text-blue-700'
              }`}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Start Trading & Researching</span>
              </div>
              <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Supercharge your market edge
              </h2>
              <p className={`text-xs sm:text-sm mt-2 ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
                Get real-time global exchange feeds, advanced charting indicators, and simulated paper trading.
              </p>
            </div>

            {/* Tier Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {/* Free Paper Account */}
              <div
                onClick={() => setSelectedTier('free')}
                className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                  selectedTier === 'free'
                    ? isDark ? 'border-blue-500 bg-blue-500/10 shadow-md' : 'border-blue-600 bg-blue-50/20 shadow-md'
                    : isDark ? 'border-[#2a2e39] hover:border-[#363a45]' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div>
                  <div className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Paper Trader</div>
                  <div className={`text-2xl font-extrabold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>$0</div>
                  <div className="text-[11px] opacity-50">Forever free</div>
                  <ul className={`mt-4 space-y-2 text-xs ${isDark ? 'text-[#d1d4dc]' : 'text-gray-600'}`}>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>$100,000 virtual balance</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Real-time market feeds</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Essential Tier */}
              <div
                onClick={() => setSelectedTier('essential')}
                className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between relative ${
                  selectedTier === 'essential'
                    ? isDark ? 'border-blue-500 bg-blue-500/15 shadow-md' : 'border-blue-600 bg-blue-50/30 shadow-md'
                    : isDark ? 'border-[#2a2e39] hover:border-[#363a45]' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="absolute -top-2.5 right-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                  MOST POPULAR
                </span>
                <div>
                  <div className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Essential</div>
                  <div className={`text-2xl font-extrabold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    $14.95<span className="text-xs font-normal opacity-50">/mo</span>
                  </div>
                  <div className="text-[11px] opacity-50">30-day free trial</div>
                  <ul className={`mt-4 space-y-2 text-xs ${isDark ? 'text-[#d1d4dc]' : 'text-gray-600'}`}>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>5 indicators per chart</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>20 server price alerts</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Zero advertisement</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Plus Tier */}
              <div
                onClick={() => setSelectedTier('plus')}
                className={`p-4 rounded-2xl border-2 transition cursor-pointer flex flex-col justify-between ${
                  selectedTier === 'plus'
                    ? isDark ? 'border-blue-500 bg-blue-500/10 shadow-md' : 'border-blue-600 bg-blue-50/20 shadow-md'
                    : isDark ? 'border-[#2a2e39] hover:border-[#363a45]' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div>
                  <div className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Plus / Pro</div>
                  <div className={`text-2xl font-extrabold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    $29.95<span className="text-xs font-normal opacity-50">/mo</span>
                  </div>
                  <div className="text-[11px] opacity-50">For active day traders</div>
                  <ul className={`mt-4 space-y-2 text-xs ${isDark ? 'text-[#d1d4dc]' : 'text-gray-600'}`}>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>10 indicators per chart</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>100 price alerts</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Custom volume profiles</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className={`px-5 py-2.5 rounded-full border text-xs font-bold transition cursor-pointer ${
                  isDark ? 'border-[#2a2e39] text-[#787b86] hover:bg-[#2a2e39]' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Maybe later
              </button>
              <button
                type="button"
                onClick={() => setStep('success')}
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-xs font-bold transition cursor-pointer shadow-md flex items-center gap-2"
              >
                <span>Continue with {selectedTier === 'free' ? 'Paper Account' : 'Free 30-Day Trial'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Welcome to TradingView Pro!</h3>
            <p className={`text-sm max-w-sm mx-auto mt-2 ${isDark ? 'text-[#787b86]' : 'text-gray-500'}`}>
              Your paper trading simulation account has been credited with $100,000 USD and real-time feeds are active.
            </p>
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              Start Exploring Markets
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
