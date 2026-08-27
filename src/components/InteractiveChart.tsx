import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MarketAsset, Candle, ThemeMode, ChartDrawing } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart2, 
  Activity, 
  Maximize2, 
  Minimize2,
  Sliders, 
  Volume2, 
  Clock, 
  Eye, 
  Bell, 
  Share2, 
  ExternalLink,
  ShieldCheck,
  Zap,
  Layers,
  Camera,
  Trash2,
  Crosshair,
  Minus,
  Grid,
  ChevronDown,
  Sparkles
} from 'lucide-react';

interface InteractiveChartProps {
  asset: MarketAsset;
  theme: ThemeMode;
  onOpenAlertModal?: (asset: MarketAsset) => void;
}

type Timeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1D' | '1W' | '1M' | 'ALL';
type ChartType = 'candles' | 'area' | 'line' | 'heikin' | 'bars' | 'hollow';
type DrawingTool = 'cursor' | 'trendline' | 'horizontal' | 'fib' | 'position';

export const InteractiveChart: React.FC<InteractiveChartProps> = ({ 
  asset, 
  theme, 
  onOpenAlertModal 
}) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [chartType, setChartType] = useState<ChartType>('candles');
  const [activeDrawingTool, setActiveDrawingTool] = useState<DrawingTool>('cursor');
  
  // Indicator toggles
  const [showEMA20, setShowEMA20] = useState(true);
  const [showEMA50, setShowEMA50] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showMACD, setShowMACD] = useState(false);

  // Layout states
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [drawings, setDrawings] = useState<ChartDrawing[]>([]);
  const [activeDrawingPoints, setActiveDrawingPoints] = useState<{ price: number; index: number }[]>([]);
  
  // Crosshair & Hover state
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [crosshairPos, setCrosshairPos] = useState<{ x: number; y: number } | null>(null);
  const [copiedNotification, setCopiedNotification] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartWrapperRef = useRef<HTMLDivElement | null>(null);

  const isDark = theme === 'dark';
  const decimals = asset.decimals ?? 2;

  // Derive Candles based on timeframe
  const rawCandles = useMemo(() => {
    const base = asset.candles[timeframe] || asset.candles['1D'] || [];
    if (base.length > 0) return base;
    
    // Generate synthesized candles if specific timeframe is selected
    const generated: Candle[] = [];
    const count = 30;
    let lastClose = asset.price * 0.96;
    for (let i = 0; i < count; i++) {
      const delta = (Math.random() - 0.48) * 0.015 * lastClose;
      const open = lastClose;
      const close = Math.max(0.01, open + delta);
      const high = Math.max(open, close) + Math.random() * 0.008 * open;
      const low = Math.min(open, close) - Math.random() * 0.008 * open;
      const volume = Math.floor(Math.random() * 150000 + 20000);
      generated.push({
        time: `${i + 1}`,
        open,
        high,
        low,
        close,
        volume,
      });
      lastClose = close;
    }
    return generated;
  }, [asset, timeframe]);

  // Convert to Heikin Ashi if needed
  const displayCandles = useMemo(() => {
    if (chartType !== 'heikin') return rawCandles;
    const ha: Candle[] = [];
    for (let i = 0; i < rawCandles.length; i++) {
      const curr = rawCandles[i];
      const prevHA = ha[i - 1];
      const haClose = (curr.open + curr.high + curr.low + curr.close) / 4;
      const haOpen = prevHA ? (prevHA.open + prevHA.close) / 2 : (curr.open + curr.close) / 2;
      const haHigh = Math.max(curr.high, haOpen, haClose);
      const haLow = Math.min(curr.low, haOpen, haClose);
      ha.push({
        ...curr,
        open: haOpen,
        high: haHigh,
        low: haLow,
        close: haClose,
      });
    }
    return ha;
  }, [rawCandles, chartType]);

  // Technical calculations
  const ema20 = useMemo(() => {
    if (!displayCandles.length) return [];
    const k = 2 / (20 + 1);
    const ema: number[] = [];
    let prev = displayCandles[0].close;
    displayCandles.forEach((c, idx) => {
      if (idx === 0) {
        ema.push(prev);
      } else {
        const val = c.close * k + prev * (1 - k);
        ema.push(val);
        prev = val;
      }
    });
    return ema;
  }, [displayCandles]);

  const ema50 = useMemo(() => {
    if (!displayCandles.length) return [];
    const k = 2 / (50 + 1);
    const ema: number[] = [];
    let prev = displayCandles[0].close;
    displayCandles.forEach((c, idx) => {
      if (idx === 0) {
        ema.push(prev);
      } else {
        const val = c.close * k + prev * (1 - k);
        ema.push(val);
        prev = val;
      }
    });
    return ema;
  }, [displayCandles]);

  // Bollinger Bands
  const bollingerBands = useMemo(() => {
    const period = 20;
    const stdDevMultiplier = 2;
    const upper: (number | null)[] = [];
    const lower: (number | null)[] = [];
    const middle: (number | null)[] = [];

    for (let i = 0; i < displayCandles.length; i++) {
      if (i < period - 1) {
        upper.push(null);
        lower.push(null);
        middle.push(null);
      } else {
        let sum = 0;
        for (let j = 0; j < period; j++) {
          sum += displayCandles[i - j].close;
        }
        const mean = sum / period;
        let variance = 0;
        for (let j = 0; j < period; j++) {
          variance += Math.pow(displayCandles[i - j].close - mean, 2);
        }
        const stdDev = Math.sqrt(variance / period);
        middle.push(mean);
        upper.push(mean + stdDevMultiplier * stdDev);
        lower.push(mean - stdDevMultiplier * stdDev);
      }
    }
    return { upper, lower, middle };
  }, [displayCandles]);

  // RSI (14)
  const rsiData = useMemo(() => {
    const period = 14;
    const rsi: (number | null)[] = [];
    let gains = 0;
    let losses = 0;

    for (let i = 0; i < displayCandles.length; i++) {
      if (i === 0) {
        rsi.push(null);
        continue;
      }
      const change = displayCandles[i].close - displayCandles[i - 1].close;
      if (i <= period) {
        if (change >= 0) gains += change;
        else losses += Math.abs(change);
        if (i === period) {
          const avgGain = gains / period;
          const avgLoss = losses / period;
          const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
          rsi.push(100 - (100 / (1 + rs)));
        } else {
          rsi.push(null);
        }
      } else {
        const gain = change >= 0 ? change : 0;
        const loss = change < 0 ? Math.abs(change) : 0;
        gains = (gains * (period - 1) + gain) / period;
        losses = (losses * (period - 1) + loss) / period;
        const rs = losses === 0 ? 100 : gains / losses;
        rsi.push(100 - (100 / (1 + rs)));
      }
    }
    return rsi;
  }, [displayCandles]);

  // Canvas Main Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !displayCandles.length) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High DPI scaling
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Sub-pane heights
    const rsiHeight = showRSI ? 80 : 0;
    const topPadding = 20;
    const rightPadding = 65;
    const bottomPadding = 25 + rsiHeight;
    const leftPadding = 10;

    const mainChartW = width - leftPadding - rightPadding;
    const mainChartH = height - topPadding - bottomPadding;

    // Color Palette
    const bgCol = isDark ? '#131722' : '#ffffff';
    const gridCol = isDark ? 'rgba(42, 46, 57, 0.6)' : 'rgba(240, 243, 250, 0.9)';
    const textCol = isDark ? '#787b86' : '#94a3b8';
    const bullCol = '#089981';
    const bearCol = '#f23645';

    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, width, height);

    // Dynamic Price Range
    let minPrice = Math.min(...displayCandles.map((c) => c.low));
    let maxPrice = Math.max(...displayCandles.map((c) => c.high));

    if (showBollinger) {
      bollingerBands.upper.forEach((v) => { if (v && v > maxPrice) maxPrice = v; });
      bollingerBands.lower.forEach((v) => { if (v && v < minPrice) minPrice = v; });
    }

    const priceBuffer = (maxPrice - minPrice) * 0.08 || 1;
    minPrice -= priceBuffer;
    maxPrice += priceBuffer;
    const priceRange = maxPrice - minPrice;

    const getY = (price: number) => {
      return topPadding + mainChartH - ((price - minPrice) / priceRange) * mainChartH;
    };

    const getX = (index: number) => {
      if (displayCandles.length <= 1) return leftPadding;
      return leftPadding + (index / (displayCandles.length - 1)) * mainChartW;
    };

    // Draw Price Grid & Right Axis
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    const gridSteps = 6;
    for (let i = 0; i <= gridSteps; i++) {
      const price = minPrice + (priceRange / gridSteps) * i;
      const y = getY(price);
      
      ctx.beginPath();
      ctx.moveTo(leftPadding, y);
      ctx.lineTo(width - rightPadding, y);
      ctx.stroke();

      // Right price text
      ctx.fillStyle = textCol;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(price.toFixed(decimals), width - rightPadding + 6, y + 3);
    }

    // Draw Bollinger Bands Fill
    if (showBollinger) {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < displayCandles.length; i++) {
        const u = bollingerBands.upper[i];
        if (u !== null) {
          const x = getX(i);
          const y = getY(u);
          if (!started) { ctx.moveTo(x, y); started = true; }
          else { ctx.lineTo(x, y); }
        }
      }
      for (let i = displayCandles.length - 1; i >= 0; i--) {
        const l = bollingerBands.lower[i];
        if (l !== null) {
          ctx.lineTo(getX(i), getY(l));
        }
      }
      ctx.closePath();
      ctx.fillStyle = isDark ? 'rgba(41, 98, 255, 0.08)' : 'rgba(41, 98, 255, 0.05)';
      ctx.fill();

      // Upper & Lower line borders
      ctx.strokeStyle = 'rgba(41, 98, 255, 0.4)';
      ctx.stroke();
    }

    // Draw Volume Bars
    if (showVolume) {
      const maxVol = Math.max(...displayCandles.map((c) => c.volume)) || 1;
      const volH = mainChartH * 0.22;
      const barW = Math.max(2, (mainChartW / displayCandles.length) * 0.6);

      displayCandles.forEach((c, idx) => {
        const x = getX(idx);
        const h = (c.volume / maxVol) * volH;
        const y = topPadding + mainChartH - h;
        const isUp = c.close >= c.open;
        ctx.fillStyle = isUp 
          ? isDark ? 'rgba(8, 153, 129, 0.25)' : 'rgba(8, 153, 129, 0.3)'
          : isDark ? 'rgba(242, 54, 69, 0.25)' : 'rgba(242, 54, 69, 0.3)';
        ctx.fillRect(x - barW / 2, y, barW, h);
      });
    }

    // Draw Primary Chart Series
    if (chartType === 'candles' || chartType === 'heikin' || chartType === 'hollow') {
      const candleW = Math.max(3, (mainChartW / displayCandles.length) * 0.65);

      displayCandles.forEach((c, idx) => {
        const x = getX(idx);
        const openY = getY(c.open);
        const closeY = getY(c.close);
        const highY = getY(c.high);
        const lowY = getY(c.low);
        const isUp = c.close >= c.open;
        const color = isUp ? bullCol : bearCol;

        // Wick
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, highY);
        ctx.lineTo(x, lowY);
        ctx.stroke();

        // Body
        const top = Math.min(openY, closeY);
        const bodyH = Math.max(1.5, Math.abs(closeY - openY));

        if (chartType === 'hollow' && isUp) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x - candleW / 2, top, candleW, bodyH);
          ctx.fillStyle = bgCol;
          ctx.fillRect(x - candleW / 2 + 1, top + 1, candleW - 2, bodyH - 2);
        } else {
          ctx.fillStyle = color;
          ctx.fillRect(x - candleW / 2, top, candleW, bodyH);
        }
      });
    } else if (chartType === 'area') {
      // Area gradient
      const grad = ctx.createLinearGradient(0, topPadding, 0, topPadding + mainChartH);
      const isPos = asset.change >= 0;
      grad.addColorStop(0, isPos ? 'rgba(8, 153, 129, 0.35)' : 'rgba(242, 54, 69, 0.35)');
      grad.addColorStop(1, isPos ? 'rgba(8, 153, 129, 0.0)' : 'rgba(242, 54, 69, 0.0)');

      ctx.beginPath();
      displayCandles.forEach((c, idx) => {
        const x = getX(idx);
        const y = getY(c.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(getX(displayCandles.length - 1), topPadding + mainChartH);
      ctx.lineTo(getX(0), topPadding + mainChartH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Top line
      ctx.beginPath();
      ctx.strokeStyle = isPos ? bullCol : bearCol;
      ctx.lineWidth = 2;
      displayCandles.forEach((c, idx) => {
        const x = getX(idx);
        const y = getY(c.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    } else if (chartType === 'line') {
      ctx.beginPath();
      ctx.strokeStyle = '#2962ff';
      ctx.lineWidth = 2;
      displayCandles.forEach((c, idx) => {
        const x = getX(idx);
        const y = getY(c.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Draw EMA 20 Overlay (Yellow)
    if (showEMA20) {
      ctx.beginPath();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ema20.forEach((val, idx) => {
        const x = getX(idx);
        const y = getY(val);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Draw EMA 50 Overlay (Blue)
    if (showEMA50) {
      ctx.beginPath();
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5;
      ema50.forEach((val, idx) => {
        const x = getX(idx);
        const y = getY(val);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Draw Custom User Drawings (Trendlines, Horizontal Rays, Fib)
    drawings.forEach((d) => {
      if (d.type === 'horizontal' && d.points[0]) {
        const y = getY(d.points[0].price);
        ctx.strokeStyle = d.color || '#eab308';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(leftPadding, y);
        ctx.lineTo(width - rightPadding, y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Label on axis
        ctx.fillStyle = d.color || '#eab308';
        ctx.fillRect(width - rightPadding + 2, y - 8, 55, 16);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.fillText(d.points[0].price.toFixed(decimals), width - rightPadding + 5, y + 4);
      } else if (d.type === 'trendline' && d.points.length >= 2) {
        const x1 = getX(d.points[0].index);
        const y1 = getY(d.points[0].price);
        const x2 = getX(d.points[1].index);
        const y2 = getY(d.points[1].price);

        ctx.strokeStyle = d.color || '#3b82f6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      } else if (d.type === 'fib' && d.points.length >= 2) {
        const y1 = getY(d.points[0].price);
        const y2 = getY(d.points[1].price);
        const p1 = d.points[0].price;
        const p2 = d.points[1].price;
        const diff = p2 - p1;

        const fibLevels = [
          { r: 0, col: '#ef4444' },
          { r: 0.236, col: '#f97316' },
          { r: 0.382, col: '#eab308' },
          { r: 0.5, col: '#22c55e' },
          { r: 0.618, col: '#06b6d4' },
          { r: 0.786, col: '#3b82f6' },
          { r: 1, col: '#a855f7' },
        ];

        fibLevels.forEach((lvl) => {
          const pr = p1 + diff * lvl.r;
          const yLvl = getY(pr);
          ctx.strokeStyle = lvl.col;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(leftPadding, yLvl);
          ctx.lineTo(width - rightPadding, yLvl);
          ctx.stroke();

          ctx.fillStyle = lvl.col;
          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillText(`Fib ${(lvl.r * 100).toFixed(1)}% (${pr.toFixed(decimals)})`, leftPadding + 6, yLvl - 3);
        });
      }
    });

    // Draw RSI Sub-Pane
    if (showRSI) {
      const rsiTop = topPadding + mainChartH + 20;
      const rsiH = rsiHeight - 25;

      // RSI background & border
      ctx.fillStyle = isDark ? '#171b26' : '#f8f9fd';
      ctx.fillRect(leftPadding, rsiTop, mainChartW, rsiH);
      ctx.strokeStyle = gridCol;
      ctx.strokeRect(leftPadding, rsiTop, mainChartW, rsiH);

      // Overbought / Oversold 70 / 30 lines
      const y70 = rsiTop + rsiH - (70 / 100) * rsiH;
      const y30 = rsiTop + rsiH - (30 / 100) * rsiH;

      ctx.strokeStyle = 'rgba(234, 179, 8, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(leftPadding, y70);
      ctx.lineTo(leftPadding + mainChartW, y70);
      ctx.moveTo(leftPadding, y30);
      ctx.lineTo(leftPadding + mainChartW, y30);
      ctx.stroke();
      ctx.setLineDash([]);

      // RSI Label
      ctx.fillStyle = textCol;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('RSI (14)', leftPadding + 6, rsiTop + 14);
      ctx.fillText('70', width - rightPadding + 6, y70 + 3);
      ctx.fillText('30', width - rightPadding + 6, y30 + 3);

      // RSI curve
      ctx.beginPath();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.8;
      let rsiStarted = false;
      rsiData.forEach((val, idx) => {
        if (val !== null) {
          const x = getX(idx);
          const y = rsiTop + rsiH - (val / 100) * rsiH;
          if (!rsiStarted) { ctx.moveTo(x, y); rsiStarted = true; }
          else { ctx.lineTo(x, y); }
        }
      });
      ctx.stroke();
    }

    // Draw Crosshair if hovering
    if (crosshairPos && hoverIndex !== null && hoverIndex >= 0 && hoverIndex < displayCandles.length) {
      const hx = getX(hoverIndex);
      const hy = crosshairPos.y;

      ctx.strokeStyle = isDark ? 'rgba(209, 212, 220, 0.5)' : 'rgba(30, 41, 59, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);

      // Vertical crosshair
      ctx.beginPath();
      ctx.moveTo(hx, topPadding);
      ctx.lineTo(hx, height - 10);
      ctx.stroke();

      // Horizontal crosshair (if within main chart)
      if (hy >= topPadding && hy <= topPadding + mainChartH) {
        ctx.beginPath();
        ctx.moveTo(leftPadding, hy);
        ctx.lineTo(width - rightPadding, hy);
        ctx.stroke();

        // Right Axis Crosshair Price Tag
        const hoverPrice = maxPrice - ((hy - topPadding) / mainChartH) * priceRange;
        ctx.fillStyle = isDark ? '#2962ff' : '#1e40af';
        ctx.fillRect(width - rightPadding, hy - 9, rightPadding - 2, 18);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(hoverPrice.toFixed(decimals), width - rightPadding + 5, hy + 3);
      }
      ctx.setLineDash([]);
    }
  }, [
    displayCandles,
    chartType,
    showEMA20,
    showEMA50,
    showBollinger,
    showVolume,
    showRSI,
    drawings,
    crosshairPos,
    hoverIndex,
    isDark,
    decimals,
    asset.change,
    asset.decimals,
    bollingerBands,
    ema20,
    ema50,
    rsiData
  ]);

  // Mouse event handlers for crosshair & drawings
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !displayCandles.length) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const leftPadding = 10;
    const rightPadding = 65;
    const chartW = rect.width - leftPadding - rightPadding;

    const clampedX = Math.max(leftPadding, Math.min(rect.width - rightPadding, x));
    const idx = Math.round(((clampedX - leftPadding) / chartW) * (displayCandles.length - 1));
    
    setHoverIndex(idx);
    setCrosshairPos({ x, y });
  };

  const handleMouseLeave = () => {
    setHoverIndex(null);
    setCrosshairPos(null);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeDrawingTool === 'cursor' || hoverIndex === null) return;
    const candle = displayCandles[hoverIndex];
    if (!candle) return;

    if (activeDrawingTool === 'horizontal') {
      const newD: ChartDrawing = {
        id: `h-${Date.now()}`,
        type: 'horizontal',
        points: [{ price: candle.close, index: hoverIndex }],
        color: '#eab308',
      };
      setDrawings((prev) => [...prev, newD]);
      setActiveDrawingTool('cursor');
    } else if (activeDrawingTool === 'trendline' || activeDrawingTool === 'fib') {
      if (activeDrawingPoints.length === 0) {
        setActiveDrawingPoints([{ price: candle.close, index: hoverIndex }]);
      } else {
        const newD: ChartDrawing = {
          id: `line-${Date.now()}`,
          type: activeDrawingTool,
          points: [activeDrawingPoints[0], { price: candle.close, index: hoverIndex }],
          color: activeDrawingTool === 'fib' ? '#a855f7' : '#3b82f6',
        };
        setDrawings((prev) => [...prev, newD]);
        setActiveDrawingPoints([]);
        setActiveDrawingTool('cursor');
      }
    }
  };

  const currentHoverCandle = hoverIndex !== null ? displayCandles[hoverIndex] : displayCandles[displayCandles.length - 1];

  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.download = `${asset.symbol}-chart-${Date.now()}.png`;
    a.href = url;
    a.click();
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  return (
    <div 
      ref={chartWrapperRef}
      className={`rounded-2xl border transition-all flex flex-col mb-10 overflow-hidden shadow-sm ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none' : ''
      } ${
        isDark ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]' : 'bg-white border-gray-200 text-gray-900'
      }`}
    >
      {/* Top Pro Chart Control Bar */}
      <div 
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b select-none ${
          isDark ? 'border-[#2a2e39] bg-[#171b26]' : 'border-gray-100 bg-gray-50/70'
        }`}
      >
        {/* Left: Asset info, Price & Timeframe presets */}
        <div className="flex items-center flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base font-sans tracking-tight">{asset.symbol}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${isDark ? 'bg-[#2a2e39] text-[#787b86]' : 'bg-gray-200 text-gray-700'}`}>
              {asset.exchange}
            </span>
          </div>

          <div className="h-4 w-px bg-gray-300 dark:bg-[#2a2e39] hidden sm:block" />

          {/* Timeframe selector */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(['1m', '5m', '15m', '1h', '4h', '1D', '1W', '1M', 'ALL'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2 py-0.5 rounded text-xs font-mono font-bold transition cursor-pointer ${
                  timeframe === tf
                    ? isDark ? 'bg-[#2962ff] text-white shadow-2xs' : 'bg-blue-600 text-white shadow-2xs'
                    : isDark ? 'text-[#787b86] hover:text-white' : 'text-gray-600 hover:text-black'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-gray-300 dark:bg-[#2a2e39] hidden sm:block" />

          {/* Chart Type Selector */}
          <div className="flex items-center gap-1">
            {[
              { id: 'candles', label: 'Candles' },
              { id: 'heikin', label: 'Heikin Ashi' },
              { id: 'area', label: 'Area' },
              { id: 'line', label: 'Line' },
              { id: 'hollow', label: 'Hollow' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setChartType(t.id as ChartType)}
                className={`px-2 py-0.5 rounded text-xs font-medium transition cursor-pointer ${
                  chartType === t.id
                    ? isDark ? 'bg-[#2a2e39] text-white font-bold' : 'bg-gray-200 text-gray-900 font-bold'
                    : isDark ? 'text-[#787b86] hover:text-white' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Technical Overlays & Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Indicator toggles */}
          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => setShowEMA20(!showEMA20)}
              className={`px-2 py-1 rounded text-[11px] font-mono transition cursor-pointer border ${
                showEMA20
                  ? 'border-yellow-500 text-yellow-500 bg-yellow-500/10 font-bold'
                  : isDark ? 'border-[#2a2e39] text-[#787b86]' : 'border-gray-200 text-gray-400'
              }`}
            >
              EMA 20
            </button>

            <button
              onClick={() => setShowBollinger(!showBollinger)}
              className={`px-2 py-1 rounded text-[11px] font-mono transition cursor-pointer border ${
                showBollinger
                  ? 'border-blue-500 text-blue-500 bg-blue-500/10 font-bold'
                  : isDark ? 'border-[#2a2e39] text-[#787b86]' : 'border-gray-200 text-gray-400'
              }`}
            >
              BB (20,2)
            </button>

            <button
              onClick={() => setShowRSI(!showRSI)}
              className={`px-2 py-1 rounded text-[11px] font-mono transition cursor-pointer border ${
                showRSI
                  ? 'border-purple-500 text-purple-500 bg-purple-500/10 font-bold'
                  : isDark ? 'border-[#2a2e39] text-[#787b86]' : 'border-gray-200 text-gray-400'
              }`}
            >
              RSI (14)
            </button>
          </div>

          <div className="h-4 w-px bg-gray-300 dark:bg-[#2a2e39]" />

          {/* Alert Button */}
          {onOpenAlertModal && (
            <button
              onClick={() => onOpenAlertModal(asset)}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                isDark ? 'hover:bg-[#2a2e39] text-[#787b86]' : 'hover:bg-gray-100 text-gray-600'
              }`}
              title="Set Price Alert"
            >
              <Bell className="w-4 h-4" />
            </button>
          )}

          {/* Snapshot Button */}
          <button
            onClick={handleSnapshot}
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              isDark ? 'hover:bg-[#2a2e39] text-[#787b86]' : 'hover:bg-gray-100 text-gray-600'
            }`}
            title="Download PNG Chart Snapshot"
          >
            <Camera className="w-4 h-4" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              isDark ? 'hover:bg-[#2a2e39] text-[#787b86]' : 'hover:bg-gray-100 text-gray-600'
            }`}
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Snapshot Toast notification */}
      {copiedNotification && (
        <div className="bg-emerald-600 text-white text-xs font-semibold py-1 px-3 text-center animate-in fade-in">
          ✓ High-Resolution Chart Snapshot Saved to Downloads
        </div>
      )}

      {/* Real-time OHLCV Inspection Bar */}
      <div 
        className={`px-4 py-1.5 flex flex-wrap items-center gap-4 text-xs font-mono border-b select-none ${
          isDark ? 'bg-[#131722] border-[#2a2e39] text-[#787b86]' : 'bg-white border-gray-100 text-gray-500'
        }`}
      >
        {currentHoverCandle && (
          <>
            <div>
              <span className="text-gray-400 mr-1">O</span>
              <span className="font-bold text-gray-900 dark:text-white">{currentHoverCandle.open.toFixed(decimals)}</span>
            </div>
            <div>
              <span className="text-gray-400 mr-1">H</span>
              <span className="font-bold text-emerald-500">{currentHoverCandle.high.toFixed(decimals)}</span>
            </div>
            <div>
              <span className="text-gray-400 mr-1">L</span>
              <span className="font-bold text-red-500">{currentHoverCandle.low.toFixed(decimals)}</span>
            </div>
            <div>
              <span className="text-gray-400 mr-1">C</span>
              <span className="font-bold text-gray-900 dark:text-white">{currentHoverCandle.close.toFixed(decimals)}</span>
            </div>
            <div>
              <span className="text-gray-400 mr-1">Vol</span>
              <span className="font-bold text-blue-500">{currentHoverCandle.volume.toLocaleString()}</span>
            </div>
            {showRSI && hoverIndex !== null && rsiData[hoverIndex] && (
              <div>
                <span className="text-purple-400 mr-1">RSI</span>
                <span className="font-bold text-purple-500">{rsiData[hoverIndex]?.toFixed(1)}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Chart Canvas & Left Drawing Toolbar */}
      <div className="relative flex flex-1 min-h-[420px]">
        {/* Left Drawing Tools Sidebar */}
        <div 
          className={`w-11 border-r flex flex-col items-center py-2.5 space-y-2 select-none z-10 shrink-0 ${
            isDark ? 'bg-[#171b26] border-[#2a2e39]' : 'bg-gray-50 border-gray-100'
          }`}
        >
          <button
            onClick={() => setActiveDrawingTool('cursor')}
            className={`p-2 rounded-lg transition cursor-pointer ${
              activeDrawingTool === 'cursor'
                ? isDark ? 'bg-[#2962ff] text-white shadow-2xs' : 'bg-blue-600 text-white shadow-2xs'
                : isDark ? 'text-[#787b86] hover:bg-[#2a2e39]' : 'text-gray-500 hover:bg-gray-200'
            }`}
            title="Crosshair Cursor"
          >
            <Crosshair className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setActiveDrawingTool('trendline');
              setActiveDrawingPoints([]);
            }}
            className={`p-2 rounded-lg transition cursor-pointer ${
              activeDrawingTool === 'trendline'
                ? isDark ? 'bg-[#2962ff] text-white shadow-2xs' : 'bg-blue-600 text-white shadow-2xs'
                : isDark ? 'text-[#787b86] hover:bg-[#2a2e39]' : 'text-gray-500 hover:bg-gray-200'
            }`}
            title="Trendline (Click 2 points)"
          >
            <TrendingUp className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveDrawingTool('horizontal')}
            className={`p-2 rounded-lg transition cursor-pointer ${
              activeDrawingTool === 'horizontal'
                ? isDark ? 'bg-[#2962ff] text-white shadow-2xs' : 'bg-blue-600 text-white shadow-2xs'
                : isDark ? 'text-[#787b86] hover:bg-[#2a2e39]' : 'text-gray-500 hover:bg-gray-200'
            }`}
            title="Horizontal Support/Resistance Ray"
          >
            <Minus className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setActiveDrawingTool('fib');
              setActiveDrawingPoints([]);
            }}
            className={`p-2 rounded-lg transition cursor-pointer ${
              activeDrawingTool === 'fib'
                ? isDark ? 'bg-[#2962ff] text-white shadow-2xs' : 'bg-blue-600 text-white shadow-2xs'
                : isDark ? 'text-[#787b86] hover:bg-[#2a2e39]' : 'text-gray-500 hover:bg-gray-200'
            }`}
            title="Fibonacci Retracement"
          >
            <Layers className="w-4 h-4" />
          </button>

          {drawings.length > 0 && (
            <button
              onClick={() => setDrawings([])}
              className={`p-2 rounded-lg transition cursor-pointer text-red-500 hover:bg-red-500/20`}
              title="Clear all drawings"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Canvas Element */}
        <div className="relative flex-1 h-full min-h-[420px] cursor-crosshair">
          <canvas
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleCanvasClick}
            className="w-full h-full block"
          />

          {/* Active drawing hint banner */}
          {activeDrawingTool !== 'cursor' && (
            <div className="absolute top-3 left-4 bg-blue-600 text-white px-3 py-1 rounded-md text-[11px] font-mono font-semibold shadow-md pointer-events-none animate-pulse">
              Click chart to place {activeDrawingTool.toUpperCase()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
