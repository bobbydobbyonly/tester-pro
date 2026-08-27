import React, { useState, useEffect } from 'react';
import { MarketAsset, MarketCategory, MarketRegion, PaperPosition, ThemeMode } from './types';
import { 
  INITIAL_ASSETS, 
  ECONOMIC_CALENDAR, 
  SECTOR_PERFORMANCE, 
  LATEST_NEWS,
  COMMUNITY_IDEAS
} from './data/marketData';
import { Header } from './components/Header';
import { TickerTape } from './components/TickerTape';
import { HeroSection } from './components/HeroSection';
import { IndicesSection } from './components/IndicesSection';
import { InteractiveChart } from './components/InteractiveChart';
import { OrderBookTape } from './components/OrderBookTape';
import { PaperTradingPanel } from './components/PaperTradingPanel';
import { MarketTable } from './components/MarketTable';
import { SectorHeatmap } from './components/SectorHeatmap';
import { EconomicCalendar } from './components/EconomicCalendar';
import { NewsSection } from './components/NewsSection';
import { CommunityIdeas } from './components/CommunityIdeas';
import { SearchModal } from './components/SearchModal';
import { PriceAlertModal } from './components/PriceAlertModal';
import { GetStartedModal } from './components/GetStartedModal';
import { 
  Activity, 
  Bell, 
  Layers, 
  ShieldCheck, 
  TrendingUp, 
  BarChart2, 
  Sparkles,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [assets, setAssets] = useState<MarketAsset[]>(INITIAL_ASSETS);
  const [activeCategory, setActiveCategory] = useState<MarketCategory>('us-stocks');
  const [selectedRegion, setSelectedRegion] = useState<MarketRegion>('All');
  const [selectedAsset, setSelectedAsset] = useState<MarketAsset>(INITIAL_ASSETS[0]);
  const [activeNavTab, setActiveNavTab] = useState<string>('Markets');
  const [lang, setLang] = useState<string>('EN');
  
  // Paper Trading state
  const [paperBalance, setPaperBalance] = useState<number>(100000);
  const [positions, setPositions] = useState<PaperPosition[]>([
    {
      id: 'pos-1',
      assetId: 'nvda',
      symbol: 'NVDA',
      name: 'NVIDIA Corporation',
      side: 'buy',
      entryPrice: 124.50,
      currentPrice: 128.45,
      quantity: 50,
      pnl: 197.50,
      pnlPercent: 3.17,
      openTime: '10:32 AM',
    },
    {
      id: 'pos-2',
      assetId: 'btc',
      symbol: 'BTC/USD',
      name: 'Bitcoin',
      side: 'buy',
      entryPrice: 66500.00,
      currentPrice: 67840.00,
      quantity: 0.5,
      pnl: 670.00,
      pnlPercent: 2.01,
      openTime: '08:15 AM',
    },
  ]);

  // Modals state
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isGetStartedOpen, setIsGetStartedOpen] = useState(false);
  const [alertModalAsset, setAlertModalAsset] = useState<MarketAsset | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>(['sp500', 'nasdaq100', 'nvda', 'btc', 'tsla']);
  const [alertNotification, setAlertNotification] = useState<string | null>(null);

  const isDark = theme === 'dark';

  // Filter indices
  const indices = assets.filter(
    (a) => a.subCategory === 'Indices' || a.id === 'sp500' || a.id === 'nasdaq100' || a.id === 'dow30'
  );

  // Filter assets by category and region
  const categoryAssets = assets.filter((a) => {
    if (a.category !== activeCategory) return false;
    if (selectedRegion === 'All' || selectedRegion === 'Global') return true;
    if (selectedRegion === 'Americas' && (a.exchange === 'NASDAQ' || a.exchange === 'NYSE' || a.exchange === 'S&P DOW JONES')) return true;
    if (selectedRegion === 'Europe' && (a.exchange === 'LSE' || a.exchange === 'XETRA' || a.exchange === 'EURONEXT')) return true;
    if (selectedRegion === 'Asia-Pacific' && (a.exchange === 'TSE' || a.exchange === 'HKEX')) return true;
    return true;
  });

  const categoryTitles: Record<MarketCategory, string> = {
    'us-stocks': 'US Market Leaders & High-Beta Movers',
    'world-stocks': 'World Stock Indices & Global Equities',
    'crypto': 'Cryptocurrency Spot & Perpetual Markets',
    'futures': 'Commodities, Energy & Index Futures',
    'forex': 'Foreign Exchange Spot Currency Pairs',
    'gov-bonds': 'Sovereign Government Bond Yields',
    'corp-bonds': 'Corporate Bond Indices & Credit Spreads',
    'etfs': 'Top Benchmark Exchange Traded Funds',
    'economy': 'Macroeconomic & Monetary Indicators',
  };

  // Toggle watchlist
  const handleToggleWatchlist = (assetId: string) => {
    setWatchlist((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    );
  };

  // Real-time market tick engine
  useEffect(() => {
    const interval = setInterval(() => {
      setAssets((prevAssets) =>
        prevAssets.map((asset) => {
          if (Math.random() > 0.45) return asset;
          
          const delta = (Math.random() - 0.49) * 0.0018 * asset.price;
          const newPrice = Math.max(0.01, asset.price + delta);
          const newChange = asset.change + delta;
          const newChangePercent = (newChange / (newPrice - newChange || 1)) * 100;
          
          return {
            ...asset,
            price: Number(newPrice.toFixed(asset.decimals || 2)),
            change: Number(newChange.toFixed(asset.decimals || 2)),
            changePercent: Number(newChangePercent.toFixed(2)),
          };
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Sync selected asset reference
  useEffect(() => {
    const updated = assets.find((a) => a.id === selectedAsset.id);
    if (updated) {
      setSelectedAsset(updated);
    }
  }, [assets, selectedAsset.id]);

  // Update open positions P&L with every price tick
  useEffect(() => {
    setPositions((prevPositions) =>
      prevPositions.map((pos) => {
        const liveAsset = assets.find((a) => a.symbol === pos.symbol || a.id === pos.assetId);
        const currentPrice = liveAsset ? liveAsset.price : pos.currentPrice;
        const diff = pos.side === 'buy' ? currentPrice - pos.entryPrice : pos.entryPrice - currentPrice;
        const pnl = diff * pos.quantity;
        const pnlPercent = ((diff / pos.entryPrice) * 100);

        return {
          ...pos,
          currentPrice,
          pnl,
          pnlPercent,
        };
      })
    );
  }, [assets]);

  // Open position handler
  const handleOpenPosition = (
    newPos: Omit<PaperPosition, 'id' | 'pnl' | 'pnlPercent' | 'openTime'>
  ) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const posCost = newPos.quantity * newPos.entryPrice;
    
    setPaperBalance((prev) => Math.max(0, prev - posCost));
    setPositions((prev) => [
      {
        ...newPos,
        id: `pos-${Date.now()}`,
        pnl: 0,
        pnlPercent: 0,
        openTime: timeString,
      },
      ...prev,
    ]);
  };

  // Close position handler
  const handleClosePosition = (id: string) => {
    const target = positions.find((p) => p.id === id);
    if (target) {
      const returnCapital = target.quantity * target.currentPrice;
      setPaperBalance((prev) => prev + returnCapital);
      setPositions((prev) => prev.filter((p) => p.id !== id));
      setAlertNotification(`Closed ${target.symbol} position with ${target.pnl >= 0 ? '+' : ''}$${target.pnl.toFixed(2)} P&L`);
      setTimeout(() => setAlertNotification(null), 3500);
    }
  };

  const handleSaveAlert = (assetId: string, targetPrice: number, direction: 'above' | 'below') => {
    const targetAsset = assets.find((a) => a.id === assetId);
    if (targetAsset) {
      setAlertNotification(`Alert Active: ${targetAsset.symbol} ${direction} ${targetPrice}`);
      setTimeout(() => setAlertNotification(null), 4000);
    }
  };

  const handleSelectSymbol = (symbol: string) => {
    const found = assets.find(
      (a) => a.symbol.toLowerCase() === symbol.toLowerCase() || a.id.toLowerCase() === symbol.toLowerCase()
    );
    if (found) {
      setSelectedAsset(found);
      setActiveCategory(found.category);
      const el = document.getElementById('chart-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className={`min-h-screen transition-colors flex flex-col font-sans selection:bg-blue-500 selection:text-white ${
      isDark ? 'bg-[#131722] text-[#d1d4dc]' : 'bg-[#f8f9fd] text-gray-900'
    }`}>
      {/* Alert toast notification */}
      {alertNotification && (
        <div className="fixed top-20 right-6 z-50 bg-[#2962ff] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-in slide-in-from-top-3">
          <Bell className="w-4 h-4 text-amber-300" />
          <span>{alertNotification}</span>
        </div>
      )}

      {/* Real-time Ticker Tape Marquee */}
      <TickerTape 
        assets={assets} 
        theme={theme} 
        onSelectAsset={(a) => {
          setSelectedAsset(a);
          const el = document.getElementById('chart-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }} 
      />

      {/* Header */}
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenGetStarted={() => setIsGetStartedOpen(true)}
        activeNavTab={activeNavTab}
        setActiveNavTab={setActiveNavTab}
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Main Trading Terminal Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 w-full">
        {/* Navigation Content Switcher */}
        {activeNavTab === 'Community' ? (
          <div>
            <CommunityIdeas 
              ideas={COMMUNITY_IDEAS} 
              theme={theme} 
              onSelectSymbol={handleSelectSymbol} 
            />
          </div>
        ) : (
          <>
            {/* Hero Section */}
            <HeroSection
              activeCategory={activeCategory}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                const firstOfCat = assets.find((a) => a.category === cat);
                if (firstOfCat) setSelectedAsset(firstOfCat);
              }}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              theme={theme}
            />

            {/* Indices Section */}
            <IndicesSection
              indices={indices.slice(0, 3)}
              onSelectAsset={(asset) => setSelectedAsset(asset)}
              selectedAssetId={selectedAsset.id}
              theme={theme}
            />

            {/* Pro Workspace: Chart + Level 2 Order Book & Tape */}
            <div id="chart-section" className="scroll-mt-20 mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-blue-500/10 text-blue-500">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                  <h3 className={`text-lg font-bold flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <span>Pro Terminal: {selectedAsset.name} ({selectedAsset.symbol})</span>
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="hidden sm:inline px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-bold">
                    ORDER ROUTING ACTIVE
                  </span>
                </div>
              </div>

              {/* Grid: Interactive Canvas Chart (Left 2.3 cols) + L2 Order Book & Tape (Right 1 col) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-7 gap-5">
                <div className="lg:col-span-2 xl:col-span-5">
                  <InteractiveChart
                    asset={selectedAsset}
                    theme={theme}
                    onOpenAlertModal={(asset) => setAlertModalAsset(asset)}
                  />
                </div>

                <div className="lg:col-span-1 xl:col-span-2">
                  <OrderBookTape
                    asset={selectedAsset}
                    theme={theme}
                    onQuickOrder={(price, type) => {
                      handleOpenPosition({
                        assetId: selectedAsset.id,
                        symbol: selectedAsset.symbol,
                        name: selectedAsset.name,
                        side: type,
                        entryPrice: price,
                        currentPrice: selectedAsset.price,
                        quantity: 10,
                      });
                      setAlertNotification(`Quick ${type.toUpperCase()} 10 ${selectedAsset.symbol} @ $${price.toFixed(2)}`);
                      setTimeout(() => setAlertNotification(null), 3000);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Pro Paper Trading Simulator Terminal */}
            <PaperTradingPanel
              asset={selectedAsset}
              theme={theme}
              positions={positions}
              onOpenPosition={handleOpenPosition}
              onClosePosition={handleClosePosition}
              balance={paperBalance}
            />

            {/* S&P 500 Market Cap Heatmap */}
            {(activeCategory === 'us-stocks' || activeCategory === 'etfs') && (
              <SectorHeatmap 
                sectors={SECTOR_PERFORMANCE} 
                theme={theme} 
                onSelectStock={handleSelectSymbol} 
              />
            )}

            {/* Category Table */}
            <MarketTable
              assets={categoryAssets.length > 0 ? categoryAssets : assets.filter((a) => a.category === activeCategory)}
              onSelectAsset={(asset) => {
                setSelectedAsset(asset);
                const el = document.getElementById('chart-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              selectedAssetId={selectedAsset.id}
              categoryTitle={categoryTitles[activeCategory] || 'Market Quotes'}
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
              theme={theme}
            />

            {/* Community Trade Ideas & Scripting */}
            <CommunityIdeas
              ideas={COMMUNITY_IDEAS}
              theme={theme}
              onSelectSymbol={handleSelectSymbol}
            />

            {/* Economic Calendar */}
            <EconomicCalendar events={ECONOMIC_CALENDAR} theme={theme} />

            {/* News & Macro Stories Section */}
            <NewsSection 
              news={LATEST_NEWS} 
              theme={theme} 
              onSelectSymbol={handleSelectSymbol} 
            />
          </>
        )}
      </main>

      {/* Pro Terminal Footer */}
      <footer className={`border-t py-10 mt-12 text-xs transition-colors ${
        isDark 
          ? 'bg-[#0f1118] border-[#2a2e39] text-[#787b86]' 
          : 'bg-white border-gray-100 text-gray-500'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-8 ${
            isDark ? 'border-[#2a2e39]' : 'border-gray-200/60'
          }`}>
            <div className="flex items-center gap-3">
              <svg
                fill="none"
                height="24"
                viewBox="0 0 36 28"
                width="30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  clipRule="evenodd"
                  d="M14 22H9V11H0V6H14V22ZM24 22H19V11H29.6L36 17.56V22H24Z"
                  fill={isDark ? '#2962ff' : '#131722'}
                  fillRule="evenodd"
                />
              </svg>
              <span className={`font-extrabold text-sm tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                TradingView <span className="text-[10px] text-blue-500 font-mono font-bold uppercase">PRO TERMINAL</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-6 font-medium">
              <a href="#markets" onClick={() => setActiveNavTab('Markets')} className="hover:text-blue-500 transition">Markets</a>
              <a href="#community" onClick={() => setActiveNavTab('Community')} className="hover:text-blue-500 transition">Trade Ideas</a>
              <a href="#heatmap" className="hover:text-blue-500 transition">S&P 500 Heatmap</a>
              <a href="#calendar" className="hover:text-blue-500 transition">Macro Calendar</a>
              <a href="#terms" className="hover:text-blue-500 transition">Terms & Risk Disclosure</a>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] opacity-60">
            <p>© 2026 TradingView Pro Terminal. Simulated execution environment for traders and analysts.</p>
            <p>Built with Google AI Studio & Antigravity</p>
          </div>
        </div>
      </footer>

      {/* Global Search Modal (Ctrl+K / ⌘K) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        assets={assets}
        onSelectAsset={(asset) => {
          setSelectedAsset(asset);
          setActiveCategory(asset.category);
          const el = document.getElementById('chart-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        theme={theme}
      />

      {/* Price Alert Modal */}
      <PriceAlertModal
        isOpen={alertModalAsset !== null}
        onClose={() => setAlertModalAsset(null)}
        asset={alertModalAsset}
        onSaveAlert={handleSaveAlert}
        theme={theme}
      />

      {/* Get Started / Pro Upgrade Modal */}
      <GetStartedModal
        isOpen={isGetStartedOpen}
        onClose={() => setIsGetStartedOpen(false)}
        theme={theme}
      />
    </div>
  );
}
