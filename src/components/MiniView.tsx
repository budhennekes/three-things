import React from 'react';
import {
  Activity,
  Check,
  Columns3,
  Crosshair,
  Layers,
  Maximize2,
  Pin,
  Sparkles,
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
 * Purely horizontal Floating Mini HUD:
 * 1. Live Activity Pill (`live`, default, 520×62) — sleek horizontal Dynamic Island-style
 *    capsule spotlighted on your single NOW priority with a quiet "Next:" whisper and live 3-bar progress.
 * 2. 3-Column Ribbon Bar (`bar`, 780×86) — horizontal glass/scene strip showing all three side-by-side
 *    with the active NOW column elevated.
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
  const isGlass = surface === 'glass';
  const effectiveLight = !isGlass && isLight;

  const filledCount = items.filter((i) => i.text.trim().length > 0).length;
  const completedCount = items.filter((i) => i.text.trim().length > 0 && i.done).length;
  const allDone = filledCount === 3 && completedCount === 3;
  const activeNowIndex = getActiveNowIndex(items);
  const activeNowItem = activeNowIndex !== null ? items[activeNowIndex] : null;
  const activeAccent = activeNowIndex !== null ? BAR_COLORS[activeNowIndex] : '#9ad776';

  const textColor = isGlass ? '#f7f4ec' : 'var(--tt-text)';
  const mutedColor = isGlass ? 'rgba(222, 229, 238, 0.72)' : 'var(--tt-muted)';
  const lineColor = isGlass ? 'rgba(255, 255, 255, 0.13)' : 'var(--tt-line)';
  const showPin = canPinWindow();

  /* ────────────────────────────────────────────────────────────────────────────
   * DEFAULT: HORIZONTAL LIVE ACTIVITY PILL (520×62)
   * ────────────────────────────────────────────────────────────────────────── */
  if (layout === 'live') {
    const headlineText = allDone
      ? 'All three finished · Well done'
      : activeNowItem
        ? activeNowItem.text.trim()
        : 'Set your first priority…';

    const nextQueuedItem =
      activeNowIndex !== null
        ? items.find((it, i) => i > activeNowIndex && it.text.trim().length > 0 && !it.done)
        : null;

    return (
      <section
        aria-label="Live Activity Mini HUD"
        className={`group/hud app-drag relative flex flex-1 items-center gap-3.5 h-full w-full overflow-hidden select-none px-3.5 py-2 transition-colors ${
          isGlass ? 'bg-[#0f131a]/84 backdrop-blur-2xl text-[#f7f4ec]' : ''
        } ${
          isStandaloneWindow
            ? 'rounded-full border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
            : 'rounded-full'
        }`}
      >
        {/* Left: Tactile circular check orb (shows 01/02/03 at rest, previews ✓ on hover) */}
        <button
          type="button"
          role="checkbox"
          aria-checked={allDone}
          disabled={!activeNowItem && !allDone}
          onClick={() => {
            if (activeNowIndex !== null) {
              onToggleDone(activeNowIndex);
            } else if (!allDone) {
              onExpand();
            }
          }}
          title={
            activeNowItem
              ? `Finish "${activeNowItem.text.trim()}"`
              : allDone
                ? 'All three completed'
                : 'Open In Threes to add a priority'
          }
          aria-label={
            activeNowItem
              ? `Mark "${activeNowItem.text.trim()}" complete`
              : allDone
                ? 'All three priorities completed'
                : 'No active priority'
          }
          className="group/orb app-no-drag t-check relative flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-all active:scale-[0.92] disabled:cursor-default"
          style={{
            backgroundColor: allDone
              ? '#9ad776'
              : activeNowItem
                ? `${activeAccent}1f`
                : 'rgba(255,255,255,0.08)',
            border: allDone
              ? '1.5px solid #9ad776'
              : activeNowItem
                ? `1.5px solid ${activeAccent}`
                : `1.5px solid ${lineColor}`,
            color: allDone ? '#141a15' : activeAccent,
          }}
        >
          {allDone ? (
            <Check className="w-4 h-4 stroke-[2.8]" aria-hidden="true" />
          ) : activeNowItem ? (
            <>
              <span className="font-mono-num text-[10.5px] font-semibold transition-opacity group-hover/orb:opacity-0">
                0{(activeNowIndex ?? 0) + 1}
              </span>
              <Check
                className="w-3.5 h-3.5 stroke-[2.8] absolute opacity-0 transition-opacity group-hover/orb:opacity-100"
                aria-hidden="true"
              />
            </>
          ) : (
            <span className="w-2 h-2 rounded-full opacity-50" style={{ backgroundColor: textColor }} />
          )}
        </button>

        {/* Center: Sleek horizontal NOW headline + compact metadata & Next whisper */}
        <div className="min-w-0 flex-1 flex flex-col justify-center">
          <div className="app-no-drag flex items-center gap-1.5 text-[10.5px] leading-none min-w-0">
            <span
              aria-hidden="true"
              className="inline-block w-[5px] h-[5px] rounded-full shrink-0"
              style={{
                backgroundColor: allDone ? '#9ad776' : activeNowItem ? activeAccent : mutedColor,
              }}
            />
            <span
              className="font-mono-num font-semibold uppercase tracking-[0.12em] shrink-0"
              style={{ color: allDone ? '#9ad776' : activeNowItem ? activeAccent : mutedColor }}
            >
              {allDone ? 'Done' : activeNowItem ? 'Now' : 'Ready'}
            </span>
            <span aria-hidden="true" style={{ color: mutedColor, opacity: 0.45 }}>
              ·
            </span>
            <button
              type="button"
              onClick={onCycleHorizon}
              title="Switch period: Today → This week → This month"
              className="hover:underline underline-offset-2 whitespace-nowrap shrink-0 transition-opacity opacity-80 hover:opacity-100"
              style={{ color: mutedColor }}
            >
              {HORIZON_LABEL[horizon]}
            </button>
            <span aria-hidden="true" style={{ color: mutedColor, opacity: 0.45 }}>
              ·
            </span>
            <button
              type="button"
              onClick={() => onSpaceChange(space === 'personal' ? 'work' : 'personal')}
              title="Switch between Personal and Work (⌘1 / ⌘2)"
              className="hover:underline underline-offset-2 whitespace-nowrap shrink-0 transition-opacity opacity-75 hover:opacity-100"
              style={{ color: mutedColor }}
            >
              {space === 'personal' ? 'Personal' : 'Work'}
            </button>
            {nextQueuedItem && (
              <>
                <span
                  aria-hidden="true"
                  className="shrink-0"
                  style={{ color: mutedColor, opacity: 0.35 }}
                >
                  ·
                </span>
                <span
                  className="truncate opacity-65"
                  style={{ color: mutedColor }}
                  title={`Up next: ${nextQueuedItem.text.trim()}`}
                >
                  Next: {nextQueuedItem.text.trim()}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onExpand}
            title={`${headlineText} (click to open full window)`}
            className="app-no-drag mt-1 text-left text-[14.5px] font-[550] leading-[1.22] tracking-[-0.016em] truncate hover:opacity-90 transition-opacity"
            style={{ color: activeNowItem || allDone ? textColor : mutedColor }}
          >
            <TextSwap text={headlineText} />
          </button>
        </div>

        {/* Right: 3-segment live progress pill at rest → sleek horizontal controls on hover */}
        <div className="app-no-drag relative flex items-center shrink-0">
          <div className="flex items-center gap-2.5 pl-1 transition-opacity duration-150 group-hover/hud:opacity-0 group-focus-within/hud:opacity-0">
            <span className="inline-flex items-center gap-[4px]" aria-hidden="true">
              {([0, 1, 2] as const).map((i) => {
                const done = items[i].text.trim().length > 0 && items[i].done;
                const isActiveNow = activeNowIndex === i;
                return (
                  <span
                    key={i}
                    className="block rounded-full transition-all duration-200"
                    style={{
                      width: isActiveNow ? '18px' : '10px',
                      height: '4px',
                      backgroundColor: done
                        ? BAR_COLORS[i]
                        : isActiveNow
                          ? BAR_COLORS[i]
                          : effectiveLight
                            ? 'rgba(41, 36, 29, 0.22)'
                            : 'rgba(247, 243, 233, 0.24)',
                      opacity: done ? 1 : isActiveNow ? 0.9 : 0.65,
                    }}
                  />
                );
              })}
            </span>
            <span
              className="font-mono-num text-[11px] tabular-nums"
              style={{ color: allDone ? '#9ad776' : mutedColor }}
            >
              {completedCount}/{Math.max(filledCount, 3)}
            </span>
          </div>

          {/* Hover controls overlay */}
          <div className="absolute right-0 flex items-center gap-0.5 opacity-0 pointer-events-none group-hover/hud:opacity-100 group-hover/hud:pointer-events-auto group-focus-within/hud:opacity-100 group-focus-within/hud:pointer-events-auto transition-opacity duration-150">
            <button
              type="button"
              onClick={() => onChangeLayout('bar')}
              title="Expand to horizontal 3-item bar"
              aria-label="Expand to horizontal 3-item bar"
              className="inline-flex items-center gap-1 rounded-full px-2 h-7 text-[11px] font-medium hover:bg-white/14 transition-colors whitespace-nowrap"
              style={{ color: mutedColor }}
            >
              <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All 3</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeSurface(isGlass ? 'scene' : 'glass')}
              title={isGlass ? 'Switch to Scene backdrop' : 'Switch to Translucent Glass'}
              aria-label={isGlass ? 'Switch to Scene backdrop' : 'Switch to Translucent Glass'}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/14 transition-colors"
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
                className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/14 transition-colors"
                style={{ color: alwaysOnTop ? textColor : mutedColor }}
              >
                <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={onExpand}
              title="Open full window (Esc)"
              aria-label="Open full window"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-white/14 transition-colors"
              style={{ color: textColor }}
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* ────────────────────────────────────────────────────────────────────────────
   * OPTIONAL: HORIZONTAL 3-COLUMN RIBBON BAR (780×86)
   * ────────────────────────────────────────────────────────────────────────── */
  return (
    <section
      aria-label="Mini horizontal bar"
      className={`group/hud app-drag relative flex flex-1 flex-col justify-between h-full w-full overflow-hidden select-none px-4 py-2.5 transition-colors ${
        isGlass ? 'bg-[#11161e]/74 backdrop-blur-2xl text-[#f7f4ec]' : ''
      } ${
        isStandaloneWindow
          ? 'rounded-[18px] border border-white/[0.17] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
          : 'rounded-[18px]'
      }`}
    >
      {/* Top draggable micro-header */}
      <div className="flex items-center justify-between gap-2 min-h-[20px]">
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
                    width: isNow ? '14px' : '9px',
                    height: '3px',
                    backgroundColor: done || isNow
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

          <span aria-hidden="true" style={{ color: mutedColor, opacity: 0.5 }}>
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
        <div className="app-no-drag flex items-center gap-1 shrink-0 opacity-50 group-hover/hud:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
          <button
            type="button"
            onClick={() => onChangeLayout('live')}
            title="Switch to compact Live Activity pill"
            aria-label="Switch to compact Live Activity pill"
            className="inline-flex items-center gap-1 rounded-md px-2 h-6 text-[11px] font-medium hover:bg-white/12 transition-colors"
            style={{ color: mutedColor }}
          >
            <Activity className="w-3 h-3" aria-hidden="true" />
            <span>Live</span>
          </button>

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
            <span>{isGlass ? 'Glass' : 'Scene'}</span>
          </button>

          {showPin && (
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
          )}

          <button
            type="button"
            onClick={onExpand}
            title="Open full window (Esc)"
            aria-label="Open full window"
            className="inline-flex items-center gap-1 rounded-md px-1.5 h-6 text-[11px] font-medium hover:bg-white/12 transition-colors"
            style={{ color: textColor }}
          >
            <Maximize2 className="w-3 h-3" aria-hidden="true" />
            <span>Expand</span>
          </button>
        </div>
      </div>

      {/* Three horizontal columns — active NOW column gets wider horizontal room */}
      <ol
        className="app-no-drag mt-1.5 grid gap-3 items-center flex-1"
        style={{
          gridTemplateColumns:
            activeNowIndex === 0
              ? '1.4fr 0.8fr 0.8fr'
              : activeNowIndex === 1
                ? '0.8fr 1.4fr 0.8fr'
                : activeNowIndex === 2
                  ? '0.8fr 0.8fr 1.4fr'
                  : '1fr 1fr 1fr',
        }}
      >
        {items.map((item, idx) => {
          const hasText = item.text.trim().length > 0;
          const accent = BAR_COLORS[idx];
          const isNow = activeNowIndex === idx;
          return (
            <li
              key={item.id}
              className="group/row flex items-center gap-2 min-w-0"
              style={{
                borderLeft: idx > 0 ? `1px solid ${lineColor}` : 'none',
                paddingLeft: idx > 0 ? '12px' : '0px',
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
                className="t-check flex items-center justify-center w-5 h-5 rounded-[5px] shrink-0 active:scale-[0.93] transition-transform disabled:cursor-default"
                style={{ '--check-len': '15' } as React.CSSProperties}
              >
                <span
                  className="t-check-box flex items-center justify-center w-[16px] h-[16px] rounded-[4px] border"
                  style={{
                    borderColor: !hasText
                      ? effectiveLight
                        ? 'rgba(41, 36, 29, 0.22)'
                        : 'rgba(247, 243, 233, 0.24)'
                      : item.done || isNow
                        ? accent
                        : effectiveLight
                          ? 'rgba(41, 36, 29, 0.45)'
                          : 'rgba(247, 243, 233, 0.45)',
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

              {isNow && (
                <span
                  aria-hidden="true"
                  className="font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.1em] shrink-0"
                  style={{ color: accent }}
                >
                  Now
                </span>
              )}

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
                aria-label={isNow ? `Now — Priority ${idx + 1}` : `Priority ${idx + 1}`}
                placeholder={`Priority ${idx + 1}`}
                title={hasText ? item.text : `Priority ${idx + 1}`}
                className={`min-w-0 flex-1 bg-transparent outline-none text-[13.5px] leading-[1.35] rounded px-1 -mx-1 focus:bg-white/10 transition-colors truncate ${
                  isNow ? 'font-[560]' : 'font-[430] opacity-72'
                } ${item.done ? 'line-through decoration-1 opacity-60' : ''}`}
                style={{
                  color: !hasText ? mutedColor : item.done ? mutedColor : textColor,
                  textDecorationColor: mutedColor,
                }}
              />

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
