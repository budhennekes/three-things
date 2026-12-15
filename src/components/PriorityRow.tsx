import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUp, Crosshair, Zap } from 'lucide-react';
import { PriorityItem } from '../types/threeThings';

export type PriorityHierarchyRole = 'now' | 'next' | 'done' | 'empty-lead';

interface PriorityRowProps {
  index: 0 | 1 | 2;
  item: PriorityItem;
  role: PriorityHierarchyRole;
  showUpNextDivider?: boolean;
  onChangeText: (text: string) => void;
  onToggleDone: () => void;
  onPromoteToNow?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onFocusItem: () => void;
  onNavigateRow: (delta: -1 | 1) => void;
  inputRef: (el: HTMLTextAreaElement | null) => void;
  isLight: boolean;
  isLast?: boolean;
  condensed?: boolean;
}

export function PriorityRow({
  index,
  item,
  role,
  showUpNextDivider = false,
  onChangeText,
  onToggleDone,
  onPromoteToNow,
  onMoveUp,
  onMoveDown,
  onFocusItem,
  onNavigateRow,
  inputRef,
  isLight,
  isLast = false,
  condensed = false,
}: PriorityRowProps) {
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const hasText = item.text.trim().length > 0;
  const displayIndex = `0${index + 1}`;
  const isNow = role === 'now';
  const isEmptyLead = role === 'empty-lead';
  const isPrimaryScale = isNow || isEmptyLead;

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    let rafId = 0;
    const resize = () => {
      el.style.height = '0px';
      el.style.height = `${Math.max(el.scrollHeight, isPrimaryScale ? 40 : 28)}px`;
    };
    const scheduleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(resize);
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleResize) : null;
    ro?.observe(el);
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) scheduleResize();
    });
    return () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [item.text, role, isPrimaryScale]);

  const setRefs = (el: HTMLTextAreaElement | null) => {
    localRef.current = el;
    inputRef(el);
  };

  const triggerToggle = () => {
    if (!hasText) return;
    onToggleDone();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      triggerToggle();
      return;
    }
    if (e.altKey && e.key === 'ArrowUp' && onMoveUp) {
      e.preventDefault();
      onMoveUp();
      return;
    }
    if (e.altKey && e.key === 'ArrowDown' && onMoveDown) {
      e.preventDefault();
      onMoveDown();
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (index < 2) {
        onNavigateRow(1);
      } else {
        e.currentTarget.blur();
      }
      return;
    }
    if (e.key === 'Backspace' && item.text.length === 0 && index > 0) {
      e.preventDefault();
      onNavigateRow(-1);
    }
  };

  const microBtn = isLight
    ? 'text-[#29241d]/60 hover:text-[#29241d] hover:bg-[#29241d]/10'
    : 'text-[#f7f3e9]/68 hover:text-[#f7f3e9] hover:bg-white/15';

  const nowAccent = isLight ? '#9c6216' : '#efb25f';
  const placeholderText = isEmptyLead
    ? 'What matters most right now?'
    : index === 0
      ? 'Priority 1'
      : index === 1
        ? 'Up next…'
        : 'Third priority…';

  const rowPaddingClass = condensed
    ? 'py-[9px] sm:py-[10px]'
    : isNow
      ? 'pt-[18px] pb-[24px] sm:pt-[22px] sm:pb-[28px]'
      : isEmptyLead
        ? 'py-[20px] sm:py-[24px]'
        : role === 'done'
          ? 'py-[10px] sm:py-[12px]'
          : 'py-[13px] sm:py-[15px]';

  const textScaleClass = condensed
    ? 'text-[17px] sm:text-[18.5px] font-[430] leading-[1.42] tracking-[-0.015em]'
    : isNow
      ? 'text-[26px] sm:text-[32px] font-[500] leading-[1.24] tracking-[-0.028em]'
      : isEmptyLead
        ? 'text-[24px] sm:text-[28px] font-[450] leading-[1.3] tracking-[-0.024em]'
        : role === 'done'
          ? 'text-[16.5px] sm:text-[17.5px] font-[410] leading-[1.42] tracking-[-0.012em]'
          : 'text-[17px] sm:text-[18.5px] font-[430] leading-[1.45] tracking-[-0.015em]';

  return (
    <li
      className={`t-reorder-item group relative flex flex-col transition-opacity duration-200 ${rowPaddingClass} ${
        role === 'next' ? 'opacity-[0.76] hover:opacity-100 focus-within:opacity-100' : ''
      }`}
      style={{
        borderBottom: isLast ? 'none' : '1px solid var(--tt-line)',
      }}
    >
      {/* Subtle section whisper separating NOW from UP NEXT */}
      {showUpNextDivider && (
        <div className="mb-2.5 flex items-center gap-2 pl-10 select-none">
          <span
            className="font-mono-num text-[10px] uppercase tracking-[0.14em]"
            style={{ color: 'var(--tt-muted)', opacity: 0.72 }}
          >
            Up next
          </span>
        </div>
      )}

      {/* Active NOW micro-eyebrow right above the primary task */}
      {isNow && (
        <div className="mb-2 flex items-center gap-2 pl-10 select-none">
          <span
            aria-hidden="true"
            className="inline-block w-[6px] h-[6px] rounded-full"
            style={{ backgroundColor: nowAccent }}
          />
          <span
            className="font-mono-num text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: nowAccent }}
          >
            Now
          </span>
        </div>
      )}

      <div className="flex items-start gap-4">
        {/* Unboxed monospace index label — also serves as quiet drag-to-reorder handle */}
        <span
          data-drag-handle="true"
          title="Drag to reorder (or ⌥↑ / ⌥↓)"
          className={`font-mono-num w-6 text-[12px] leading-[1.5] select-none shrink-0 cursor-grab active:cursor-grabbing touch-none transition-opacity ${
            isPrimaryScale ? 'pt-[10px] sm:pt-[12px]' : 'pt-[4px]'
          }`}
          style={{
            color: isNow ? nowAccent : 'var(--tt-muted)',
            opacity: item.done ? 0.48 : isNow ? 0.95 : 0.72,
          }}
        >
          {displayIndex}
        </span>

        {/* Direct-on-photograph crisp InterVariable writing field */}
        <div className="flex-1 min-w-0">
          <textarea
            ref={setRefs}
            rows={1}
            value={item.text}
            onChange={(e) => onChangeText(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label={isNow ? `Now — Priority ${index + 1}` : `Priority ${index + 1}`}
            placeholder={placeholderText}
            className={`priority-input block w-full resize-none overflow-hidden bg-transparent outline-none pb-[2px] transition-[font-size,color] duration-200 ${textScaleClass} ${
              item.done ? 'priority-done-text' : ''
            }`}
            style={{
              color: item.done ? 'var(--tt-muted)' : 'var(--tt-text)',
              caretColor: 'var(--tt-text)',
              textDecorationColor: 'var(--tt-text)',
            }}
          />
        </div>

        {/* Hover micro-actions kept strictly outside checkbox hit area */}
        <div
          className={`relative flex items-center shrink-0 ${
            isPrimaryScale ? 'pt-[4px] sm:pt-[6px]' : ''
          }`}
        >
          {hasText && (
            <div
              className={`hidden sm:flex items-center gap-0.5 mr-1.5 rounded-[9px] px-1 py-0.5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity duration-120 ${
                isLight
                  ? 'bg-[#f5efe3]/92 ring-1 ring-[#29241d]/12 shadow-xs'
                  : 'bg-[#1c222a]/85 ring-1 ring-white/14 shadow-sm backdrop-blur-md'
              }`}
            >
              {role === 'next' && onPromoteToNow && (
                <button
                  type="button"
                  onClick={onPromoteToNow}
                  aria-label={`Make priority ${index + 1} your Now task`}
                  title="Make this Now"
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${microBtn}`}
                >
                  <Zap className="w-3 h-3" aria-hidden="true" />
                  <span>Now</span>
                </button>
              )}
              {onMoveUp && (
                <button
                  type="button"
                  onClick={onMoveUp}
                  aria-label={`Move priority ${index + 1} up`}
                  title="Move up (⌥↑)"
                  className={`p-1.5 rounded-md transition-colors ${microBtn}`}
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {onMoveDown && (
                <button
                  type="button"
                  onClick={onMoveDown}
                  aria-label={`Move priority ${index + 1} down`}
                  title="Move down (⌥↓)"
                  className={`p-1.5 rounded-md transition-colors ${microBtn}`}
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              {!item.done && (
                <button
                  type="button"
                  onClick={onFocusItem}
                  aria-label={`Focus on priority ${index + 1}`}
                  title="Focus mode"
                  className={`p-1.5 rounded-md transition-colors ${microBtn}`}
                >
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* 40x40 target wrapping crisp transitions.dev stroke-draw checkbox */}
          <button
            type="button"
            role="checkbox"
            aria-checked={item.done}
            disabled={!hasText}
            aria-label={
              hasText
                ? item.done
                  ? `Mark "${item.text.trim()}" incomplete`
                  : `Mark "${item.text.trim()}" complete`
                : `Priority ${index + 1} empty`
            }
            onClick={triggerToggle}
            className="t-check flex items-center justify-center w-[40px] h-[40px] -my-[4px] -mr-[10px] rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.95] transition-transform duration-100 disabled:cursor-default"
            style={{ '--check-len': '15' } as React.CSSProperties}
          >
            <span
              className={`t-check-box flex items-center justify-center rounded-[6px] border transition-all ${
                isNow ? 'w-[22px] h-[22px]' : 'w-[19px] h-[19px]'
              } ${
                !hasText
                  ? isLight
                    ? 'border-[#29241d]/22 opacity-45'
                    : 'border-[#f7f3e9]/28 opacity-45'
                  : item.done
                    ? isLight
                      ? 'bg-[#29241d] border-[#29241d] text-[#faf8f3]'
                      : 'bg-[#f4f4f1] border-[#f4f4f1] text-[#1f2429]'
                    : isNow
                      ? isLight
                        ? 'border-[#9c6216] hover:bg-[#9c6216]/10'
                        : 'border-[#efb25f] hover:bg-[#efb25f]/15'
                      : isLight
                        ? 'border-[#29241d]/48 hover:border-[#29241d] hover:bg-[#29241d]/6'
                        : 'border-[#f7f3e9]/50 hover:border-[#f7f3e9] hover:bg-white/10'
              }`}
            >
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
                <path
                  d="M3.2 8.4L6.4 11.6L12.8 4.6"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ opacity: item.done ? 1 : 0 }}
                />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}
