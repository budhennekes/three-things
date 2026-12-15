import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { BACKDROPS } from '../constants/backdrops';
import { BackdropId } from '../types/threeThings';
import { AppLogo } from './AppLogo';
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
  isMacElectron: boolean;
}

const STARTER_BACKDROPS: BackdropId[] = ['horizon', 'summer-meadow', 'cobalt-glow', 'paper'];

/**
 * Focused, full-screen 2-step first-run onboarding:
 * Hides all secondary workspace chrome so first load feels calm and unmistakable.
 * - Step 1: Pick a backdrop live in 1 click (instant visual ownership).
 * - Step 2: Name your single NOW priority (Do, Don't Show + Endowed Progress).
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
  isMacElectron,
}: InlineIntroProps) {
  const [firstTask, setFirstTask] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (step === 2) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(id);
    }
  }, [step]);

  // Allow Enter to advance cleanly from Step 1 when not focused on a button
  useEffect(() => {
    if (step !== 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, onNext, onSkip]);

  const starterDefs = STARTER_BACKDROPS.map(
    (id) => BACKDROPS.find((b) => b.id === id) ?? BACKDROPS[0]
  );

  const primaryBtnClass = isLight
    ? 'bg-[#29241d] text-[#faf8f3] hover:bg-[#191611] shadow-[0_6px_20px_rgba(41,36,29,0.18)]'
    : 'bg-[#f4f4f1] text-[#24282e] hover:bg-white shadow-[0_6px_22px_rgba(0,0,0,0.28)]';

  const handleSubmitFirst = () => {
    const cleaned = firstTask.trim();
    if (cleaned) {
      onCommitFirstPriority(cleaned);
    } else {
      onSkip();
    }
  };

  return (
    <div className="relative z-20 flex flex-1 flex-col h-full w-full overflow-hidden">
      {/* Minimal draggable onboarding header: brand + step count + Skip */}
      <header
        className={`app-drag flex items-center justify-between gap-3 h-[52px] shrink-0 pr-5 ${
          isMacElectron ? 'pl-[84px]' : 'pl-6'
        }`}
      >
        <div className="flex items-center gap-2.5 select-none">
          <AppLogo isLight={isLight} size={26} />
          <span
            className="text-[13px] font-medium tracking-[-0.01em]"
            style={{ color: 'var(--tt-text)' }}
          >
            In Threes
          </span>
        </div>

        <div className="app-no-drag flex items-center gap-4">
          {/* Quiet 2-dot progress indicator */}
          <div className="flex items-center gap-1.5" aria-label={`Step ${step} of 2`}>
            <span
              className="h-1.5 rounded-full transition-all duration-200"
              style={{
                width: step === 1 ? '18px' : '6px',
                backgroundColor: step === 1 ? '#efb25f' : 'var(--tt-muted)',
                opacity: step === 1 ? 1 : 0.45,
              }}
            />
            <span
              className="h-1.5 rounded-full transition-all duration-200"
              style={{
                width: step === 2 ? '18px' : '6px',
                backgroundColor: step === 2 ? '#efb25f' : 'var(--tt-muted)',
                opacity: step === 2 ? 1 : 0.45,
              }}
            />
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="h-8 px-2 text-[12.5px] font-medium hover:underline underline-offset-4 transition-opacity opacity-75 hover:opacity-100"
            style={{ color: 'var(--tt-muted)' }}
          >
            Skip
          </button>
        </div>
      </header>

      {/* Vertically centered single-focus onboarding stage */}
      <main className="flex flex-1 items-center justify-center overflow-y-auto px-6 sm:px-10 pb-12">
        <section aria-labelledby="welcome-title" className="w-full max-w-[540px]">
          <div className="flex items-center gap-2 mb-3">
            <span
              aria-hidden="true"
              className="inline-block w-2 h-2 rounded-full bg-[#efb25f]"
            />
            <span
              className="font-mono-num text-[11px] uppercase tracking-[0.14em]"
              style={{ color: 'var(--tt-muted)' }}
            >
              <TextSwap text={step === 1 ? 'Step 1 of 2 · Your space' : 'Step 2 of 2 · Start with now'} />
            </span>
          </div>

          <h1
            id="welcome-title"
            className="font-horizon text-[32px] sm:text-[42px] font-normal leading-[1.12] tracking-[-0.035em]"
            style={{ color: 'var(--tt-text)' }}
          >
            <TextSwap
              text={
                step === 1
                  ? 'Three things. Not everything.'
                  : 'What matters most right now?'
              }
            />
          </h1>

          {/* transitions.dev 08 · Page side-by-side */}
          <div className="t-page-slide grid mt-3" data-page={String(step)}>
            <div
              className="t-page col-start-1 row-start-1"
              data-page-id="1"
              aria-hidden={step !== 1}
            >
              <p
                className="max-w-[46ch] text-[15px] leading-[1.58]"
                style={{ color: 'var(--tt-muted)' }}
              >
                Pick a backdrop that feels calm to look at. You can switch between 15 scenes anytime from the bottom bar.
              </p>

              <div
                role="radiogroup"
                aria-label="Choose a starting backdrop"
                className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3"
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
                      className={`group relative overflow-hidden rounded-[12px] text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 ${
                        selected
                          ? isLight
                            ? 'ring-2 ring-[#29241d] scale-[1.02]'
                            : 'ring-2 ring-[#f7f3e9] scale-[1.02]'
                          : isLight
                            ? 'ring-1 ring-[#29241d]/18 hover:ring-[#29241d]/50'
                            : 'ring-1 ring-[#f7f3e9]/22 hover:ring-[#f7f3e9]/55'
                      }`}
                    >
                      <div
                        className="relative h-[76px] w-full overflow-hidden"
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
                              ? 'linear-gradient(180deg, rgba(255,255,255,0) 35%, rgba(244,242,235,0.82) 100%)'
                              : 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.68) 100%)',
                          }}
                        />
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#f4f4f1] text-[#1f2429] shadow"
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        )}
                        <span
                          className="absolute bottom-2 left-2.5 text-[12px] font-medium"
                          style={{ color: b.isLight ? '#1f231e' : '#f7f4ec' }}
                        >
                          {b.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex items-center gap-4">
                <button
                  type="button"
                  tabIndex={step === 1 ? 0 : -1}
                  onClick={onNext}
                  className={`inline-flex items-center gap-2 h-10 px-5 rounded-[10px] text-[13.5px] font-semibold transition-all ${primaryBtnClass}`}
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <span
                  className="keyboard-hint font-mono-num text-[11.5px] opacity-65"
                  style={{ color: 'var(--tt-muted)' }}
                >
                  Press Enter ↵
                </span>
              </div>
            </div>

            <div
              className="t-page col-start-1 row-start-1"
              data-page-id="2"
              aria-hidden={step !== 2}
            >
              <p
                className="max-w-[46ch] text-[15px] leading-[1.58]"
                style={{ color: 'var(--tt-muted)' }}
              >
                Write one priority to put in focus first. You can add two more—or keep it at one—on the next screen.
              </p>

              <div className="mt-6">
                <div
                  className="pb-2.5 transition-colors"
                  style={{ borderBottom: '1.5px solid var(--tt-line)' }}
                >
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
                    className="priority-input block w-full bg-transparent outline-none text-[22px] sm:text-[26px] font-[480] leading-[1.35] tracking-[-0.024em]"
                    style={{
                      color: 'var(--tt-text)',
                      caretColor: 'var(--tt-text)',
                    }}
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    tabIndex={step === 2 ? 0 : -1}
                    onClick={handleSubmitFirst}
                    className={`inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[10px] text-[13.5px] font-semibold shrink-0 transition-all ${primaryBtnClass}`}
                  >
                    <span>{firstTask.trim() ? 'Start with this' : 'Start blank'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    tabIndex={step === 2 ? 0 : -1}
                    onClick={onBack}
                    className="inline-flex items-center gap-1.5 h-10 px-3 text-[13px] font-medium hover:underline underline-offset-4"
                    style={{ color: 'var(--tt-muted)' }}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
