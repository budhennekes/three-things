import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Crosshair } from 'lucide-react';
import { PriorityItem } from '../types/threeThings';

interface PriorityRowProps {
  index: 0 | 1 | 2;
  item: PriorityItem;
  onChangeText: (text: string) => void;
  onToggleDone: () => void;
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
  onChangeText,
  onToggleDone,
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
  const [justChecked, setJustChecked] = useState(false);
  const hasText = item.text.trim().length > 0;
  const displayIndex = `0${index + 1}`;

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    let rafId = 0;
    const resize = () => {
      el.style.height = '0px';
      el.style.height = `${Math.max(el.scrollHeight, 32)}px`;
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
  }, [item.text]);

  const setRefs = (el: HTMLTextAreaElement | null) => {
    localRef.current = el;
    inputRef(el);
  };

  const triggerToggle = () => {
    if (!hasText) return;
    if (!item.done) {
      setJustChecked(true);
      window.setTimeout(() => setJustChecked(false), 320);
    }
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
    ? 'text-[#29241d]/55 hover:text-[#29241d] hover:bg-[#29241d]/10'
    : 'text-[#f7f3e9]/65 hover:text-[#f7f3e9] hover:bg-white/15';

  return (
    <li
      className={`group relative flex items-start gap-4 ${
        condensed ? 'py-[9px] sm:py-[10px]' : 'py-[18px] sm:py-[21px]'
      } ${justChecked ? 'just-checked' : ''}`}
      style={{
        borderBottom: isLast ? 'none' : '1px solid var(--tt-line)',
      }}
    >
      {/* Unboxed monospace index label */}
      <span
        aria-hidden="true"
        className="font-mono-num w-6 pt-[6px] text-[12px] leading-[1.5] select-none shrink-0 transition-opacity"
        style={{
          color: 'var(--tt-muted)',
          opacity: item.done ? 0.5 : 0.82,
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
          aria-label={`Priority ${index + 1}`}
          placeholder={`Priority ${index + 1}`}
          className={`priority-input block w-full resize-none overflow-hidden bg-transparent outline-none text-[20px] sm:text-[23px] font-[430] leading-[1.48] tracking-[-0.02em] pb-[2px] ${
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
      <div className="relative flex items-center shrink-0">
        {hasText && (
          <div
            className={`hidden sm:flex items-center gap-0.5 mr-1.5 rounded-[9px] px-1 py-0.5 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity duration-120 ${
              isLight
                ? 'bg-[#f5efe3]/92 ring-1 ring-[#29241d]/12 shadow-xs'
                : 'bg-[#1c222a]/85 ring-1 ring-white/14 shadow-sm backdrop-blur-md'
            }`}
          >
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

        {/* 40x40 target wrapping crisp 20x20 square checkbox */}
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
          className="flex items-center justify-center w-[40px] h-[40px] -my-[2px] -mr-[10px] rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.95] transition-transform duration-100 disabled:cursor-default"
        >
          <span
            className={`flex items-center justify-center w-[20px] h-[20px] rounded-[5px] border transition-colors duration-120 ${
              !hasText
                ? isLight
                  ? 'border-[#29241d]/22 opacity-45'
                  : 'border-[#f7f3e9]/28 opacity-45'
                : item.done
                  ? isLight
                    ? 'bg-[#29241d] border-[#29241d] text-[#faf8f3]'
                    : 'bg-[#f4f4f1] border-[#f4f4f1] text-[#1f2429]'
                  : isLight
                    ? 'border-[#29241d]/55 hover:border-[#29241d] hover:bg-[#29241d]/6'
                    : 'border-[#f7f3e9]/60 hover:border-[#f7f3e9] hover:bg-white/10'
            }`}
          >
            {item.done && (
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
                <path
                  className="check-draw-path"
                  d="M3.2 8.4L6.4 11.6L12.8 4.6"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        </button>
      </div>
    </li>
  );
}
