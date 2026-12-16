import React, { useEffect, useRef } from 'react';
import {
  Crosshair,
  Layers,
  Maximize2,
  Pin,
  Sparkles,
  Sun,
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

const HORIZON_EDITORIAL: Record<PeriodHorizon, string> = {
  today: 'today.',
  week: 'this week.',
  month: 'this month.',
};

const NEXT_SURFACE: Record<MiniSurface, MiniSurface> = {
  glass: 'ivory',
  ivory: 'scene',
  scene: 'glass',
};

const SURFACE_LABEL: Record<MiniSurface, string> = {
  glass: 'Obsidian',
  ivory: 'Ivory',
  scene: 'Scene',
};

const DARK_ACCENTS = ['#efb25f', '#9ad776', '#8ac5e8'];
const LIGHT_ACCENTS = ['#9c6216', '#256338', '#285f8a'];

/**
 * Elevated Floating Vertical Mini Card (356×292):
 * Always shows all three priorities vertically in an editorial, object-of-desire floating widget.
 * Features an editorial Georgia serif header, circular SVG progress ring, luminous NOW spotlight
 * card with a signature vertical accent bar, and 3 curated surfaces (Obsidian Glass · Warm Ivory · Scene).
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
  const isIvory = surface === 'ivory';
  const effectiveLight = isIvory || (surface === 'scene' && isLight);

  const filledCount = items.filter((i) => i.text.trim().length > 0).length;
  const completedCount = items.filter((i) => i.text.trim().length > 0 && i.done).length;
  const allDone = filledCount === 3 && completedCount === 3;
  const activeNowIndex = getActiveNowIndex(items);
  const palette = effectiveLight ? LIGHT_ACCENTS : DARK_ACCENTS;
  const activeAccent = activeNowIndex !== null ? palette[activeNowIndex] : palette[1];

  const textColor = isGlass ? '#faf7f0' : isIvory ? '#1f1b16' : 'var(--tt-text)';
  const mutedColor = isGlass
    ? 'rgba(218, 224, 234, 0.66)'
    : isIvory
      ? 'rgba(41, 35, 28, 0.56)'
      : 'var(--tt-muted)';
  const hairline = effectiveLight ? 'rgba(41, 35, 28, 0.09)' : 'rgba(255, 255, 255, 0.09)';
  const showPin = canPinWindow();
  const nextSurface = NEXT_SURFACE[surface];

  // Auto-size vertical card textareas neatly (1–2 lines)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const isNow = activeNowIndex === idx;
        el.style.height = '0px';
        const minH = isNow ? 22 : 20;
        const maxH = isNow ? 48 : 38;
        el.style.height = `${Math.min(Math.max(el.scrollHeight, minH), maxH)}px`;
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [items, activeNowIndex]);

  // Shell background + subtle ambient depth per curated surface
  const shellStyle: React.CSSProperties = isGlass
    ? {
        backgroundColor: 'rgba(13, 16, 22, 0.86)',
        backgroundImage: `radial-gradient(115% 75% at 10% 0%, ${activeAccent}22 0%, rgba(138, 197, 232, 0.06) 44%, transparent 74%)`,
        boxShadow: isStandaloneWindow
          ? 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.35)'
          : undefined,
      }
    : isIvory
      ? {
          backgroundColor: '#f5efe3',
          backgroundImage:
            'radial-gradient(125% 75% at 15% 0%, rgba(255,255,255,0.88) 0%, rgba(239,178,95,0.08) 48%, transparent 76%)',
          boxShadow: isStandaloneWindow
            ? 'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(41,35,28,0.08)'
            : undefined,
        }
      : {
          boxShadow: isStandaloneWindow
            ? 'inset 0 1px 0 rgba(255,255,255,0.2)'
            : undefined,
        };

  const borderClass = isIvory
    ? 'border border-[#29231c]/[0.14]'
    : 'border border-white/[0.16]';

  const pillSurfaceClass = effectiveLight
    ? 'bg-[#29231c]/[0.065] hover:bg-[#29231c]/[0.12] text-[#29231c]/75 hover:text-[#1f1b16]'
    : 'bg-white/[0.08] hover:bg-white/[0.15] text-[#f7f4ec]/75 hover:text-[#faf7f0]';

  const iconHoverClass = effectiveLight
    ? 'hover:bg-[#29231c]/10'
    : 'hover:bg-white/12';

  // Circular SVG progress ring math
  const ringRadius = 9.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const progressRatio = filledCount > 0 ? completedCount / Math.max(filledCount, 3) : 0;
  const ringOffset = ringCircumference * (1 - progressRatio);

  return (
    <section
      aria-label="Mini vertical card"
      className={`group/hud app-drag relative flex flex-1 flex-col justify-between h-full w-full overflow-hidden select-none px-4 pt-3.5 pb-3.5 transition-all duration-200 rounded-[22px] ${
        isGlass ? 'backdrop-blur-2xl' : ''
      } ${isStandaloneWindow ? borderClass : ''}`}
      style={shellStyle}
    >
      {/* Subtle frosted veil in Scene mode so text & controls stay effortless to read */}
      {surface === 'scene' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: effectiveLight
              ? 'linear-gradient(180deg, rgba(248,244,234,0.34) 0%, rgba(248,244,234,0.48) 100%)'
              : 'linear-gradient(180deg, rgba(12,16,22,0.34) 0%, rgba(12,16,22,0.52) 100%)',
          }}
        />
      )}

      {/* ── EDITORIAL HEADER: serif horizon + space pill · progress ring → hover controls ── */}
      <header className="relative z-10 flex items-center justify-between gap-2 pb-2.5">
        <div className="app-no-drag flex items-baseline gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onCycleHorizon}
            title="Switch period: today. → this week. → this month."
            className="font-horizon text-[22px] font-normal leading-none tracking-[-0.03em] hover:opacity-80 transition-opacity whitespace-nowrap"
            style={{ color: textColor }}
          >
            <TextSwap text={HORIZON_EDITORIAL[horizon]} />
          </button>

          <button
            type="button"
            onClick={() => onSpaceChange(space === 'personal' ? 'work' : 'personal')}
            title="Switch between Personal and Work (⌘1 / ⌘2)"
            className={`rounded-full px-2 py-[3px] text-[10.5px] font-medium tracking-[0.01em] transition-colors whitespace-nowrap ${pillSurfaceClass}`}
          >
            {space === 'personal' ? 'Personal' : 'Work'}
          </button>
        </div>

        {/* Right slot: calm circular progress ring at rest → sleek icon cluster on hover */}
        <div className="app-no-drag relative flex items-center justify-end h-7 shrink-0">
          <div
            className="flex items-center gap-1.5 transition-opacity duration-150 group-hover/hud:opacity-0 group-focus-within/hud:opacity-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="w-[24px] h-[24px] -rotate-90">
              <circle
                cx="12"
                cy="12"
                r={ringRadius}
                fill="none"
                stroke={effectiveLight ? 'rgba(41,35,28,0.14)' : 'rgba(255,255,255,0.14)'}
                strokeWidth="2.2"
              />
              <circle
                cx="12"
                cy="12"
                r={ringRadius}
                fill="none"
                stroke={allDone ? palette[1] : activeAccent}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-300"
              />
            </svg>
          </div>

          <div className="absolute right-0 flex items-center gap-0.5 opacity-0 pointer-events-none group-hover/hud:opacity-100 group-hover/hud:pointer-events-auto group-focus-within/hud:opacity-100 group-focus-within/hud:pointer-events-auto transition-opacity duration-150">
            <button
              type="button"
              onClick={() => onChangeSurface(nextSurface)}
              title={`Switch surface to ${SURFACE_LABEL[nextSurface]}`}
              aria-label={`Switch surface to ${SURFACE_LABEL[nextSurface]}`}
              className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors ${iconHoverClass}`}
              style={{ color: mutedColor }}
            >
              {surface === 'glass' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : surface === 'ivory' ? (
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
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors ${iconHoverClass}`}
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
              className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors ${iconHoverClass}`}
              style={{ color: textColor }}
            >
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* ── VERTICAL 3-TASK STACK: ALL THREE ALWAYS VISIBLE, NOW ELEVATED AS HERO ── */}
      <ol className="app-no-drag relative z-10 flex flex-1 flex-col justify-center gap-1.5 py-1">
        {items.map((item, idx) => {
          const hasText = item.text.trim().length > 0;
          const accent = palette[idx];
          const isNow = activeNowIndex === idx;
          const isQueued = !item.done && !isNow;

          const nowCardStyle: React.CSSProperties | undefined = isNow
            ? effectiveLight
              ? {
                  background: `linear-gradient(108deg, ${accent}18 0%, rgba(255,255,255,0.68) 62%, rgba(255,255,255,0.42) 100%)`,
                  border: `1px solid ${accent}38`,
                  boxShadow: '0 4px 14px rgba(41, 35, 28, 0.06), inset 0 1px 0 rgba(255,255,255,0.85)',
                }
              : {
                  background: `linear-gradient(108deg, ${accent}22 0%, rgba(255,255,255,0.075) 58%, rgba(255,255,255,0.03) 100%)`,
                  border: `1px solid ${accent}42`,
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255,255,255,0.14)',
                }
            : undefined;

          return (
            <li
              key={item.id}
              className={`group/row relative flex flex-col transition-all duration-200 ${
                isNow
                  ? 'rounded-[14px] pl-3.5 pr-3 py-2.5 overflow-hidden'
                  : 'rounded-[11px] px-2.5 py-1.5'
              } ${
                isQueued
                  ? effectiveLight
                    ? 'hover:bg-[#29231c]/[0.045] opacity-[0.82] hover:opacity-100 focus-within:opacity-100'
                    : 'hover:bg-white/[0.05] opacity-[0.82] hover:opacity-100 focus-within:opacity-100'
                  : ''
              }`}
              style={{
                ...nowCardStyle,
                borderBottom:
                  !isNow && idx < 2 && activeNowIndex !== idx + 1
                    ? `1px solid ${hairline}`
                    : nowCardStyle?.border,
              }}
            >
              {/* Signature 3px glowing left accent bar on the NOW hero card */}
              {isNow && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                  style={{ backgroundColor: accent }}
                />
              )}

              {isNow && (
                <div className="mb-1 flex items-center justify-between gap-2 pl-[28px]">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: accent }}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block w-[5px] h-[5px] rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    Now
                  </span>
                  <span
                    className="font-mono-num text-[10px] opacity-55"
                    style={{ color: textColor }}
                  >
                    0{idx + 1}
                  </span>
                </div>
              )}

              <div className="flex items-start gap-2.5 min-w-0">
                {/* Tactile circular check orb */}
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
                  className={`t-check flex items-center justify-center w-5 h-5 rounded-full shrink-0 active:scale-[0.9] transition-transform disabled:cursor-default ${
                    isNow ? 'mt-[2px]' : 'mt-[1px]'
                  }`}
                  style={{ '--check-len': '15' } as React.CSSProperties}
                >
                  <span
                    className={`t-check-box flex items-center justify-center rounded-full border-[1.5px] transition-colors ${
                      isNow ? 'w-[19px] h-[19px]' : 'w-[16px] h-[16px]'
                    }`}
                    style={{
                      borderColor: !hasText
                        ? effectiveLight
                          ? 'rgba(41, 35, 28, 0.2)'
                          : 'rgba(255, 255, 255, 0.22)'
                        : item.done || isNow
                          ? accent
                          : effectiveLight
                            ? 'rgba(41, 35, 28, 0.36)'
                            : 'rgba(255, 255, 255, 0.36)',
                      backgroundColor: item.done ? accent : 'transparent',
                      color: effectiveLight ? '#faf7f0' : '#11151c',
                    }}
                  >
                    <svg viewBox="0 0 16 16" fill="none" className="w-2.5 h-2.5" aria-hidden="true">
                      <path
                        d="M3.2 8.4L6.4 11.6L12.8 4.6"
                        stroke="currentColor"
                        strokeWidth="2.6"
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
                      el.style.height = `${Math.min(Math.max(el.scrollHeight, isNow ? 22 : 20), isNow ? 48 : 38)}px`;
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
                  className={`min-w-0 flex-1 resize-none overflow-hidden bg-transparent outline-none rounded px-0.5 -mx-0.5 transition-colors ${
                    isNow
                      ? 'text-[16px] font-[560] leading-[1.34] tracking-[-0.018em]'
                      : 'text-[13.5px] font-[430] leading-[1.38] tracking-[-0.01em]'
                  } ${item.done ? 'line-through decoration-1 opacity-55' : ''}`}
                  style={{
                    color: !hasText ? mutedColor : item.done ? mutedColor : textColor,
                    textDecorationColor: mutedColor,
                  }}
                />

                {/* Quiet slot number at rest → Make Now / Focus on hover */}
                {!isNow && (
                  <div className="relative flex items-center shrink-0 mt-[2px]">
                    <span
                      className={`font-mono-num text-[10px] opacity-45 transition-opacity ${
                        hasText && !item.done
                          ? 'group-hover/row:opacity-0 group-focus-within/row:opacity-0'
                          : ''
                      }`}
                      style={{ color: mutedColor }}
                    >
                      0{idx + 1}
                    </span>
                    {hasText && !item.done && (
                      <div className="absolute right-0 hidden group-hover/row:flex group-focus-within/row:flex items-center gap-0.5">
                        {isQueued && onPromoteToNow && (
                          <button
                            type="button"
                            onClick={() => onPromoteToNow(idx as 0 | 1 | 2)}
                            title="Make this Now"
                            aria-label={`Make priority ${idx + 1} Now`}
                            className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition-colors ${iconHoverClass}`}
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
                          className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition-colors ${iconHoverClass}`}
                          style={{ color: mutedColor }}
                        >
                          <Crosshair className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* ── LUMINOUS 3-SEGMENT BOTTOM PROGRESS RAIL ── */}
      <footer className="relative z-10 pt-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between text-[11px] font-mono-num">
          <span style={{ color: allDone ? palette[1] : mutedColor }}>
            {allDone
              ? '✓ All three finished'
              : filledCount > 0
                ? `${completedCount} of ${filledCount} done`
                : 'Pick up to three'}
          </span>

          <button
            type="button"
            onClick={() => onChangeSurface(nextSurface)}
            title={`Switch to ${SURFACE_LABEL[nextSurface]} surface`}
            className="app-no-drag opacity-65 hover:opacity-100 hover:underline underline-offset-2 transition-opacity"
            style={{ color: mutedColor }}
          >
            {SURFACE_LABEL[surface]}
          </button>
        </div>

        {/* Three glowing brand progress segments */}
        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
          {([0, 1, 2] as const).map((i) => {
            const done = items[i].text.trim().length > 0 && items[i].done;
            const isNow = activeNowIndex === i;
            return (
              <span
                key={i}
                className="block h-[3px] rounded-full transition-all duration-300"
                style={{
                  backgroundColor: done
                    ? palette[i]
                    : isNow
                      ? `${palette[i]}88`
                      : effectiveLight
                        ? 'rgba(41, 35, 28, 0.12)'
                        : 'rgba(255, 255, 255, 0.12)',
                  boxShadow: done ? `0 0 8px ${palette[i]}55` : 'none',
                }}
              />
            );
          })}
        </div>
      </footer>
    </section>
  );
}
