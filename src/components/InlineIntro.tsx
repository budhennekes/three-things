import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BACKDROPS } from '../constants/backdrops';
import { BackdropId } from '../types/threeThings';
import { TextSwap } from './Transitions';

interface InlineIntroProps {
  step: 1 | 2;
  activeBackdropId: BackdropId;
  onSelectBackdrop: (id: BackdropId) => void;
  onNext: () => void;
  onBack: () => void;
  onCommitFirstPriority: (text: string) => void;
  onSkip: () => void;
  isLight: boolean;
}

const STARTER_BACKDROPS: BackdropId[] = ['horizon', 'summer-meadow', 'cobalt-glow', 'paper'];

/**
 * Interactive 20-second first-run welcome powered by transitions.dev Page side-by-side (08):
 * - Step 1: Pick a backdrop live in 1 click (instant ownership + feel).
 * - Step 2: Write your first priority right there (Do, Don't Show + Endowed Progress).
 * - Smooth 8px + 3px blur slide between Step 1 and Step 2.
 */
export function InlineIntro({
  step,
  activeBackdropId,
  onSelectBackdrop,
  onNext,
  onBack,
  onCommitFirstPriority,
  onSkip,
  isLight,
}: InlineIntroProps) {
  const [firstTask, setFirstTask] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (step === 2) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(id);
    }
  }, [step]);

  const starterDefs = STARTER_BACKDROPS.map(
    (id) => BACKDROPS.find((b) => b.id === id) ?? BACKDROPS[0]
  );

  const primaryBtnClass = isLight
    ? 'bg-[#29241d] text-[#faf8f3] hover:bg-[#191611]'
    : 'bg-[#f4f4f1] text-[#24282e] hover:bg-white';

  const handleSubmitFirst = () => {
    const cleaned = firstTask.trim();
    if (cleaned) {
      onCommitFirstPriority(cleaned);
    } else {
      onSkip();
    }
  };

  return (
    <section
      aria-labelledby="welcome-title"
      className="py-3.5 mb-2"
      style={{ borderBottom: '1px solid var(--tt-line)' }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="welcome-title"
          className="font-horizon text-[26px] sm:text-[30px] font-normal leading-[1.18] tracking-[-0.035em]"
          style={{ color: 'var(--tt-text)' }}
        >
          <TextSwap
            text={
              step === 1
                ? 'Three things. Not everything.'
                : 'What’s one thing worth finishing today?'
            }
          />
        </h2>
        <span
          className="font-mono-num text-[11.5px] shrink-0"
          style={{ color: 'var(--tt-muted)' }}
          aria-live="polite"
        >
          {step} / 2
        </span>
      </div>

      {/* transitions.dev 08 · Page side-by-side (stacked in one CSS Grid cell for zero clipping) */}
      <div className="t-page-slide grid" data-page={String(step)}>
        <div
          className="t-page col-start-1 row-start-1"
          data-page-id="1"
          aria-hidden={step !== 1}
        >
          <p
            className="mt-2 max-w-[52ch] text-[14px] leading-[1.55]"
            style={{ color: 'var(--tt-muted)' }}
          >
            Pick a backdrop that feels calm to look at—you can switch between 15 scenes anytime.
          </p>

          <div
            role="radiogroup"
            aria-label="Choose a starting backdrop"
            className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5"
          >
            {starterDefs.map((b) => {
              const selected = b.id === activeBackdropId;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={step === 1 ? 0 : -1}
                  onClick={() => onSelectBackdrop(b.id)}
                  className={`group relative overflow-hidden rounded-[10px] text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    selected
                      ? isLight
                        ? 'ring-2 ring-[#29241d]'
                        : 'ring-2 ring-[#f7f3e9]'
                      : isLight
                        ? 'ring-1 ring-[#29241d]/18 hover:ring-[#29241d]/45'
                        : 'ring-1 ring-[#f7f3e9]/20 hover:ring-[#f7f3e9]/50'
                  }`}
                >
                  <div
                    className="relative h-[58px] w-full overflow-hidden"
                    style={{ backgroundColor: b.baseColor }}
                  >
                    {b.thumbUrl && (
                      <img
                        src={b.thumbUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        style={{ objectPosition: b.position }}
                      />
                    )}
                    <div
                      className="absolute inset-0"
                      style={{
                        background: b.isLight
                          ? 'linear-gradient(180deg, rgba(255,255,255,0) 40%, rgba(244,242,235,0.75) 100%)'
                          : 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.62) 100%)',
                      }}
                    />
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#f4f4f1] text-[#1f2429] shadow"
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className="absolute bottom-1.5 left-2 text-[11.5px] font-medium"
                      style={{ color: b.isLight ? '#1f231e' : '#f7f4ec' }}
                    >
                      {b.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              tabIndex={step === 1 ? 0 : -1}
              onClick={onNext}
              className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-[8px] text-[13px] font-semibold transition-colors ${primaryBtnClass}`}
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              tabIndex={step === 1 ? 0 : -1}
              onClick={onSkip}
              className="h-9 px-2 text-[13px] hover:underline underline-offset-4"
              style={{ color: 'var(--tt-muted)' }}
            >
              Skip
            </button>
          </div>
        </div>

        <div
          className="t-page col-start-1 row-start-1"
          data-page-id="2"
          aria-hidden={step !== 2}
        >
          <p
            className="mt-2 max-w-[52ch] text-[14px] leading-[1.55]"
            style={{ color: 'var(--tt-muted)' }}
          >
            Drop one real priority below and hit Enter—you’ll start your day already 1/3 underway.
          </p>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2.5">
            <input
              ref={inputRef}
              type="text"
              tabIndex={step === 2 ? 0 : -1}
              value={firstTask}
              onChange={(e) => setFirstTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmitFirst();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onSkip();
                }
              }}
              placeholder="e.g. Finish the draft before lunch"
              aria-label="Your first priority for today"
              className={`flex-1 h-10 rounded-[9px] px-3.5 text-[15px] outline-none border transition-colors ${
                isLight
                  ? 'bg-[#faf8f3]/80 border-[#29241d]/22 text-[#29241d] placeholder:text-[#29241d]/45 focus:border-[#29241d]/65'
                  : 'bg-[#121820]/55 border-[#f7f3e9]/24 text-[#f7f3e9] placeholder:text-[#f7f3e9]/45 focus:border-[#f7f3e9]/65'
              }`}
            />

            <button
              type="button"
              tabIndex={step === 2 ? 0 : -1}
              onClick={handleSubmitFirst}
              className={`inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[9px] text-[13px] font-semibold shrink-0 transition-colors ${primaryBtnClass}`}
            >
              <span>Start today</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center gap-4">
            <button
              type="button"
              tabIndex={step === 2 ? 0 : -1}
              onClick={onBack}
              className="h-8 text-[12.5px] font-medium hover:underline underline-offset-4"
              style={{ color: 'var(--tt-muted)' }}
            >
              ← Back
            </button>
            <button
              type="button"
              tabIndex={step === 2 ? 0 : -1}
              onClick={onSkip}
              className="h-8 text-[12.5px] hover:underline underline-offset-4"
              style={{ color: 'var(--tt-muted)' }}
            >
              Skip
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
