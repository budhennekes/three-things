import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Palette, Volume2, VolumeX } from 'lucide-react';
import { BACKDROPS } from '../constants/backdrops';
import { BackdropId } from '../types/threeThings';
import {
  playCheckTone,
  playLaunchBloom,
  playSceneSwatchTone,
  playStepAdvanceTone,
  playWelcomeChord,
} from '../utils/sound';
import { AppLogo } from './AppLogo';
import { TextSwap } from './Transitions';

export type OnboardingStep = 1 | 2 | 3;

interface InlineIntroProps {
  step: OnboardingStep;
  activeBackdropId: BackdropId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectBackdrop: (id: BackdropId) => void;
  onStepChange: (step: OnboardingStep) => void;
  onCommitFirstPriority: (text: string) => void;
  onSkip: () => void;
  isLight: boolean;
  isMacElectron: boolean;
}

const STARTER_BACKDROPS: BackdropId[] = ['horizon', 'summer-meadow', 'cobalt-glow', 'paper'];
const PROMPT_CHIPS = ['Finish one key draft', 'Clear my inbox', 'Take a walk before sunset'];

function AnimatedBrandMark({ isLight }: { isLight: boolean }) {
  const colors = isLight
    ? ['#914916', '#256338', '#285f8a']
    : ['#efb25f', '#9ad776', '#8ac5e8'];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-[11px] border ${
        isLight
          ? 'bg-[#f5eddd]/95 border-[#d8cdbb] shadow-[0_6px_18px_rgba(41,36,29,0.12)]'
          : 'bg-[#2a2f36]/90 border-white/16 shadow-[0_8px_24px_rgba(0,0,0,0.34)] backdrop-blur-md'
      }`}
      style={{ width: 42, height: 39, padding: 6 }}
    >
      <svg viewBox="0 0 32 28" fill="none" className="w-full h-full">
        <path
          d="M3 5H29"
          stroke={colors[0]}
          strokeWidth="4.6"
          strokeLinecap="round"
          className="t-brand-bar"
          style={{ '--bar-i': 0 } as React.CSSProperties}
        />
        <path
          d="M3 14H29"
          stroke={colors[1]}
          strokeWidth="4.6"
          strokeLinecap="round"
          className="t-brand-bar"
          style={{ '--bar-i': 1 } as React.CSSProperties}
        />
        <path
          d="M3 23H29"
          stroke={colors[2]}
          strokeWidth="4.6"
          strokeLinecap="round"
          className="t-brand-bar"
          style={{ '--bar-i': 2 } as React.CSSProperties}
        />
      </svg>
    </span>
  );
}

/**
 * Thoughtful, tactile 3-step first-run onboarding ritual:
 * - Step 1: Animated 3-bar brush-stroke arrival + live musical backdrop picker.
 * - Step 2: 10-second interactive visual micro-tour (try checking off NOW → UP NEXT,
 *           see Live Activity Mini HUD, and Menu Bar / quick scenes).
 * - Step 3: Name your real NOW priority and glide smoothly into your day with a sunlit bloom.
 */
export function InlineIntro({
  step,
  activeBackdropId,
  soundEnabled,
  onToggleSound,
  onSelectBackdrop,
  onStepChange,
  onCommitFirstPriority,
  onSkip,
  isLight,
  isMacElectron,
}: InlineIntroProps) {
  const [firstTask, setFirstTask] = useState('');
  const [demoFirstDone, setDemoFirstDone] = useState(false);
  const [exiting, setExiting] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const welcomePlayedRef = useRef(false);

  // Play gentle sunlit welcome chord on arrival (only if AudioContext is unlocked)
  useEffect(() => {
    if (welcomePlayedRef.current || !soundEnabled) return;
    const timer = window.setTimeout(() => {
      if (playWelcomeChord(soundEnabled)) {
        welcomePlayedRef.current = true;
      }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [soundEnabled]);

  useEffect(() => {
    if (step === 3) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 160);
      return () => window.clearTimeout(id);
    }
  }, [step]);

  const goStep = (next: OnboardingStep) => {
    if (next > step) {
      playStepAdvanceTone(soundEnabled);
    }
    onStepChange(next);
  };

  const finishWithExit = (commitText: string | null) => {
    if (exiting) return;
    setExiting(true);
    if (commitText !== null) {
      playLaunchBloom(soundEnabled);
    }
    window.setTimeout(() => {
      if (commitText !== null && commitText.trim().length > 0) {
        onCommitFirstPriority(commitText.trim());
      } else {
        onSkip();
      }
    }, 240);
  };

  // Allow Enter to advance cleanly on Steps 1 & 2, Escape to skip anytime
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finishWithExit(null);
        return;
      }
      if (
        e.key === 'Enter' &&
        (step === 1 || step === 2) &&
        document.activeElement?.tagName !== 'BUTTON' &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        e.preventDefault();
        goStep(step === 1 ? 2 : 3);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, soundEnabled, exiting]);

  const starterDefs = STARTER_BACKDROPS.map(
    (id) => BACKDROPS.find((b) => b.id === id) ?? BACKDROPS[0]
  );

  const primaryBtnClass = isLight
    ? 'bg-[#29241d] text-[#faf8f3] hover:bg-[#191611] shadow-[0_6px_20px_rgba(41,36,29,0.18)]'
    : 'bg-[#f4f4f1] text-[#24282e] hover:bg-white shadow-[0_6px_22px_rgba(0,0,0,0.28)]';

  const cardSurfaceClass = isLight
    ? 'bg-[#faf7f0]/72 border border-[#29241d]/12 text-[#29241d] backdrop-blur-xl shadow-[0_8px_24px_rgba(41,36,29,0.08)]'
    : 'bg-[#12171f]/68 border border-white/[0.14] text-[#f7f4ec] backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.3)]';

  const nowAccent = isLight ? '#9c6216' : '#efb25f';
  const liveAccent = isLight ? '#256338' : '#9ad776';
  const menuAccent = isLight ? '#285f8a' : '#8ac5e8';
  const miniRowClass = isLight
    ? 'bg-[#29241d]/[0.05] border border-[#29241d]/12'
    : 'bg-white/[0.06] border border-white/[0.1]';

  const eyebrowLabel =
    step === 1
      ? 'Step 1 of 3 · Make it yours'
      : step === 2
        ? 'Step 2 of 3 · How it flows'
        : 'Step 3 of 3 · Start with now';

  const headlineLabel =
    step === 1
      ? 'Three things. Not everything.'
      : step === 2
        ? 'One task now. Two waiting quietly.'
        : 'What matters most right now?';

  return (
    <div
      className={`t-ob-stage relative z-20 flex flex-1 flex-col h-full w-full overflow-hidden ${
        exiting ? 'is-exiting' : ''
      }`}
    >
      {/* Minimal draggable onboarding header: brand + sound toggle + 3-step indicator + Skip */}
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

        <div className="app-no-drag flex items-center gap-3.5">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute onboarding & completion chimes' : 'Enable quiet acoustic chimes'}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors hover:bg-white/10"
            style={{ color: 'var(--tt-muted)' }}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-65" aria-hidden="true" />
            )}
          </button>

          {/* 3-step warm progress dots */}
          <div className="flex items-center gap-1.5" aria-label={`Step ${step} of 3`}>
            {([1, 2, 3] as OnboardingStep[]).map((n) => {
              const active = step === n;
              const passed = step > n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => goStep(n)}
                  aria-label={`Go to step ${n}`}
                  className="h-1.5 rounded-full transition-all duration-200"
                  style={{
                    width: active ? '20px' : '6px',
                    backgroundColor: active
                      ? '#efb25f'
                      : passed
                        ? '#9ad776'
                        : 'var(--tt-muted)',
                    opacity: active ? 1 : passed ? 0.85 : 0.4,
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => finishWithExit(null)}
            className="h-8 px-2 text-[12.5px] font-medium hover:underline underline-offset-4 transition-opacity opacity-75 hover:opacity-100"
            style={{ color: 'var(--tt-muted)' }}
          >
            Skip
          </button>
        </div>
      </header>

      {/* Vertically centered single-focus onboarding stage */}
      <main className="flex flex-1 items-center justify-center overflow-y-auto px-6 sm:px-10 pb-10">
        <section
          aria-labelledby="welcome-title"
          className={`w-full transition-[max-width] duration-300 ${
            step === 2 ? 'max-w-[680px]' : 'max-w-[560px]'
          }`}
        >
          {/* Animated 3-bar brush mark on Step 1 */}
          <div className="t-ob-rise mb-4" style={{ '--i': 0 } as React.CSSProperties}>
            <AnimatedBrandMark isLight={isLight} />
          </div>

          <div
            className="t-ob-rise flex items-center gap-2 mb-2.5"
            style={{ '--i': 1 } as React.CSSProperties}
          >
            <span
              aria-hidden="true"
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: nowAccent }}
            />
            <span
              className="font-mono-num text-[11px] uppercase tracking-[0.14em]"
              style={{ color: 'var(--tt-muted)' }}
            >
              <TextSwap text={eyebrowLabel} />
            </span>
          </div>

          <h1
            id="welcome-title"
            className="t-ob-rise font-horizon text-[32px] sm:text-[42px] font-normal leading-[1.12] tracking-[-0.035em]"
            style={{ color: 'var(--tt-text)', '--i': 2 } as React.CSSProperties}
          >
            <TextSwap text={headlineLabel} />
          </h1>

          {/* transitions.dev 08 · Directional 3-page slide */}
          <div className="t-page-slide grid mt-3" data-page={String(step)}>
            {/* ── STEP 1: ATMOSPHERE & MUSICAL BACKDROP PICKER ── */}
            <div
              className="t-page col-start-1 row-start-1"
              data-page-id="1"
              aria-hidden={step !== 1}
            >
              <p
                className="t-ob-rise max-w-[48ch] text-[15px] leading-[1.58]"
                style={{ color: 'var(--tt-muted)', '--i': 3 } as React.CSSProperties}
              >
                Every morning starts blank—just three priorities for today, this week, and this month. Pick a calm backdrop to work over.
              </p>

              <div
                role="radiogroup"
                aria-label="Choose a starting backdrop"
                className="t-ob-rise mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3"
                style={{ '--i': 4 } as React.CSSProperties}
              >
                {starterDefs.map((b, idx) => {
                  const selected = b.id === activeBackdropId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={step === 1 ? 0 : -1}
                      onClick={() => {
                        playSceneSwatchTone(soundEnabled, idx);
                        onSelectBackdrop(b.id);
                      }}
                      className={`group relative overflow-hidden rounded-[12px] text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97] ${
                        selected
                          ? isLight
                            ? 'ring-2 ring-[#29241d] scale-[1.02]'
                            : 'ring-2 ring-[#f7f3e9] scale-[1.02]'
                          : isLight
                            ? 'ring-1 ring-[#29241d]/18 hover:ring-[#29241d]/55 hover:-translate-y-0.5'
                            : 'ring-1 ring-[#f7f3e9]/22 hover:ring-[#f7f3e9]/60 hover:-translate-y-0.5'
                      }`}
                    >
                      <div
                        className="relative h-[80px] w-full overflow-hidden"
                        style={{ backgroundColor: b.baseColor }}
                      >
                        {b.thumbUrl && (
                          <img
                            src={b.thumbUrl}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                            style={{ objectPosition: b.position }}
                          />
                        )}
                        <div
                          className="absolute inset-0"
                          style={{
                            background: b.isLight
                              ? 'linear-gradient(180deg, rgba(255,255,255,0) 35%, rgba(244,242,235,0.84) 100%)'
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

              <div
                className="t-ob-rise mt-7 flex items-center gap-4"
                style={{ '--i': 5 } as React.CSSProperties}
              >
                <button
                  type="button"
                  tabIndex={step === 1 ? 0 : -1}
                  onClick={() => goStep(2)}
                  className={`inline-flex items-center gap-2 h-10 px-5 rounded-[10px] text-[13.5px] font-semibold transition-all active:scale-[0.98] ${primaryBtnClass}`}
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

            {/* ── STEP 2: BRIEF INTERACTIVE "HOW IT WORKS" MICRO-TOUR ── */}
            <div
              className="t-page col-start-1 row-start-1"
              data-page-id="2"
              aria-hidden={step !== 2}
            >
              <p
                className="max-w-[54ch] text-[15px] leading-[1.55]"
                style={{ color: 'var(--tt-muted)' }}
              >
                Three tiny habits that keep your day calm. Try checking off the sample task below.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Card 1: Interactive NOW vs UP NEXT mini sandbox */}
                <div className={`rounded-[14px] p-4 flex flex-col justify-between ${cardSurfaceClass}`}>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.12em]"
                        style={{ color: nowAccent }}
                      >
                        1 · Now vs Next
                      </span>
                      <span className="text-[10.5px] opacity-60">Try it</span>
                    </div>

                    {/* Interactive live mini list */}
                    <div className="mt-3 space-y-2">
                      <button
                        type="button"
                        tabIndex={step === 2 ? 0 : -1}
                        onClick={() => {
                          const next = !demoFirstDone;
                          setDemoFirstDone(next);
                          if (next) playCheckTone(soundEnabled);
                        }}
                        className="w-full flex items-center gap-2 text-left rounded-[8px] px-2 py-1.5 -mx-2 transition-colors hover:bg-white/8"
                      >
                        <span
                          className="flex items-center justify-center w-4 h-4 rounded-[4px] border shrink-0 transition-colors"
                          style={{
                            borderColor: demoFirstDone ? '#9ad776' : nowAccent,
                            backgroundColor: demoFirstDone ? '#9ad776' : 'transparent',
                            color: '#171c22',
                          }}
                        >
                          {demoFirstDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                        <span
                          className={`truncate transition-all duration-200 ${
                            demoFirstDone
                              ? 'text-[12px] line-through opacity-50'
                              : 'text-[14px] font-semibold'
                          }`}
                        >
                          Finish launch copy
                        </span>
                      </button>

                      <div className="flex items-center gap-2 px-2 py-1 -mx-2">
                        <span
                          className="w-4 h-4 rounded-[4px] border shrink-0 transition-colors"
                          style={{
                            borderColor: demoFirstDone ? nowAccent : 'currentColor',
                            opacity: demoFirstDone ? 1 : 0.35,
                          }}
                        />
                        <span
                          className={`truncate transition-all duration-200 ${
                            demoFirstDone
                              ? 'text-[14px] font-semibold opacity-100'
                              : 'text-[12px] opacity-60'
                          }`}
                        >
                          Walk before sunset
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[11.5px] leading-[1.45] opacity-72">
                    {demoFirstDone
                      ? 'Nice—the next task steps straight into NOW.'
                      : 'Check off NOW and the next item steps up.'}
                  </p>
                </div>

                {/* Card 2: Horizontal Live Activity Mini HUD preview */}
                <div className={`rounded-[14px] p-4 flex flex-col justify-between ${cardSurfaceClass}`}>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.12em]"
                        style={{ color: liveAccent }}
                      >
                        2 · Live Mini
                      </span>
                      <span className="keyboard-hint font-mono-num text-[10px] opacity-65">⌘M</span>
                    </div>

                    {/* Miniature horizontal Live Activity pill (reacts live to Card 1) */}
                    <div className="mt-4 flex items-center gap-2 rounded-full px-2.5 py-2 bg-[#0d1118]/88 border border-white/16 text-[#f7f4ec] shadow-sm">
                      <span
                        className="flex items-center justify-center w-5 h-5 rounded-full border font-mono-num text-[8.5px] font-semibold shrink-0 transition-colors duration-200"
                        style={{
                          borderColor: demoFirstDone ? '#9ad776' : '#efb25f',
                          color: demoFirstDone ? '#9ad776' : '#efb25f',
                        }}
                      >
                        {demoFirstDone ? '02' : '01'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="flex items-center gap-1 text-[8px] font-mono-num uppercase tracking-[0.1em] transition-colors duration-200"
                          style={{ color: demoFirstDone ? '#9ad776' : '#efb25f' }}
                        >
                          <span
                            className="t-live-dot inline-block w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: demoFirstDone ? '#9ad776' : '#efb25f' }}
                          />
                          <span>Now</span>
                        </div>
                        <p className="text-[11px] font-medium truncate leading-tight mt-0.5">
                          <TextSwap
                            text={demoFirstDone ? 'Walk before sunset' : 'Finish launch copy'}
                          />
                        </p>
                      </div>
                      <span className="flex items-center gap-[2px] shrink-0">
                        <span
                          className="h-[3px] rounded-full transition-all duration-200"
                          style={{
                            width: demoFirstDone ? '6px' : '10px',
                            backgroundColor: '#efb25f',
                          }}
                        />
                        <span
                          className="h-[3px] rounded-full transition-all duration-200"
                          style={{
                            width: demoFirstDone ? '10px' : '6px',
                            backgroundColor: demoFirstDone ? '#9ad776' : 'rgba(255,255,255,0.25)',
                          }}
                        />
                        <span className="w-1.5 h-[3px] rounded-full bg-white/25" />
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-[11.5px] leading-[1.45] opacity-72">
                    Float a sleek mini card or live pill over any app so you never lose the thread.
                  </p>
                </div>

                {/* Card 3: Menu Bar & Instant Scenes */}
                <div className={`rounded-[14px] p-4 flex flex-col justify-between ${cardSurfaceClass}`}>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.12em]"
                        style={{ color: menuAccent }}
                      >
                        3 · Always Close
                      </span>
                      <span className="keyboard-hint font-mono-num text-[10px] opacity-65">⌘⇧3</span>
                    </div>

                    <div className="mt-3.5 space-y-2">
                      <div className={`flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[11.5px] ${miniRowClass}`}>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <span className="inline-flex flex-col gap-[2px]" aria-hidden="true">
                            <span className="w-2.5 h-[1.5px] rounded bg-[#efb25f]" />
                            <span className="w-2.5 h-[1.5px] rounded bg-[#9ad776]" />
                            <span className="w-2.5 h-[1.5px] rounded bg-[#8ac5e8]" />
                          </span>
                          <span>Menu Bar</span>
                        </span>
                        <span className="font-mono-num text-[10.5px] opacity-75">
                          {demoFirstDone ? '1/3' : '0/3'}
                        </span>
                      </div>

                      <div className={`flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[11.5px] ${miniRowClass}`}>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Palette className="w-3 h-3 opacity-75" aria-hidden="true" />
                          <span>15 Scenes</span>
                        </span>
                        <span className="keyboard-hint font-mono-num text-[10.5px] opacity-75">⌘B</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[11.5px] leading-[1.45] opacity-72">
                    Glance from the Menu Bar anywhere, or swap backdrops from the bottom bar.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  tabIndex={step === 2 ? 0 : -1}
                  onClick={() => goStep(3)}
                  className={`inline-flex items-center gap-2 h-10 px-5 rounded-[10px] text-[13.5px] font-semibold transition-all active:scale-[0.98] ${primaryBtnClass}`}
                >
                  <span>Pick today’s first thing</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  tabIndex={step === 2 ? 0 : -1}
                  onClick={() => goStep(1)}
                  className="inline-flex items-center gap-1.5 h-10 px-3 text-[13px] font-medium hover:underline underline-offset-4"
                  style={{ color: 'var(--tt-muted)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back</span>
                </button>
              </div>
            </div>

            {/* ── STEP 3: COMMIT YOUR FIRST REAL NOW PRIORITY ── */}
            <div
              className="t-page col-start-1 row-start-1"
              data-page-id="3"
              aria-hidden={step !== 3}
            >
              <p
                className="max-w-[46ch] text-[15px] leading-[1.58]"
                style={{ color: 'var(--tt-muted)' }}
              >
                Drop one real priority below to put it in focus first. You can add two more—or keep it at one—inside.
              </p>

              <div className="mt-6">
                <div
                  className="flex items-center gap-3 pb-2.5 transition-colors"
                  style={{ borderBottom: '1.5px solid var(--tt-line)' }}
                >
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono-num text-[10px] font-semibold uppercase tracking-[0.12em] shrink-0"
                    style={{
                      backgroundColor: isLight
                        ? 'rgba(156, 98, 22, 0.12)'
                        : 'rgba(239, 178, 95, 0.16)',
                      color: nowAccent,
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: nowAccent }}
                    />
                    Now
                  </span>

                  <input
                    ref={inputRef}
                    type="text"
                    tabIndex={step === 3 ? 0 : -1}
                    value={firstTask}
                    onChange={(e) => setFirstTask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        finishWithExit(firstTask);
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        finishWithExit(null);
                      }
                    }}
                    placeholder="e.g. Finish the draft before lunch"
                    aria-label="Your first priority for today"
                    className="priority-input block flex-1 min-w-0 bg-transparent outline-none text-[22px] sm:text-[26px] font-[480] leading-[1.35] tracking-[-0.024em]"
                    style={{
                      color: 'var(--tt-text)',
                      caretColor: 'var(--tt-text)',
                    }}
                  />
                </div>

                {/* Quiet starter chips while blank so nobody stalls on a blank page */}
                {!firstTask.trim() && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {PROMPT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        tabIndex={step === 3 ? 0 : -1}
                        onClick={() => {
                          setFirstTask(chip);
                          inputRef.current?.focus();
                        }}
                        className="rounded-full px-3 py-1 text-[12px] transition-colors"
                        style={{
                          backgroundColor: isLight
                            ? 'rgba(41, 36, 29, 0.07)'
                            : 'rgba(247, 243, 233, 0.08)',
                          color: 'var(--tt-muted)',
                        }}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    tabIndex={step === 3 ? 0 : -1}
                    onClick={() => finishWithExit(firstTask)}
                    className={`inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[10px] text-[13.5px] font-semibold shrink-0 transition-all active:scale-[0.98] ${primaryBtnClass}`}
                  >
                    <span>{firstTask.trim() ? 'Start my day' : 'Start blank'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    tabIndex={step === 3 ? 0 : -1}
                    onClick={() => goStep(2)}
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
