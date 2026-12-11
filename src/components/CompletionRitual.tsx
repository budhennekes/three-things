import { useEffect, useRef, useState } from 'react';
import { ExtraItem } from '../types/threeThings';
import {
  COMPLETION_STAMPS,
  CompletionStamp,
  getStampIndexForPeriod,
} from '../constants/completionArt';
import { TextSwap } from './Transitions';

interface CompletionRitualProps {
  periodSeed: string;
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

function PainterlySvgStamp({
  stampId,
  animateReveal,
}: {
  stampId: string;
  animateReveal: boolean;
}) {
  const b0 = animateReveal ? 'ritual-band-0' : '';
  const b1 = animateReveal ? 'ritual-band-1' : '';
  const b2 = animateReveal ? 'ritual-band-2' : '';

  if (stampId === 'sunlit-ridge') {
    return (
      <svg viewBox="0 0 260 125" fill="none" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="tt-sr-sky" x1="0" y1="0" x2="260" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94c6e3" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#dcebf2" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="tt-sr-mid" x1="20" y1="45" x2="240" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#86b772" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#a8d585" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="tt-sr-low" x1="15" y1="78" x2="245" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e7a64d" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#f3c575" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <g className={b0}>
          <path
            d="M22 44 C58 24, 118 22, 170 34 C205 42, 230 33, 244 41 C246 53, 236 60, 212 62 C156 66, 80 65, 26 57 C17 55, 16 48, 22 44 Z"
            fill="url(#tt-sr-sky)"
          />
          <circle cx="192" cy="30" r="11" fill="#f3c169" fillOpacity="0.92" />
        </g>
        <g className={b1}>
          <path
            d="M14 77 C64 56, 134 52, 192 67 C221 74, 240 69, 249 76 C251 87, 236 94, 206 95 C144 97, 74 96, 22 90 C12 88, 10 80, 14 77 Z"
            fill="url(#tt-sr-mid)"
          />
        </g>
        <g className={b2}>
          <path
            d="M24 103 C74 89, 148 88, 208 99 C228 103, 240 100, 244 107 C245 115, 230 119, 198 119 C138 119, 76 118, 30 114 C20 113, 19 105, 24 103 Z"
            fill="url(#tt-sr-low)"
          />
        </g>
      </svg>
    );
  }

  if (stampId === 'quiet-horizon') {
    return (
      <svg viewBox="0 0 260 125" fill="none" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="tt-qh-top" x1="20" y1="20" x2="240" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#efb25f" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f6cf8a" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="tt-qh-mid" x1="12" y1="56" x2="248" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#77b5d8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#9ed0e8" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="tt-qh-low" x1="25" y1="90" x2="235" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5d8c6a" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#88ba85" stopOpacity="0.86" />
          </linearGradient>
        </defs>
        <g className={b0}>
          <path
            d="M34 38 C86 27, 174 26, 228 36 C237 38, 238 48, 226 51 C172 56, 88 55, 36 49 C26 48, 25 40, 34 38 Z"
            fill="url(#tt-qh-top)"
          />
          <path
            d="M132 16 A12 12 0 1 0 144 30 A9.5 9.5 0 1 1 132 16 Z"
            fill="#f7e4b6"
            fillOpacity="0.92"
          />
        </g>
        <g className={b1}>
          <path
            d="M16 70 C74 61, 186 62, 244 69 C252 70, 251 82, 240 84 C182 89, 78 88, 20 82 C11 81, 10 71, 16 70 Z"
            fill="url(#tt-qh-mid)"
          />
        </g>
        <g className={b2}>
          <path
            d="M38 100 C92 94, 172 94, 224 100 C233 101, 232 112, 221 114 C168 118, 92 118, 40 112 C30 111, 30 101, 38 100 Z"
            fill="url(#tt-qh-low)"
          />
        </g>
      </svg>
    );
  }

  if (stampId === 'cairn-of-three') {
    return (
      <svg viewBox="0 0 260 125" fill="none" className="w-full h-full" aria-hidden="true">
        <g className={b0}>
          <path
            d="M104 29 C106 16, 124 12, 136 14 C150 16, 160 22, 158 32 C156 41, 142 44, 128 43 C112 42, 102 38, 104 29 Z"
            fill="#efb25f"
            fillOpacity="0.94"
          />
        </g>
        <g className={b1}>
          <path
            d="M78 63 C81 49, 108 44, 134 45 C160 46, 184 52, 183 65 C182 77, 158 80, 131 80 C102 80, 76 75, 78 63 Z"
            fill="#8ec474"
            fillOpacity="0.93"
          />
        </g>
        <g className={b2}>
          <path
            d="M52 100 C56 85, 92 81, 132 82 C172 83, 208 87, 210 101 C212 114, 176 118, 130 118 C84 118, 49 113, 52 100 Z"
            fill="#7db6d8"
            fillOpacity="0.92"
          />
        </g>
      </svg>
    );
  }

  // morning-terrace
  return (
    <svg viewBox="0 0 260 125" fill="none" className="w-full h-full" aria-hidden="true">
      <g className={b0}>
        <path
          d="M36 44 C78 18, 138 17, 184 32 C202 38, 212 45, 206 52 C200 58, 174 51, 146 47 C106 42, 66 47, 42 54 C33 56, 29 48, 36 44 Z"
          fill="#efb25f"
          fillOpacity="0.92"
        />
      </g>
      <g className={b1}>
        <path
          d="M52 75 C94 56, 158 55, 216 68 C227 71, 229 81, 218 84 C172 90, 108 88, 58 84 C47 83, 45 78, 52 75 Z"
          fill="#8cc777"
          fillOpacity="0.92"
        />
      </g>
      <g className={b2}>
        <path
          d="M28 103 C82 91, 162 92, 232 101 C242 103, 241 114, 228 115 C166 119, 86 119, 34 114 C23 113, 21 105, 28 103 Z"
          fill="#80badc"
          fillOpacity="0.92"
        />
      </g>
    </svg>
  );
}

/**
 * Quiet completion ending:
 * Reveals one of five painterly three-band vignettes centered above the
 * completion note, followed by optional "A little extra".
 */
export function CompletionRitual({
  periodSeed,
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

  const defaultIndex = getStampIndexForPeriod(periodSeed);
  const [stampOffset, setStampOffset] = useState(0);
  const [staggerShown, setStaggerShown] = useState(!animateReveal);

  useEffect(() => {
    setStampOffset(0);
  }, [periodSeed]);

  useEffect(() => {
    if (!animateReveal) {
      setStaggerShown(true);
      return;
    }
    setStaggerShown(false);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setStaggerShown(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [animateReveal, periodSeed]);

  const activeStampIndex = (defaultIndex + stampOffset) % COMPLETION_STAMPS.length;
  const stamp: CompletionStamp = COMPLETION_STAMPS[activeStampIndex];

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
      {/* Centered painterly artwork + quiet ending */}
      <div className="flex flex-col items-center text-center">
        <button
          type="button"
          onClick={() => setStampOffset((prev) => (prev + 1) % COMPLETION_STAMPS.length)}
          title={`${stamp.title} (${activeStampIndex + 1} of ${COMPLETION_STAMPS.length}) — click for next painting`}
          aria-label={`Completion artwork: ${stamp.title}. Click to view another painting.`}
          className="group relative w-[132px] aspect-[1040/500] select-none rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.99]"
        >
          {stamp.kind === 'image' && stamp.imageUrl ? (
            animateReveal && stampOffset === 0 ? (
              <>
                <img
                  src={stamp.imageUrl}
                  alt=""
                  className="ritual-band-0 absolute inset-0 w-full h-full object-contain"
                />
                <img
                  src={stamp.imageUrl}
                  alt=""
                  className="ritual-band-1 absolute inset-0 w-full h-full object-contain"
                />
                <img
                  src={stamp.imageUrl}
                  alt=""
                  className="ritual-band-2 absolute inset-0 w-full h-full object-contain"
                />
              </>
            ) : (
              <img
                src={stamp.imageUrl}
                alt=""
                className="w-full h-full object-contain"
              />
            )
          ) : (
            <PainterlySvgStamp
              stampId={stamp.id}
              animateReveal={animateReveal && stampOffset === 0}
            />
          )}
        </button>

        <div className={`t-stagger mt-1.5 ${staggerShown ? 'is-shown' : ''}`}>
          <p
            role="status"
            className="t-stagger-line t-stagger-line--1 font-horizon text-[20px] leading-[1.25]"
            style={{ color: 'var(--tt-text)' }}
          >
            <TextSwap text={stamp.headline} />
          </p>
          <p
            className="t-stagger-line t-stagger-line--2 mt-0.5 text-[11.5px]"
            style={{ color: 'var(--tt-muted)' }}
          >
            3 of 3 complete · <TextSwap text={stamp.title} />
          </p>
        </div>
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
