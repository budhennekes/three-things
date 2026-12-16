import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Space, ThreeItems } from '../types/threeThings';
import { getActiveNowIndex } from '../utils/threeThings';
import { AppLogo } from './AppLogo';

interface MenuBarPopoverProps {
  space: Space;
  onSpaceChange: (space: Space) => void;
  dateLabel: string;
  items: ThreeItems;
  onChangeText: (index: 0 | 1 | 2, text: string) => void;
  onToggleDone: (index: 0 | 1 | 2) => void;
  onOpenFullWindow: () => void;
  onOpenMini: () => void;
  onQuitApp?: () => void;
}

const BAR_COLORS = ['#efb25f', '#9ad776', '#8ac5e8'];

/**
 * Simplified native macOS Menu Bar drop-down popover:
 * One click from the menu bar icon (or ⌘⇧3 anywhere) for a 2-second check-in
 * on Today's three priorities. Auto-hides when clicking outside.
 */
export function MenuBarPopover({
  space,
  onSpaceChange,
  dateLabel,
  items,
  onChangeText,
  onToggleDone,
  onOpenFullWindow,
  onOpenMini,
  onQuitApp,
}: MenuBarPopoverProps) {
  const filled = items.filter((i) => i.text.trim().length > 0).length;
  const completed = items.filter((i) => i.text.trim().length > 0 && i.done).length;
  const allDone = filled === 3 && completed === 3;
  const activeNowIndex = getActiveNowIndex(items);

  return (
    <div className="flex h-full w-full flex-col bg-[#1b2026] text-[#f4f3ee] select-none overflow-hidden rounded-[12px] border border-white/[0.12]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          <AppLogo isLight={false} size={22} />
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium leading-tight text-[#f4f3ee] truncate">
              Today
            </p>
            <p className="font-mono-num text-[10.5px] text-[#c4c9cf]/75 leading-tight">
              {dateLabel}
            </p>
          </div>
        </div>

        {/* Compact Personal / Work switcher */}
        <div
          role="tablist"
          aria-label="Space"
          className="inline-grid grid-cols-2 gap-0.5 p-[2px] rounded-[8px] bg-[#12161b]"
        >
          {(['personal', 'work'] as Space[]).map((s) => {
            const active = space === s;
            return (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSpaceChange(s)}
                className={`px-2 py-1 rounded-[6px] text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-[#f4f4f1] text-[#24282e]'
                    : 'text-[#c4c9cf]/80 hover:text-white'
                }`}
              >
                {s === 'personal' ? 'Personal' : 'Work'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Three priorities — active NOW item subtly elevated */}
      <ol className="flex-1 flex flex-col justify-center px-3.5 py-1.5">
        {items.map((item, idx) => {
          const hasText = item.text.trim().length > 0;
          const isNow = activeNowIndex === idx;
          return (
            <li
              key={item.id}
              className="flex items-center gap-2.5 py-2.5"
              style={{
                borderBottom: idx < 2 ? '1px solid rgba(244, 243, 238, 0.09)' : 'none',
              }}
            >
              <span
                aria-hidden="true"
                className="font-mono-num text-[10.5px] w-4 shrink-0 flex items-center"
                style={{
                  color: item.done
                    ? BAR_COLORS[idx]
                    : isNow
                      ? '#efb25f'
                      : 'rgba(196, 201, 207, 0.5)',
                }}
              >
                {isNow ? '●' : `0${idx + 1}`}
              </span>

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
                className={`min-w-0 flex-1 bg-transparent outline-none leading-[1.35] rounded px-1 -mx-1 focus:bg-white/[0.08] transition-colors ${
                  isNow ? 'text-[14px] font-[550]' : 'text-[13px] font-normal'
                } ${item.done ? 'priority-done-text' : ''}`}
                style={{
                  color: !hasText
                    ? 'rgba(196, 201, 207, 0.45)'
                    : item.done
                      ? 'rgba(196, 201, 207, 0.55)'
                      : isNow
                        ? '#f7f5f0'
                        : 'rgba(244, 243, 238, 0.74)',
                  textDecorationColor: '#f4f3ee',
                }}
              />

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
                className="t-check flex items-center justify-center w-6 h-6 rounded-[5px] shrink-0 active:scale-[0.94] transition-transform disabled:cursor-default"
                style={{ '--check-len': '15' } as React.CSSProperties}
              >
                <span
                  className="t-check-box flex items-center justify-center w-[17px] h-[17px] rounded-[4px] border"
                  style={{
                    borderColor: !hasText
                      ? 'rgba(244, 243, 238, 0.16)'
                      : item.done
                        ? BAR_COLORS[idx]
                        : 'rgba(244, 243, 238, 0.45)',
                    backgroundColor: item.done ? BAR_COLORS[idx] : 'transparent',
                    color: '#181d22',
                  }}
                >
                  <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3" aria-hidden="true">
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
            </li>
          );
        })}
      </ol>

      {/* Quiet footer */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-t border-white/[0.08] bg-[#161a20] text-[11.5px]">
        <span className="font-mono-num text-[#c4c9cf]/75">
          {allDone ? 'Well done · 3/3' : filled > 0 ? `${completed}/${filled} done` : '⌘⇧3 anywhere'}
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMini}
            className="text-[#c4c9cf] hover:text-white transition-colors"
          >
            Mini
          </button>
          <button
            type="button"
            onClick={onOpenFullWindow}
            className="inline-flex items-center gap-0.5 font-medium text-[#f4f3ee] hover:text-white transition-colors"
          >
            <span>Open</span>
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </button>
          {onQuitApp && (
            <button
              type="button"
              onClick={onQuitApp}
              title="Quit In Threes (⌘Q)"
              className="text-[#c4c9cf]/70 hover:text-[#ffc7bd] transition-colors"
            >
              Quit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
