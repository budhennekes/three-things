import { useEffect, useRef } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Space, ThreeItems } from '../types/threeThings';

interface FocusViewProps {
  space: Space;
  periodLabel: string;
  items: ThreeItems;
  focusedIndex: 0 | 1 | 2;
  onSelectIndex: (index: 0 | 1 | 2) => void;
  onToggleDone: (index: 0 | 1 | 2) => void;
  onChangeText: (index: 0 | 1 | 2, text: string) => void;
  onExitFocus: () => void;
  isLight: boolean;
}

/**
 * Pure single-priority Focus mode (no Pomodoro timer clutter):
 * Enlarged InterVariable writing directly over the photograph,
 * Mark done / Undo, deliberate Next unfinished navigation, and Prev / Next.
 */
export function FocusView({
  space,
  periodLabel,
  items,
  focusedIndex,
  onSelectIndex,
  onToggleDone,
  onChangeText,
  onExitFocus,
  isLight,
}: FocusViewProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const activeItem = items[focusedIndex];
  const hasText = activeItem.text.trim().length > 0;

  const nextUnfinishedIndex = ([0, 1, 2] as const).find(
    (offset) => {
      const candidate = ((focusedIndex + offset + 1) % 3) as 0 | 1 | 2;
      return candidate !== focusedIndex && items[candidate].text.trim().length > 0 && !items[candidate].done;
    }
  );
  const nextUnfinishedTarget =
    nextUnfinishedIndex !== undefined
      ? (((focusedIndex + nextUnfinishedIndex + 1) % 3) as 0 | 1 | 2)
      : null;

  const allComplete = items.every((i) => i.text.trim().length > 0 && i.done);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    let rafId = 0;
    const resize = () => {
      el.style.height = '0px';
      el.style.height = `${Math.max(el.scrollHeight, 56)}px`;
    };
    const scheduleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(resize);
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleResize) : null;
    ro?.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [activeItem.text, focusedIndex]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === 'TEXTAREA' || target?.tagName === 'INPUT';
      if (!inInput && e.key === 'ArrowLeft' && focusedIndex > 0) {
        e.preventDefault();
        onSelectIndex((focusedIndex - 1) as 0 | 1 | 2);
      } else if (!inInput && e.key === 'ArrowRight' && focusedIndex < 2) {
        e.preventDefault();
        onSelectIndex((focusedIndex + 1) as 0 | 1 | 2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedIndex, onSelectIndex]);

  return (
    <section
      aria-label="Focus mode"
      className="mx-auto flex w-full max-w-[780px] flex-1 flex-col justify-center px-6 sm:px-10 py-8"
    >
      {/* Top quiet context line */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--tt-muted)' }}>
          <span className="font-medium">{space === 'personal' ? 'Personal' : 'Work'}</span>
          <span aria-hidden="true">·</span>
          <span>{periodLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">0{focusedIndex + 1}</span>
        </div>

        <button
          type="button"
          onClick={onExitFocus}
          className="tt-hover inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[8px] text-[13px] font-medium transition-colors"
          style={{ color: 'var(--tt-text)' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All three</span>
        </button>
      </div>

      {/* Single enlarged priority directly over the scene */}
      <div className="mt-8 sm:mt-10 flex items-start gap-4">
        <span
          aria-hidden="true"
          className="font-mono-num pt-2.5 text-[13px] select-none shrink-0"
          style={{ color: 'var(--tt-muted)' }}
        >
          0{focusedIndex + 1}
        </span>
        <textarea
          ref={textareaRef}
          rows={1}
          value={activeItem.text}
          onChange={(e) => onChangeText(focusedIndex, e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && hasText) {
              e.preventDefault();
              onToggleDone(focusedIndex);
            }
          }}
          aria-label={`Priority ${focusedIndex + 1}`}
          placeholder={`Priority ${focusedIndex + 1}`}
          className={`priority-input flex-1 min-w-0 resize-none overflow-hidden bg-transparent outline-none text-[30px] sm:text-[38px] font-[430] leading-[1.32] tracking-[-0.03em] ${
            activeItem.done ? 'priority-done-text' : ''
          }`}
          style={{
            color: activeItem.done ? 'var(--tt-muted)' : 'var(--tt-text)',
            caretColor: 'var(--tt-text)',
            textDecorationColor: 'var(--tt-text)',
          }}
        />
      </div>

      {/* Mark done / Undo */}
      <div className="mt-7 pl-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={!hasText}
          onClick={() => onToggleDone(focusedIndex)}
          className={`inline-flex items-center gap-2 h-10 px-4 rounded-[10px] text-[13.5px] font-medium transition-colors disabled:opacity-40 disabled:cursor-default ${
            activeItem.done
              ? isLight
                ? 'bg-[#29241d]/10 text-[#29241d] hover:bg-[#29241d]/16'
                : 'bg-white/14 text-white hover:bg-white/22'
              : isLight
                ? 'bg-[#30343a] text-[#fafaf8] hover:bg-[#1e2227]'
                : 'bg-[#f4f4f1] text-[#24282e] hover:bg-white shadow-[0_2px_10px_rgba(0,0,0,0.22)]'
          }`}
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>{activeItem.done ? 'Undo' : 'Mark done'}</span>
        </button>

        {hasText && (
          <span className="keyboard-hint font-mono-num text-[11px]" style={{ color: 'var(--tt-muted)' }}>
            ⌘Enter
          </span>
        )}
      </div>

      {/* Bottom priority navigation */}
      <nav
        aria-label="Priority navigation"
        className="mt-10 pt-4 flex items-center justify-between gap-4"
        style={{ borderTop: '1px solid var(--tt-line)' }}
      >
        <div className="flex items-center gap-3">
          {allComplete ? (
            <span className="text-[12.5px]" style={{ color: 'var(--tt-muted)' }}>
              All three complete
            </span>
          ) : nextUnfinishedTarget !== null ? (
            <button
              type="button"
              onClick={() => onSelectIndex(nextUnfinishedTarget)}
              className="h-9 text-[12.5px] font-medium underline underline-offset-4"
              style={{ color: 'var(--tt-text)' }}
            >
              Next unfinished
            </button>
          ) : (
            <span />
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={focusedIndex === 0}
            onClick={() => onSelectIndex((focusedIndex - 1) as 0 | 1 | 2)}
            aria-label="Previous priority"
            className="tt-hover inline-flex items-center justify-center w-9 h-9 rounded-[8px] disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
            style={{ color: 'var(--tt-text)' }}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <span
            className="font-mono-num min-w-[42px] text-center text-[12px]"
            style={{ color: 'var(--tt-muted)' }}
            aria-live="polite"
          >
            {focusedIndex + 1} / 3
          </span>

          <button
            type="button"
            disabled={focusedIndex === 2}
            onClick={() => onSelectIndex((focusedIndex + 1) as 0 | 1 | 2)}
            aria-label="Next priority"
            className="tt-hover inline-flex items-center justify-center w-9 h-9 rounded-[8px] disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
            style={{ color: 'var(--tt-text)' }}
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </section>
  );
}
