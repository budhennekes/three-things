import { useEffect, useRef } from 'react';
import { ExtraItem } from '../types/threeThings';
import { COMPLETION_ART_URL } from '../constants/backdrops';

interface CompletionRitualProps {
  animateReveal: boolean;
  extras: ExtraItem[];
  onAddExtra: () => void;
  onUpdateExtraText: (id: string, text: string) => void;
  onToggleExtraDone: (id: string) => void;
  onRemoveExtra: (id: string) => void;
  focusExtraId: string | null;
  onClearFocusExtra: () => void;
  isLight: boolean;
}

/**
 * Original Hermes quiet completion ending:
 * Reveals the small gouache painting (`three-to-sea.webp`) in three painted
 * bands centered above "Well done.", followed by optional "A little extra".
 */
export function CompletionRitual({
  animateReveal,
  extras,
  onAddExtra,
  onUpdateExtraText,
  onToggleExtraDone,
  onRemoveExtra,
  focusExtraId,
  onClearFocusExtra,
  isLight,
}: CompletionRitualProps) {
  const extraInputRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const hasBlankExtra = extras.some((e) => e.text.trim().length === 0);

  useEffect(() => {
    if (!focusExtraId) return;
    const el = extraInputRefs.current[focusExtraId];
    if (el) {
      el.focus();
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      onClearFocusExtra();
    }
  }, [focusExtraId, extras, onClearFocusExtra]);

  return (
    <section
      aria-label="Completion and optional extra work"
      className="mt-3 pt-3.5"
      style={{ borderTop: '1px solid var(--tt-line)' }}
    >
      {/* Centered gouache artwork + quiet ending */}
      <div className="flex flex-col items-center text-center">
        <div
          aria-hidden="true"
          className="relative w-[132px] aspect-[1040/500] select-none pointer-events-none"
        >
          {animateReveal ? (
            <>
              <img
                src={COMPLETION_ART_URL}
                alt=""
                className="ritual-band-0 absolute inset-0 w-full h-full object-contain"
              />
              <img
                src={COMPLETION_ART_URL}
                alt=""
                className="ritual-band-1 absolute inset-0 w-full h-full object-contain"
              />
              <img
                src={COMPLETION_ART_URL}
                alt=""
                className="ritual-band-2 absolute inset-0 w-full h-full object-contain"
              />
            </>
          ) : (
            <img
              src={COMPLETION_ART_URL}
              alt=""
              className="w-full h-full object-contain"
            />
          )}
        </div>

        <p
          role="status"
          className="mt-1.5 font-horizon text-[20px] leading-[1.25]"
          style={{ color: 'var(--tt-text)' }}
        >
          Well done.
        </p>
        <p className="mt-0.5 text-[11.5px]" style={{ color: 'var(--tt-muted)' }}>
          3 of 3 complete
        </p>
      </div>

      {/* Optional extras — strictly subordinate to the original three */}
      <div className="mt-2.5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h3
              className="text-[13.5px] font-semibold"
              style={{ color: 'var(--tt-text)' }}
            >
              A little extra
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--tt-muted)' }}>
              Only if you feel like it.
            </p>
          </div>

          {!hasBlankExtra && extras.length === 0 && (
            <button
              type="button"
              onClick={onAddExtra}
              className="h-9 px-2 text-[13px] font-medium hover:underline underline-offset-4 shrink-0"
              style={{ color: 'var(--tt-muted)' }}
            >
              + Add an extra
            </button>
          )}
        </div>

        {extras.length > 0 && (
          <ol className="mt-3 space-y-2" aria-label="Optional extra tasks">
            {extras.map((extra) => {
              const isBlank = extra.text.trim().length === 0;
              return (
                <li
                  key={extra.id}
                  className="flex items-start gap-3 py-2"
                  style={{ borderBottom: '1px solid var(--tt-line)' }}
                >
                  <textarea
                    ref={(el) => {
                      extraInputRefs.current[extra.id] = el;
                      if (el) {
                        el.style.height = '0px';
                        el.style.height = `${Math.max(el.scrollHeight, 28)}px`;
                      }
                    }}
                    rows={1}
                    value={extra.text}
                    onChange={(e) => {
                      onUpdateExtraText(extra.id, e.target.value);
                      e.currentTarget.style.height = '0px';
                      e.currentTarget.style.height = `${Math.max(e.currentTarget.scrollHeight, 28)}px`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && isBlank) {
                        e.preventDefault();
                        onRemoveExtra(extra.id);
                      } else if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        e.currentTarget.blur();
                      }
                    }}
                    aria-label="Extra task"
                    placeholder="One small extra…"
                    className={`priority-input flex-1 min-w-0 resize-none overflow-hidden bg-transparent outline-none text-[16px] leading-[1.5] ${
                      extra.done ? 'priority-done-text' : ''
                    }`}
                    style={{
                      color: extra.done ? 'var(--tt-muted)' : 'var(--tt-text)',
                      textDecorationColor: 'var(--tt-text)',
                    }}
                  />

                  {isBlank ? (
                    <button
                      type="button"
                      onClick={() => onRemoveExtra(extra.id)}
                      className="h-8 px-2 text-[12px] hover:underline underline-offset-4 shrink-0"
                      style={{ color: 'var(--tt-muted)' }}
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={extra.done}
                      aria-label={
                        extra.done
                          ? `Mark "${extra.text.trim()}" incomplete`
                          : `Mark "${extra.text.trim()}" complete`
                      }
                      onClick={() => onToggleExtraDone(extra.id)}
                      className="flex items-center justify-center w-8 h-8 -my-0.5 rounded-[7px] shrink-0"
                    >
                      <span
                        className={`flex items-center justify-center w-[18px] h-[18px] rounded-[4px] border transition-colors ${
                          extra.done
                            ? isLight
                              ? 'bg-[#29241d] border-[#29241d] text-[#faf8f3]'
                              : 'bg-[#f4f4f1] border-[#f4f4f1] text-[#1f2429]'
                            : isLight
                              ? 'border-[#29241d]/50 hover:border-[#29241d]'
                              : 'border-[#f7f3e9]/55 hover:border-[#f7f3e9]'
                        }`}
                      >
                        {extra.done && (
                          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3" aria-hidden="true">
                            <path
                              d="M3.2 8.4L6.4 11.6L12.8 4.6"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </span>
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {!hasBlankExtra && extras.length > 0 && (
          <button
            type="button"
            onClick={onAddExtra}
            className="mt-3 h-9 text-[13px] font-medium hover:underline underline-offset-4"
            style={{ color: 'var(--tt-muted)' }}
          >
            + Add another
          </button>
        )}
      </div>
    </section>
  );
}
