interface InlineIntroProps {
  step: 1 | 2;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
  isLight: boolean;
}

/**
 * Quiet two-step inline introduction per Hermes DESIGN.md:
 * Sits directly inside the writing surface—no cream popup, no card shadow,
 * no oversized logo, and disappears the moment you begin writing.
 */
export function InlineIntro({
  step,
  onNext,
  onBack,
  onSkip,
  isLight,
}: InlineIntroProps) {
  return (
    <section
      aria-labelledby="welcome-title"
      className="py-4 mb-2"
      style={{ borderBottom: '1px solid var(--tt-line)' }}
    >
      <h2
        id="welcome-title"
        className="font-horizon text-[26px] sm:text-[30px] font-normal leading-[1.2] tracking-[-0.035em]"
        style={{ color: 'var(--tt-text)' }}
      >
        Three things. Not everything.
      </h2>
      <p
        className="mt-2 max-w-[54ch] text-[14px] leading-[1.58]"
        style={{ color: 'var(--tt-muted)' }}
      >
        {step === 1
          ? 'Choose three priorities for today, this week, or this month. Keep Personal and Work in separate spaces, and use notes for unstructured thinking.'
          : 'Every new day starts fresh with three blank slots—past days stay saved behind the arrows. Press ⌘K anytime to jump anywhere without touching the mouse.'}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={step === 1 ? onNext : onSkip}
          className={`h-9 px-4 rounded-[8px] text-[13px] font-semibold transition-colors ${
            isLight
              ? 'bg-[#30343a] text-[#fafaf8] hover:bg-[#1f2328]'
              : 'bg-[#f4f4f1] text-[#24282e] hover:bg-white'
          }`}
        >
          {step === 1 ? 'Next' : 'Start writing'}
        </button>

        {step === 2 && (
          <button
            type="button"
            onClick={onBack}
            className="h-9 px-3 rounded-[8px] text-[13px] font-medium hover:underline underline-offset-4"
            style={{ color: 'var(--tt-text)' }}
          >
            Back
          </button>
        )}

        <button
          type="button"
          onClick={onSkip}
          className="h-9 px-2 text-[13px] hover:underline underline-offset-4"
          style={{ color: 'var(--tt-muted)' }}
        >
          Skip introduction
        </button>

        <span
          className="ml-auto font-mono-num text-[12px]"
          style={{ color: 'var(--tt-muted)' }}
          aria-live="polite"
        >
          {step} of 2
        </span>
      </div>
    </section>
  );
}
