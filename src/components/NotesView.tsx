interface NotesViewProps {
  value: string;
  hasUndo: boolean;
  onChange: (value: string) => void;
  onClearNotes: () => void;
  onUndoClearNotes: () => void;
}

/**
 * Continuous pen-to-paper freeform notes page (Hermes design):
 * Sits directly on the scene without a card box, checkboxes, counters, or extraction UI.
 * Never auto-cleared at day/week/month boundaries; Clear notes keeps recoverable Undo.
 */
export function NotesView({
  value,
  hasUndo,
  onChange,
  onClearNotes,
  onUndoClearNotes,
}: NotesViewProps) {
  const hasText = value.trim().length > 0;

  return (
    <section aria-label="Notes" className="mt-3 flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p className="text-[13px]" style={{ color: 'var(--tt-muted)' }}>
          A little room to think. Nothing to check off.
        </p>

        <div className="flex items-center gap-3 text-[12.5px]">
          {hasUndo && !hasText ? (
            <span role="status" className="flex items-center gap-2" style={{ color: 'var(--tt-muted)' }}>
              <span>Notes cleared.</span>
              <button
                type="button"
                onClick={onUndoClearNotes}
                className="font-medium underline underline-offset-4"
                style={{ color: 'var(--tt-text)' }}
              >
                Undo
              </button>
            </span>
          ) : (
            <button
              type="button"
              disabled={!hasText}
              onClick={onClearNotes}
              className="h-8 underline underline-offset-4 disabled:opacity-35 disabled:no-underline disabled:cursor-default"
              style={{ color: 'var(--tt-muted)' }}
            >
              Clear notes
            </button>
          )}
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Your freeform writing"
        placeholder="What’s on your mind?"
        spellCheck
        className="flex-1 min-h-[280px] w-full resize-none bg-transparent outline-none text-[17px] sm:text-[18px] font-[420] leading-[1.72] tracking-[-0.015em]"
        style={{
          color: 'var(--tt-text)',
          caretColor: 'var(--tt-text)',
        }}
      />
    </section>
  );
}
