import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reusable interaction layer for the app's hand-rolled SVG line/area charts.
 *
 * Wraps a chart's SVG (rendered via `children`) and, given the exact array of
 * plotted points (in the same viewBox coordinate space used to draw the
 * chart), tracks the nearest point to the pointer on hover/tap and renders a
 * tooltip using `renderTooltip`. No values are invented here — callers must
 * pass the identical dataset used to draw the chart.
 *
 * Interaction model:
 * - Desktop (mouse): tooltip follows the pointer on hover, and clears when
 *   the pointer leaves the chart. Unchanged from mouse-only behavior.
 * - Mobile/touch: tapping or dragging a finger over the chart selects the
 *   nearest point and shows its tooltip. Lifting the finger (touchend) does
 *   NOT hide the tooltip, so there's time to read it. Tapping a different
 *   point updates the tooltip. Tapping anywhere outside the chart dismisses
 *   it.
 */

/** Clears the hovered index when a touch/click lands outside the given container. */
function useDismissOnOutsideTap(
  containerRef: React.RefObject<HTMLDivElement | null>,
  active: boolean,
  onDismiss: () => void
) {
  useEffect(() => {
    if (!active) return;
    const handlePointerDown = (e: Event) => {
      const el = containerRef.current;
      if (!el) return;
      const target = e.target as Node | null;
      if (target && !el.contains(target)) {
        onDismiss();
      }
    };
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [active, containerRef, onDismiss]);
}

export interface HoverPoint {
  x: number;
  y: number;
}

interface ChartHoverLayerProps<T extends HoverPoint> {
  points: T[];
  viewBoxWidth: number;
  viewBoxHeight: number;
  children: (args: { hoveredIndex: number | null }) => React.ReactNode;
  renderTooltip: (point: T, index: number) => React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export function ChartHoverLayer<T extends HoverPoint>({
  points,
  viewBoxWidth,
  viewBoxHeight,
  children,
  renderTooltip,
  className = '',
  disabled = false,
}: ChartHoverLayerProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);

  const nearestIndexFromClientX = useCallback(
    (clientX: number): number | null => {
      const el = containerRef.current;
      if (!el || points.length === 0) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0) return null;
      const relX = ((clientX - rect.left) / rect.width) * viewBoxWidth;
      let nearest = 0;
      let minDist = Infinity;
      points.forEach((p, i) => {
        const d = Math.abs(p.x - relX);
        if (d < minDist) {
          minDist = d;
          nearest = i;
        }
      });
      return nearest;
    },
    [points, viewBoxWidth]
  );

  const activeIndex = hoveredIndex ?? pinnedIndex;
  const dismiss = useCallback(() => {
    setHoveredIndex(null);
    setPinnedIndex(null);
  }, []);
  useDismissOnOutsideTap(containerRef, activeIndex != null, dismiss);

  if (disabled || points.length === 0) {
    return <div className={`relative ${className}`}>{children({ hoveredIndex: null })}</div>;
  }

  const active = activeIndex != null ? points[activeIndex] : null;

  let tooltipStyle: React.CSSProperties = {};
  let translateX = '-50%';
  let translateY = '-114%';
  if (active) {
    const leftPct = (active.x / viewBoxWidth) * 100;
    const topPct = (active.y / viewBoxHeight) * 100;
    translateX = leftPct > 80 ? '-100%' : leftPct < 20 ? '0%' : '-50%';
    // Flip tooltip below point when near top edge so it never gets cut off
    translateY = topPct < 28 ? '16%' : '-114%';
    tooltipStyle = {
      left: `${Math.min(Math.max(leftPct, 0), 100)}%`,
      top: `${Math.min(Math.max(topPct, 4), 94)}%`,
    };
  }

  return (
    <div
      ref={containerRef}
      className={`relative touch-none cursor-crosshair ${className}`}
      onMouseMove={(e) => setHoveredIndex(nearestIndexFromClientX(e.clientX))}
      onMouseLeave={() => setHoveredIndex(null)}
      onClick={(e) => {
        const idx = nearestIndexFromClientX(e.clientX);
        if (idx == null) return;
        setPinnedIndex((prev) => (prev === idx ? null : idx));
        setHoveredIndex(idx);
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) {
          const idx = nearestIndexFromClientX(t.clientX);
          setPinnedIndex(idx);
          setHoveredIndex(idx);
        }
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) setHoveredIndex(nearestIndexFromClientX(t.clientX));
      }}
    >
      {children({ hoveredIndex: activeIndex })}
      {active && activeIndex != null && (
        <div
          className="absolute z-30 pointer-events-none transition-[left,top] duration-75 ease-out"
          style={{
            ...tooltipStyle,
            transform: `translate(${translateX}, ${translateY})`,
          }}
        >
          {renderTooltip(active, activeIndex)}
        </div>
      )}
    </div>
  );
}

/** Dark, modern glass telemetry tooltip card shell used by all chart tooltips. */
export const TooltipCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-w-[148px] max-w-[min(78vw,280px)] rounded-xl border border-sky-400/35 bg-[#0b1323]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.6),0_0_0_1px_rgba(56,189,248,0.08)] font-mono tabular-nums break-words [overflow-wrap:anywhere]">
    {children}
  </div>
);

export const TooltipLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold mb-1.5 pb-1 border-b border-sky-400/15 break-words">{children}</div>
);

export const TooltipRow: React.FC<{ label: string; value: React.ReactNode; valueClassName?: string }> = ({
  label,
  value,
  valueClassName = 'text-sky-300',
}) => (
  <div className="flex items-start justify-between gap-3 text-[11px] leading-tight">
    <span className="text-slate-400 shrink-0">{label}</span>
    <span className={`font-semibold break-words text-right ${valueClassName}`}>{value}</span>
  </div>
);

/**
 * Lighter-weight variant for charts where only a per-index x-position is
 * reliable (e.g. a curve rendered from a backend-precomputed SVG path
 * string, with a separate discrete series sharing the same x-axis domain).
 * Supports hover, touch, and click-to-pin so clicking a region keeps its data visible.
 */
interface ChartXGuideLayerProps<T> {
  series: T[];
  viewBoxWidth: number;
  viewBoxHeight: number;
  children: React.ReactNode;
  renderTooltip: (item: T, index: number) => React.ReactNode;
  className?: string;
}

export function ChartXGuideLayer<T>({
  series,
  viewBoxWidth,
  viewBoxHeight,
  children,
  renderTooltip,
  className = '',
}: ChartXGuideLayerProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pinnedIndex, setPinnedIndex] = useState<number | null>(null);

  const indexFromClientX = useCallback(
    (clientX: number): number | null => {
      const el = containerRef.current;
      if (!el || series.length === 0) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0) return null;
      const frac = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      return Math.round(frac * (series.length - 1));
    },
    [series]
  );

  const activeIndex = hoveredIndex ?? pinnedIndex;
  const dismiss = useCallback(() => {
    setHoveredIndex(null);
    setPinnedIndex(null);
  }, []);
  useDismissOnOutsideTap(containerRef, activeIndex != null, dismiss);

  if (series.length === 0) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  const guideX = activeIndex != null ? (activeIndex / Math.max(1, series.length - 1)) * 100 : null;
  const translateX = guideX != null ? (guideX > 80 ? '-100%' : guideX < 20 ? '0%' : '-50%') : '-50%';

  return (
    <div
      ref={containerRef}
      className={`relative touch-none cursor-crosshair ${className}`}
      onMouseMove={(e) => setHoveredIndex(indexFromClientX(e.clientX))}
      onMouseLeave={() => setHoveredIndex(null)}
      onClick={(e) => {
        const idx = indexFromClientX(e.clientX);
        if (idx == null) return;
        setPinnedIndex((prev) => (prev === idx ? null : idx));
        setHoveredIndex(idx);
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) {
          const idx = indexFromClientX(t.clientX);
          setPinnedIndex(idx);
          setHoveredIndex(idx);
        }
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) setHoveredIndex(indexFromClientX(t.clientX));
      }}
    >
      {children}
      {guideX != null && (
        <div
          className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-sky-400/10 via-sky-400/60 to-sky-400/10 pointer-events-none z-20"
          style={{ left: `${guideX}%` }}
        />
      )}
      {guideX != null && activeIndex != null && (
        <div
          className="absolute z-30 pointer-events-none top-1 transition-[left] duration-75 ease-out"
          style={{ left: `${guideX}%`, transform: `translate(${translateX}, 0)` }}
        >
          {renderTooltip(series[activeIndex], activeIndex)}
        </div>
      )}
    </div>
  );
}
