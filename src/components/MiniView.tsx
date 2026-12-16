import React, { useEffect, useRef } from 'react';
import {
  Crosshair,
  Layers,
  Maximize2,
  Pin,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MiniLayout, MiniSurface, PeriodHorizon, Space, ThreeItems } from '../types/threeThings';
import { canPinWindow } from '../utils/appleHost';
import { getActiveNowIndex } from '../utils/threeThings';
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
  onPromoteToNow?: (index: 0 | 1 | 2) => void;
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
const LIGHT_BAR_COLORS = ['#9c6216', '#256338', '#285f8a'];

/**
 * Floating Vertical Mini Card (344×256):
 * Always shows all three priorities stacked vertically in a compact corner widget,
 * with your active NOW priority highlighted on a soft spotlight plate and the other two
 * immediately readable above/below. Supports translucent macOS Glass or full Scene backdrop.
 */
export function MiniView({
  space,
  onSpaceChange,
  horizon,
  onCycleHorizon,
  surface,
  onChangeSurface,
  items,
  onChangeText,
  onToggleDone,
  onPromoteToNow,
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
  const activeNowIndex = getActiveNowIndex(items);
  const palette = effectiveLight ? LIGHT_BAR_COLORS : BAR_COLORS;

  const textColor = isGlass ? '#f7f4ec' : 'var(--tt-text)';
  const mutedColor = isGlass ? 'rgba(222, 229, 238, 0.72)' : 'var(--tt-muted)';
  const lineColor = isGlass ? 'rgba(255, 255, 255, 0.11)' : 'var(--tt-line)';
  const showPin = canPinWindow();

  // Auto-size vertical card textareas neatly (1–2 lines)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const isNow = activeNowIndex === idx;
        el.style.height = '0px';
        const minH = isNow ? 22 : 20;
        const maxH = isNow ? 46 : 38;
        el.style.height = `${Math.min(Math.max(el.scrollHeight, minH), maxH)}px`;
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [items, activeNowIndex]);

  const nowPlateClass = effectiveLight
    ? 'bg-[#29241d]/[0.065] border border-[#29241d]/[0.12]'
    : 'bg-white/[0.075] border border-white/[0.11]';

  const hoverPillClass = effectiveLight
    ? 'hover:bg-[#29241d]/10'
    : 'hover:bg-white/12';

  return (
    <section
      aria-label="Mini vertical card"
      className={`group/hud app-drag relative flex flex-1 flex-col justify-between h-full w-full overflow-hidden select-none px-3.5 py-3 transition-colors ${
        isGlass ? 'bg-[#10141c]/82 backdrop-blur-2xl text-[#f7f4ec]' : ''
      } ${
        isStandaloneWindow
          ? 'rounded-[18px] border border-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
          : 'rounded-[18px]'
      }`}
    >
      {/* Top draggable micro-header */}
      <div
        className="flex items-center justify-between gap-2 pb-2"
        style={{ borderBottom: `1px solid ${lineColor}` }}
      >
        <div className="app-no-drag flex items-center gap-2 text-[11.5px] min-w-0">
          <span className="inline-flex items-center gap-[3px] shrink-0" aria-hidden="true">
            {([0, 1, 2] as const).map((i) => {
              const done = items[i].text.trim().length > 0 && items[i].done;
              const isNow = activeNowIndex === i;
              return (
                <span
                  key={i}
                  className="block rounded-full transition-all duration-200"
                  style={{
                    width: isNow ? '14px' : '8px',
                    height: '3.5px',
                    backgroundColor:
                      done || isNow
                        ? palette[i]
                        : effectiveLight
                          ? 'rgba(41, 36, 29, 0.22)'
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
            className="font-medium hover:underline underline-offset-4 whitespace-nowrap transition-opacity opacity-90 hover:opacity-100"
            style={{ color: textColor }}
          >
            <TextSwap text={HORIZON_LABEL[horizon]} />
          </button>

          <span aria-hidden="true" style={{ color: mutedColor, opacity: 0.45 }}>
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
        </div>

        {/* Quiet controls: subtle at rest, full clarity on hover */}
        <div className="app-no-drag flex items-center gap-0.5 shrink-0 opacity-55 group-hover/hud:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            type="button"
            onClick={() => onChangeSurface(isGlass ? 'scene' : 'glass')}
            title={isGlass ? 'Switch to Scene backdrop' : 'Switch to Translucent Glass'}
            aria-label={isGlass ? 'Switch to Scene backdrop' : 'Switch to Translucent Glass'}
            className={`inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors ${hoverPillClass}`}
            style={{ color: mutedColor }}
          >
            {isGlass ? (
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>

          {showPin && (
            <button
              type="button"
              onClick={onToggleAlwaysOnTop}
              aria-pressed={alwaysOnTop}
              title={alwaysOnTop ? 'Floating on top (click to unpin)' : 'Pin on top'}
              className={`inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors ${hoverPillClass}`}
              style={{ color: alwaysOnTop ? textColor : mutedColor }}
            >
              <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onExpand}
            title="Expand to full window (Esc)"
            aria-label="Expand to full window"
            className={`inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors ${hoverPillClass}`}
            style={{ color: textColor }}
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* All three priorities stacked vertically with active NOW elevated */}
      <ol className="app-no-drag flex flex-1 flex-col justify-center gap-1 py-2">
        {items.map((item, idx) => {
          const hasText = item.text.trim().length > 0;
          const accent = palette[idx];
          const isNow = activeNowIndex === idx;
          const isQueued = !item.done && !isNow;
          return (
            <li
              key={item.id}
              className={`group/row flex flex-col rounded-[12px] transition-all duration-150 ${
                isNow ? `${nowPlateClass} px-3 py-2.5 my-0.5` : 'px-3 py-1.5'
              } ${isQueued ? 'opacity-[0.8] hover:opacity-100 focus-within:opacity-100' : ''}`}
            >
              {isNow && (
                <div className="mb-1 flex items-center justify-between gap-2 pl-[26px]">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.13em]"
                    style={{ color: accent }}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block w-[5px] h-[5px] rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    Now · 0{idx + 1}
                  </span>
                </div>
              )}

              <div className="flex items-start gap-2.5 min-w-0">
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
                    isNow ? 'mt-[2px]' : 'mt-[1px]'
                  }`}
                  style={{ '--check-len': '15' } as React.CSSProperties}
                >
                  <span
                    className={`t-check-box flex items-center justify-center rounded-[5px] border ${
                      isNow ? 'w-[18px] h-[18px]' : 'w-[16px] h-[16px]'
                    }`}
                    style={{
                      borderColor: !hasText
                        ? effectiveLight
                          ? 'rgba(41, 36, 29, 0.22)'
                          : 'rgba(247, 243, 233, 0.24)'
                        : item.done || isNow
                          ? accent
                          : effectiveLight
                            ? 'rgba(41, 36, 29, 0.42)'
                            : 'rgba(247, 243, 233, 0.42)',
                      backgroundColor: item.done ? accent : 'transparent',
                      color: effectiveLight ? '#faf8f3' : '#171c22',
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
                      el.style.height = `${Math.min(Math.max(el.scrollHeight, isNow ? 22 : 20), isNow ? 46 : 38)}px`;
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
                  aria-label={isNow ? `Now — Priority ${idx + 1}` : `Priority ${idx + 1}`}
                  placeholder={isNow ? 'What matters now?' : `Priority ${idx + 1}`}
                  className={`min-w-0 flex-1 resize-none overflow-hidden bg-transparent outline-none rounded px-1 -mx-1 transition-colors ${
                    isNow
                      ? 'text-[15.5px] font-[560] leading-[1.35] tracking-[-0.016em]'
                      : 'text-[13.5px] font-[430] leading-[1.38] tracking-[-0.01em]'
                  } ${item.done ? 'line-through decoration-1 opacity-55' : ''}`}
                  style={{
                    color: !hasText ? mutedColor : item.done ? mutedColor : textColor,
                    textDecorationColor: mutedColor,
                  }}
                />

                {hasText && !item.done && (
                  <div className="hidden group-hover/row:flex group-focus-within/row:flex items-center gap-0.5 shrink-0">
                    {isQueued && onPromoteToNow && (
                      <button
                        type="button"
                        onClick={() => onPromoteToNow(idx as 0 | 1 | 2)}
                        title="Make this Now"
                        aria-label={`Make priority ${idx + 1} Now`}
                        className={`inline-flex items-center justify-center w-5 h-5 rounded transition-colors ${hoverPillClass}`}
                        style={{ color: accent }}
                      >
                        <Zap className="w-3 h-3" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenFocus(idx as 0 | 1 | 2)}
                      title="Open in Focus mode"
                      aria-label={`Focus on priority ${idx + 1}`}
                      className={`inline-flex items-center justify-center w-5 h-5 rounded transition-colors ${hoverPillClass}`}
                      style={{ color: mutedColor }}
                    >
                      <Crosshair className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Quiet bottom status whisper */}
      <div
        className="flex items-center justify-between pt-2 text-[11px] font-mono-num"
        style={{ borderTop: `1px solid ${lineColor}`, color: mutedColor }}
      >
        <span style={{ color: allDone ? palette[1] : mutedColor }}>
          {allDone
            ? '✓ All three finished'
            : filledCount > 0
              ? `${completedCount} of ${filledCount} done`
              : 'Drop up to three'}
        </span>
        <button
          type="button"
          onClick={() => onChangeSurface(isGlass ? 'scene' : 'glass')}
          className="app-no-drag opacity-70 hover:opacity-100 hover:underline underline-offset-2 transition-opacity"
          style={{ color: mutedColor }}
        >
          {isGlass ? 'Glass' : 'Scene'}
        </button>
      </div>
    </section>
  );
}
