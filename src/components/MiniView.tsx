import React, { useEffect, useRef } from 'react';
import { Columns3, Crosshair, Layers, Maximize2, Pin, Rows3, Sparkles } from 'lucide-react';
import { MiniLayout, MiniSurface, PeriodHorizon, Space, ThreeItems } from '../types/threeThings';
import { TextSwap } from './Transitions';

interface MiniViewProps {
  space: Space;
  onSpaceChange: (space: Space) => void;
  horizon: PeriodHorizon;
  onCycleHorizon: () => void;
  layout: MiniLayout;
  onChangeLayout: (layout: MiniLayout) => void;
  surface: MiniSurface;
  onChangeSurface: (surface: MiniSurface) => void;
  items: ThreeItems;
  onChangeText: (index: 0 | 1 | 2, text: string) => void;
  onToggleDone: (index: 0 | 1 | 2) => void;
  onOpenFocus: (index: 0 | 1 | 2) => void;
  onExpand: () => void;
  alwaysOnTop: boolean;
  onToggleAlwaysOnTop: () => void;
  isLight: boolean;
  isStandaloneWindow: boolean;
}

const HORIZON_LABEL: Record<PeriodHorizon, string> = {
  today: 'Today',
  week: 'This week',
  month: 'This month',
};

const BAR_COLORS = ['#efb25f', '#9ad776', '#8ac5e8'];

/**
 * Floating Mini HUD:
 * - Supports native macOS translucent Frosted Glass ("glass") OR full backdrop ("scene").
 * - Two shapes:
 *   1. Ribbon Bar (740×88) — sleek horizontal floating glass strip.
 *   2. Corner Card (348×216) — compact vertical card with 2-line auto-wrapping priorities.
 * - Quiet at rest (controls fade softly until hovered), drag from anywhere, inline editable.
 */
export function MiniView({
  space,
  onSpaceChange,
  horizon,
  onCycleHorizon,
  layout,
  onChangeLayout,
  surface,
  onChangeSurface,
  items,
  onChangeText,
  onToggleDone,
  onOpenFocus,
  onExpand,
  alwaysOnTop,
  onToggleAlwaysOnTop,
  isLight,
  isStandaloneWindow,
}: MiniViewProps) {
  const cardRefs = useRef<(HTMLTextAreaElement | null)[]>([null, null, null]);
  const isGlass = surface === 'glass';
  const effectiveLight = !isGlass && isLight;

  const filledCount = items.filter((i) => i.text.trim().length > 0).length;
  const completedCount = items.filter((i) => i.text.trim().length > 0 && i.done).length;
  const allDone = filledCount === 3 && completedCount === 3;

  // Keep Corner Card textareas neatly sized (1–2 lines)
  useEffect(() => {
    if (layout !== 'card') return;
    const raf = requestAnimationFrame(() => {
      for (const el of cardRefs.current) {
        if (!el) continue;
        el.style.height = '0px';
        el.style.height = `${Math.min(Math.max(el.scrollHeight, 21), 42)}px`;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [layout, items]);

  const textColor = isGlass ? '#f7f4ec' : 'var(--tt-text)';
  const mutedColor = isGlass ? 'rgba(222, 229, 238, 0.68)' : 'var(--tt-muted)';
  const lineColor = isGlass ? 'rgba(255, 255, 255, 0.13)' : 'var(--tt-line)';

  return (
    <section
      aria-label={layout === 'bar' ? 'Mini floating bar' : 'Mini corner card'}
      className={`group/hud app-drag relative flex flex-1 flex-col justify-between h-full overflow-hidden select-none transition-colors ${
        layout === 'bar' ? 'px-4 py-2.5' : 'px-4 py-3'
      } ${
        isGlass
          ? 'bg-[#131820]/62 backdrop-blur-2xl text-[#f7f4ec]'
          : ''
      } ${
        isStandaloneWindow
          ? 'rounded-[14px] border border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
          : ''
      }`}
    >
      {/* Top draggable micro-header: calm at rest, controls glide to full clarity on hover */}
      <div className="flex items-center justify-between gap-2 min-h-[20px]">
        <div className="app-no-drag flex items-center gap-2 text-[11.5px] min-w-0">
          {/* Live 3-bar brand indicator */}
          <span className="inline-flex items-center gap-[3px] shrink-0" aria-hidden="true">
            {([0, 1, 2] as const).map((i) => {
              const done = items[i].text.trim().length > 0 && items[i].done;
              return (
                <span
                  key={i}
                  className="block w-[10px] h-[3px] rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: done
                      ? BAR_COLORS[i]
                      : effectiveLight
                        ? 'rgba(41, 36, 29, 0.24)'
                        : 'rgba(247, 243, 233, 0.24)',
                  }}
                />
              );
            })}
          </span>

          <button
            type="button"
            onClick={onCycleHorizon}
            title="Switch period: Today → This week → This month"
            className="font-medium hover:underline underline-offset-4 whitespace-nowrap transition-opacity opacity-85 hover:opacity-100"
            style={{ color: textColor }}
          >
            <TextSwap text={HORIZON_LABEL[horizon]} />
          </button>

          <span aria-hidden="true" style={{ color: mutedColor, opacity: 0.55 }}>
            ·
          </span>

          <button
            type="button"
            onClick={() => onSpaceChange(space === 'personal' ? 'work' : 'personal')}
            title="Switch between Personal and Work (⌘1 / ⌘2)"
            className="hover:underline underline-offset-4 whitespace-nowrap transition-opacity opacity-75 hover:opacity-100"
            style={{ color: mutedColor }}
          >
            {space === 'personal' ? 'Personal' : 'Work'}
          </button>

          {allDone && (
            <span className="font-mono-num text-[10.5px] text-[#9ad776] ml-0.5 whitespace-nowrap">
              ✓ 3/3
            </span>
          )}
        </div>

        {/* Hover-brightening HUD controls */}
        <div className="app-no-drag flex items-center gap-1 shrink-0 opacity-45 group-hover/hud:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            type="button"
            onClick={() => onChangeSurface(isGlass ? 'scene' : 'glass')}
            title={isGlass ? 'Switch to Scene backdrop' : 'Switch to Translucent Glass'}
            aria-label={isGlass ? 'Switch to Scene backdrop' : 'Switch to Translucent Glass'}
            className="inline-flex items-center gap-1 rounded-md px-1.5 h-6 text-[11px] hover:bg-white/12 transition-colors"
            style={{ color: mutedColor }}
          >
            {isGlass ? (
              <Sparkles className="w-3 h-3" aria-hidden="true" />
            ) : (
              <Layers className="w-3 h-3" aria-hidden="true" />
            )}
            {layout === 'bar' && <span>{isGlass ? 'Glass' : 'Scene'}</span>}
          </button>

          <button
            type="button"
            onClick={() => onChangeLayout(layout === 'bar' ? 'card' : 'bar')}
            title={layout === 'bar' ? 'Switch to Corner Card' : 'Switch to Horizontal Bar'}
            aria-label={layout === 'bar' ? 'Switch to Corner Card' : 'Switch to Horizontal Bar'}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md hover:bg-white/12 transition-colors"
            style={{ color: mutedColor }}
          >
            {layout === 'bar' ? (
              <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleAlwaysOnTop}
            aria-pressed={alwaysOnTop}
            title={alwaysOnTop ? 'Floating on top (click to unpin)' : 'Pin on top'}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md hover:bg-white/12 transition-colors"
            style={{ color: alwaysOnTop ? textColor : mutedColor }}
          >
            <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExpand}
            title="Expand to full window (Esc)"
            aria-label="Expand to full window"
            className="inline-flex items-center gap-1 rounded-md px-1.5 h-6 text-[11px] font-medium hover:bg-white/12 transition-colors"
            style={{ color: textColor }}
          >
            <Maximize2 className="w-3 h-3" aria-hidden="true" />
            {layout === 'bar' && <span>Expand</span>}
          </button>
        </div>
      </div>

      {/* Priorities — left-aligned tactile brand checkboxes for fast glanceable scanning */}
      <ol
        className={`app-no-drag ${
          layout === 'bar'
            ? 'mt-1.5 grid grid-cols-3 gap-3 items-center flex-1'
            : 'mt-2.5 flex flex-1 flex-col justify-center'
        }`}
      >
        {items.map((item, idx) => {
          const hasText = item.text.trim().length > 0;
          const accent = BAR_COLORS[idx];
          return (
            <li
              key={item.id}
              className={`group/row flex min-w-0 ${
                layout === 'bar' ? 'items-center gap-2' : 'items-start gap-2.5 py-2'
              }`}
              style={{
                borderLeft: layout === 'bar' && idx > 0 ? `1px solid ${lineColor}` : 'none',
                paddingLeft: layout === 'bar' && idx > 0 ? '12px' : '0px',
                borderBottom: layout === 'card' && idx < 2 ? `1px solid ${lineColor}` : 'none',
              }}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={item.done}
                disabled={!hasText}
                onClick={() => onToggleDone(idx as 0 | 1 | 2)}
                aria-label={
                  hasText
                    ? item.done
                      ? `Mark "${item.text.trim()}" incomplete`
                      : `Mark "${item.text.trim()}" complete`
                    : `Priority ${idx + 1} empty`
                }
                className={`t-check flex items-center justify-center w-5 h-5 rounded-[5px] shrink-0 active:scale-[0.93] transition-transform disabled:cursor-default ${
                  layout === 'card' ? 'mt-[1px]' : ''
                }`}
                style={{ '--check-len': '15' } as React.CSSProperties}
              >
                <span
                  className="t-check-box flex items-center justify-center w-[16px] h-[16px] rounded-[4px] border"
                  style={{
                    borderColor: !hasText
                      ? effectiveLight
                        ? 'rgba(41, 36, 29, 0.22)'
                        : 'rgba(247, 243, 233, 0.24)'
                      : item.done
                        ? accent
                        : effectiveLight
                          ? 'rgba(41, 36, 29, 0.48)'
                          : 'rgba(247, 243, 233, 0.48)',
                    backgroundColor: item.done ? accent : 'transparent',
                    color: '#171c22',
                  }}
                >
                  <svg viewBox="0 0 16 16" fill="none" className="w-2.5 h-2.5" aria-hidden="true">
                    <path
                      d="M3.2 8.4L6.4 11.6L12.8 4.6"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ opacity: item.done ? 1 : 0 }}
                    />
                  </svg>
                </span>
              </button>

              {layout === 'bar' ? (
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => onChangeText(idx as 0 | 1 | 2, e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && hasText) {
                      e.preventDefault();
                      onToggleDone(idx as 0 | 1 | 2);
                    }
                  }}
                  aria-label={`Priority ${idx + 1}`}
                  placeholder={`Priority ${idx + 1}`}
                  title={hasText ? item.text : `Priority ${idx + 1}`}
                  className={`min-w-0 flex-1 bg-transparent outline-none text-[13.5px] font-[450] leading-[1.35] rounded px-1 -mx-1 focus:bg-white/10 transition-colors truncate ${
                    item.done ? 'line-through decoration-1' : ''
                  }`}
                  style={{
                    color: !hasText ? mutedColor : item.done ? mutedColor : textColor,
                    textDecorationColor: mutedColor,
                  }}
                />
              ) : (
                <textarea
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  rows={1}
                  value={item.text}
                  onChange={(e) => {
                    onChangeText(idx as 0 | 1 | 2, e.target.value);
                    const el = e.currentTarget;
                    requestAnimationFrame(() => {
                      el.style.height = '0px';
                      el.style.height = `${Math.min(Math.max(el.scrollHeight, 21), 42)}px`;
                    });
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && hasText) {
                      e.preventDefault();
                      onToggleDone(idx as 0 | 1 | 2);
                    } else if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.blur();
                    }
                  }}
                  aria-label={`Priority ${idx + 1}`}
                  placeholder={`Priority ${idx + 1}`}
                  className={`min-w-0 flex-1 resize-none overflow-hidden bg-transparent outline-none text-[13.5px] font-[450] leading-[1.4] rounded px-1 -mx-1 focus:bg-white/10 transition-colors ${
                    item.done ? 'line-through decoration-1' : ''
                  }`}
                  style={{
                    color: !hasText ? mutedColor : item.done ? mutedColor : textColor,
                    textDecorationColor: mutedColor,
                  }}
                />
              )}

              {hasText && !item.done && (
                <button
                  type="button"
                  onClick={() => onOpenFocus(idx as 0 | 1 | 2)}
                  title="Open in Focus mode"
                  aria-label={`Focus on priority ${idx + 1}`}
                  className="hidden group-hover/row:inline-flex focus-visible:inline-flex items-center justify-center w-5 h-5 rounded hover:bg-white/12 transition-colors shrink-0"
                  style={{ color: mutedColor }}
                >
                  <Crosshair className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
