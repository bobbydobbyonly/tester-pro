import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Globe, 
  User, 
  ChevronDown, 
  Check, 
  Sparkles, 
  TrendingUp, 
  Bell, 
  Layers, 
  ShieldCheck, 
  HelpCircle,
  Sun,
  Moon,
  Activity,
  Briefcase
} from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenGetStarted: () => void;
  onSelectCategory?: (category: string) => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  lang: string;
  setLang: (lang: string) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

const LANGUAGES = [
  { code: 'EN', name: 'English (US)' },
  { code: 'ES', name: 'Español' },
  { code: 'DE', name: 'Deutsch' },
  { code: 'FR', name: 'Français' },
  { code: 'JP', name: '日本語' },
  { code: 'CN', name: '简体中文' },
];

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenGetStarted,
  activeNavTab,
  setActiveNavTab,
  lang,
  setLang,
  theme,
  setTheme,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const isDark = theme === 'dark';

  // Close menus when clicking outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
      } else if (e.key.toLowerCase() === 'd' && !['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        setTheme(theme === 'dark' ? 'light' : 'dark');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenSearch, theme, setTheme]);

  return (
    <header 
      className={`sticky top-0 backdrop-blur-md z-40 border-b transition-colors ${
        isDark 
          ? 'bg-[#131722]/95 border-[#2a2e39] text-[#d1d4dc]' 
          : 'bg-white/95 border-gray-100 text-gray-900'
      }`}
    >
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        {/* Left: Logo & Search Bar */}
        <div className="flex items-center space-x-6 lg:w-1/3">
          <button 
            id="tradingview-logo-btn"
            onClick={() => setActiveNavTab('Markets')}
            className="flex-shrink-0 flex items-center gap-2 group cursor-pointer focus:outline-none"
            aria-label="TradingView Home"
          >
            <svg
              fill="none"
              height="28"
              viewBox="0 0 36 28"
              width="36"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-transform group-hover:scale-105"
            >
              <path
                clipRule="evenodd"
                d="M14 22H9V11H0V6H14V22ZM24 22H19V11H29.6L36 17.56V22H24Z"
                fill={isDark ? '#2962ff' : '#131722'}
                fillRule="evenodd"
              />
            </svg>
            <span className="font-extrabold text-sm tracking-tight hidden xl:inline font-sans">
              TradingView <span className="text-[10px] text-blue-500 font-mono font-bold uppercase">PRO</span>
            </span>
          </button>

          {/* Search Bar matching screenshot */}
          <div className="relative w-full max-w-sm hidden lg:block">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <button
              id="header-search-input"
              onClick={onOpenSearch}
              className={`w-full text-left pl-10 pr-3 py-1.5 border rounded-full leading-5 transition duration-150 text-xs font-medium flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isDark
                  ? 'bg-[#1e222d] border-[#2a2e39] text-[#787b86] hover:text-white hover:bg-[#2a2e39]'
                  : 'bg-gray-100 border-transparent text-gray-500 hover:bg-gray-200/80'
              }`}
            >
              <span>Search markets, symbols, news (Ctrl+K)</span>
              <kbd className={`hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded border shadow-2xs ${
                isDark ? 'bg-[#131722] border-[#2a2e39] text-[#787b86]' : 'bg-white border-gray-200 text-gray-500'
              }`}>
                ⌘K
              </kbd>
            </button>
          </div>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center space-x-7">
          {[
            { name: 'Products', href: '#products' },
            { name: 'Community', href: '#community' },
            { name: 'Markets', href: '#markets' },
            { name: 'Brokers', href: '#brokers' },
            { name: 'More', href: '#more' },
          ].map((item) => {
            const isActive = activeNavTab === item.name;
            if (item.name === 'More') {
              return (
                <div key={item.name} className="relative">
                  <button
                    id="nav-more-btn"
                    onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                    className={`font-medium text-sm transition-colors flex items-center gap-1 cursor-pointer focus:outline-none ${
                      isActive 
                        ? 'text-blue-500 font-semibold' 
                        : isDark ? 'text-[#d1d4dc] hover:text-white' : 'text-gray-700 hover:text-black'
                    }`}
                  >
                    <span>More</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                  </button>

                  {moreMenuOpen && (
                    <div 
                      className={`absolute left-0 mt-3 w-56 rounded-xl shadow-xl border py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                        isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-100 text-gray-700'
                      }`}
                      onMouseLeave={() => setMoreMenuOpen(false)}
                    >
                      <div className="px-3 py-1.5 text-[11px] font-semibold opacity-50 uppercase tracking-wider">Features</div>
                      <a href="#heatmap" onClick={() => { setActiveNavTab('Markets'); setMoreMenuOpen(false); }} className={`px-4 py-2 text-sm flex items-center gap-2.5 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}>
                        <Layers className="w-4 h-4 text-blue-500" />
                        <span>Market Heatmaps</span>
                      </a>
                      <a href="#calendar" onClick={() => { setActiveNavTab('Markets'); setMoreMenuOpen(false); }} className={`px-4 py-2 text-sm flex items-center gap-2.5 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}>
                        <TrendingUp className="w-4 h-4 text-emerald-500" />
                        <span>Economic Calendar</span>
                      </a>
                      <a href="#screeners" onClick={() => { setActiveNavTab('Markets'); setMoreMenuOpen(false); }} className={`px-4 py-2 text-sm flex items-center gap-2.5 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}>
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        <span>Stock & Crypto Screener</span>
                      </a>
                      <div className={`border-t my-1 ${isDark ? 'border-[#2a2e39]' : 'border-gray-100'}`} />
                      <a href="#help" onClick={() => setMoreMenuOpen(false)} className={`px-4 py-2 text-sm flex items-center gap-2.5 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}>
                        <HelpCircle className="w-4 h-4 text-gray-400" />
                        <span>Help Center & FAQ</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.name}
                id={`nav-link-${item.name.toLowerCase()}`}
                onClick={() => {
                  setActiveNavTab(item.name);
                }}
                className={`font-medium text-sm transition-colors cursor-pointer focus:outline-none relative py-1 ${
                  isActive
                    ? 'text-blue-500 font-semibold'
                    : isDark ? 'text-[#d1d4dc] hover:text-white' : 'text-gray-700 hover:text-black'
                }`}
              >
                {item.name}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3 lg:w-1/3 justify-end">
          {/* Theme Toggle (Dark / Light) */}
          <button
            id="theme-toggle-btn"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className={`p-2 rounded-full transition cursor-pointer ${
              isDark 
                ? 'text-amber-400 hover:bg-[#1e222d]' 
                : 'text-gray-700 hover:bg-gray-100'
            }`}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode (Press D)`}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Mobile search trigger */}
          <button
            id="mobile-search-btn"
            onClick={onOpenSearch}
            className={`p-2 rounded-full lg:hidden cursor-pointer ${
              isDark ? 'text-[#d1d4dc] hover:bg-[#1e222d]' : 'text-gray-700 hover:bg-gray-100'
            }`}
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Language Selector */}
          <div className="relative hidden sm:block">
            <button
              id="language-selector-btn"
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className={`flex items-center text-xs font-medium px-2 py-1.5 rounded-lg transition cursor-pointer ${
                isDark ? 'text-[#d1d4dc] hover:bg-[#1e222d]' : 'text-gray-700 hover:bg-gray-50'
              }`}
              aria-label="Language selector"
            >
              <Globe className="w-3.5 h-3.5 mr-1 opacity-70" />
              <span>{lang}</span>
            </button>

            {langMenuOpen && (
              <div 
                className={`absolute right-0 mt-2 w-44 rounded-xl shadow-xl border py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                  isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-100 text-gray-700'
                }`}
                onMouseLeave={() => setLangMenuOpen(false)}
              >
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition ${
                      lang === l.code 
                        ? 'bg-blue-500/10 text-blue-500 font-semibold' 
                        : isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'
                    }`}
                  >
                    <span>{l.name}</span>
                    {lang === l.code && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Account / Profile */}
          <div className="relative">
            <button
              id="user-profile-btn"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={`p-1.5 rounded-full transition cursor-pointer ${
                isDark ? 'text-[#d1d4dc] hover:bg-[#1e222d]' : 'text-gray-700 hover:bg-gray-100'
              }`}
              aria-label="User profile"
            >
              <User className="w-4 h-4" />
            </button>

            {userMenuOpen && (
              <div 
                className={`absolute right-0 mt-2 w-56 rounded-xl shadow-xl border py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
                  isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-100 text-gray-900'
                }`}
                onMouseLeave={() => setUserMenuOpen(false)}
              >
                <div className={`px-4 py-2 border-b ${isDark ? 'border-[#2a2e39]' : 'border-gray-100'}`}>
                  <p className="text-xs font-medium opacity-60">Welcome trader</p>
                  <p className="text-sm font-bold truncate">pro.trader@tradingview.com</p>
                </div>
                <div className="py-1">
                  <button 
                    onClick={() => { onOpenGetStarted(); setUserMenuOpen(false); }}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}
                  >
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <span>Upgrade to Pro / Essential</span>
                  </button>
                  <button 
                    onClick={() => setUserMenuOpen(false)}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}
                  >
                    <Bell className="w-4 h-4 opacity-70" />
                    <span>Price Alerts (3 active)</span>
                  </button>
                  <button 
                    onClick={() => setUserMenuOpen(false)}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 ${isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-gray-50'}`}
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Paper Trading Account</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* "Get started" button with the exact gradient */}
          <button
            id="get-started-btn"
            onClick={onOpenGetStarted}
            className="inline-flex items-center justify-center px-3.5 sm:px-4 py-1.5 sm:py-2 border border-transparent rounded-full shadow-xs text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            Get started
          </button>
        </div>
      </div>
    </header>
  );
};
