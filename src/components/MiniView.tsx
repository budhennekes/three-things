import { Columns3, Crosshair, Maximize2, Pin, Rows3 } from 'lucide-react';
import { MiniLayout, PeriodHorizon, Space, ThreeItems } from '../types/threeThings';

interface MiniViewProps {
  space: Space;
  onSpaceChange: (space: Space) => void;
  horizon: PeriodHorizon;
  onCycleHorizon: () => void;
  layout: MiniLayout;
  onChangeLayout: (layout: MiniLayout) => void;
  items: ThreeItems;
  onChangeText: (index: 0 | 1 | 2, text: string) => void;
  onToggleDone: (index: 0 | 1 | 2) => void;
  onOpenFocus: (index: 0 | 1 | 2) => void;
  onExpand: () => void;
  alwaysOnTop: boolean;
  onToggleAlwaysOnTop: () => void;
  isLight: boolean;
  isMacElectron: boolean;
}

const HORIZON_LABEL: Record<PeriodHorizon, string> = {
  today: 'Today',
  week: 'This week',
  month: 'This month',
};

const BAR_COLORS = ['#efb25f', '#9ad776', '#8ac5e8'];

/**
 * Upgraded floating Mini mode:
 * - Auto-floats Always on Top while in Mini (can still unpin with Pin button).
 * - Two instant shapes:
 *   1. Ribbon Bar (760×116) — slim horizontal strip showing all 3 priorities side-by-side.
 *   2. Corner Card (344×224) — compact vertical card tucked in the corner of your screen.
 * - Inline editable directly inside Mini, plus 1-click checkbox & Focus icon on hover.
 */
export function MiniView({
  space,
  onSpaceChange,
  horizon,
  onCycleHorizon,
  layout,
  onChangeLayout,
  items,
  onChangeText,
  onToggleDone,
  onOpenFocus,
  onExpand,
  alwaysOnTop,
  onToggleAlwaysOnTop,
  isLight,
  isMacElectron,
}: MiniViewProps) {
  return (
    <section
      aria-label={layout === 'bar' ? 'Mini horizontal bar' : 'Mini corner card'}
      className="app-drag flex flex-1 flex-col justify-between px-4 py-2.5 h-full"
    >
      {/* Top draggable control strip — adapts cleanly for narrow Corner Card vs wide Ribbon Bar */}
      {layout === 'card' ? (
        <div className="flex flex-col gap-2">
          <div
            className={`flex items-center justify-between gap-2 ${
              isMacElectron ? 'pl-[68px]' : ''
            }`}
          >
            {/* Tiny 3-bar live completion pulse */}
            <span className="inline-flex items-center gap-[3px]" aria-hidden="true">
              {([0, 1, 2] as const).map((i) => {
                const done = items[i].text.trim().length > 0 && items[i].done;
                return (
                  <span
                    key={i}
                    className="block w-[11px] h-[3.5px] rounded-full transition-colors duration-200"
                    style={{
                      backgroundColor: done
                        ? BAR_COLORS[i]
                        : isLight
                          ? 'rgba(41, 36, 29, 0.22)'
                          : 'rgba(247, 243, 233, 0.24)',
                    }}
                  />
                );
              })}
            </span>

            <div className="app-no-drag flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onChangeLayout('bar')}
                title="Switch to Horizontal Bar"
                aria-label="Switch to Horizontal Bar layout"
                className="inline-flex items-center justify-center w-6 h-6 rounded-md tt-hover transition-colors"
                style={{ color: 'var(--tt-muted)' }}
              >
                <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onToggleAlwaysOnTop}
                aria-pressed={alwaysOnTop}
                title={alwaysOnTop ? 'Floating on top (click to unpin)' : 'Pin on top'}
                className="inline-flex items-center justify-center w-6 h-6 rounded-md tt-hover transition-colors"
                style={{ color: alwaysOnTop ? 'var(--tt-text)' : 'var(--tt-muted)' }}
              >
                <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExpand}
                title="Expand to full window (Esc)"
                className="inline-flex items-center gap-1 rounded-md px-1.5 h-6 text-[11.5px] font-medium tt-hover transition-colors"
                style={{ color: 'var(--tt-text)' }}
              >
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                <span>Expand</span>
              </button>
            </div>
          </div>

          <div className="app-no-drag flex items-center gap-2 text-[12px]">
            <button
              type="button"
              onClick={onCycleHorizon}
              title="Switch period: Today → This week → This month"
              className="font-medium hover:underline underline-offset-4 whitespace-nowrap"
              style={{ color: 'var(--tt-text)' }}
            >
              {HORIZON_LABEL[horizon]} ▾
            </button>
            <span aria-hidden="true" style={{ color: 'var(--tt-muted)' }}>
              ·
            </span>
            <button
              type="button"
              onClick={() => onSpaceChange(space === 'personal' ? 'work' : 'personal')}
              title="Switch between Personal and Work (⌘1 / ⌘2)"
              className="hover:underline underline-offset-4 whitespace-nowrap"
              style={{ color: 'var(--tt-muted)' }}
            >
              {space === 'personal' ? 'Personal' : 'Work'}
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`flex items-center justify-between gap-2 ${
            isMacElectron ? 'pl-[68px]' : ''
          }`}
        >
          <div className="app-no-drag flex items-center gap-2 text-[12px] min-w-0">
            <span className="inline-flex items-center gap-[3px] mr-0.5" aria-hidden="true">
              {([0, 1, 2] as const).map((i) => {
                const done = items[i].text.trim().length > 0 && items[i].done;
                return (
                  <span
                    key={i}
                    className="block w-[10px] h-[3px] rounded-full transition-colors duration-200"
                    style={{
                      backgroundColor: done
                        ? BAR_COLORS[i]
                        : isLight
                          ? 'rgba(41, 36, 29, 0.22)'
                          : 'rgba(247, 243, 233, 0.24)',
                    }}
                  />
                );
              })}
            </span>

            <button
              type="button"
              onClick={onCycleHorizon}
              title="Switch period: Today → This week → This month"
              className="font-medium hover:underline underline-offset-4 whitespace-nowrap"
              style={{ color: 'var(--tt-text)' }}
            >
              {HORIZON_LABEL[horizon]} ▾
            </button>

            <span aria-hidden="true" style={{ color: 'var(--tt-muted)' }}>
              ·
            </span>

            <button
              type="button"
              onClick={() => onSpaceChange(space === 'personal' ? 'work' : 'personal')}
              title="Switch between Personal and Work (⌘1 / ⌘2)"
              className="hover:underline underline-offset-4 whitespace-nowrap"
              style={{ color: 'var(--tt-muted)' }}
            >
              {space === 'personal' ? 'Personal' : 'Work'}
            </button>
          </div>

          <div className="app-no-drag flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onChangeLayout('card')}
              title="Switch to Corner Card"
              aria-label="Switch to Corner Card layout"
              className="inline-flex items-center justify-center w-6 h-6 rounded-md tt-hover transition-colors"
              style={{ color: 'var(--tt-muted)' }}
            >
              <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleAlwaysOnTop}
              aria-pressed={alwaysOnTop}
              title={alwaysOnTop ? 'Floating on top (click to unpin)' : 'Pin on top'}
              className="inline-flex items-center gap-1 rounded-md px-1.5 h-6 text-[11px] tt-hover transition-colors"
              style={{ color: alwaysOnTop ? 'var(--tt-text)' : 'var(--tt-muted)' }}
            >
              <Pin className={`w-3 h-3 ${alwaysOnTop ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{alwaysOnTop ? 'Pinned' : 'Pin'}</span>
            </button>

            <button
              type="button"
              onClick={onExpand}
              title="Expand to full window (Esc)"
              className="inline-flex items-center gap-1 rounded-md px-1.5 h-6 text-[11.5px] font-medium tt-hover transition-colors"
              style={{ color: 'var(--tt-text)' }}
            >
              <Maximize2 className="w-3 h-3" aria-hidden="true" />
              <span>Expand</span>
            </button>
          </div>
        </div>
      )}

      {/* Priorities — inline editable in BOTH Bar and Corner Card */}
      <ol
        className={`app-no-drag ${
          layout === 'bar'
            ? 'mt-2 grid grid-cols-3 gap-3 items-center'
            : 'mt-3 flex flex-1 flex-col justify-center gap-1'
        }`}
      >
        {items.map((item, idx) => {
          const hasText = item.text.trim().length > 0;
          return (
            <li
              key={item.id}
              className={`group flex items-center gap-2 min-w-0 ${
                layout === 'card' ? 'py-2' : ''
              }`}
              style={{
                borderLeft:
                  layout === 'bar' && idx > 0 ? '1px solid var(--tt-line)' : 'none',
                paddingLeft: layout === 'bar' && idx > 0 ? '12px' : '0px',
                borderBottom:
                  layout === 'card' && idx < 2 ? '1px solid var(--tt-line)' : 'none',
              }}
            >
              {layout === 'card' && (
                <span
                  aria-hidden="true"
                  className="font-mono-num text-[11px] w-4 select-none shrink-0"
                  style={{ color: 'var(--tt-muted)', opacity: 0.7 }}
                >
                  0{idx + 1}
                </span>
              )}

              <input
                type="text"
                value={item.text}
                onChange={(e) => onChangeText(idx as 0 | 1 | 2, e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && hasText) {
                    e.preventDefault();
                    onToggleDone(idx as 0 | 1 | 2);
                  }
                }}
                aria-label={`Priority ${idx + 1}`}
                placeholder={`Priority ${idx + 1}`}
                title={hasText ? item.text : `Priority ${idx + 1}`}
                className={`min-w-0 flex-1 bg-transparent outline-none text-[13.5px] leading-[1.35] rounded px-1 -mx-1 focus:bg-white/10 transition-colors ${
                  item.done ? 'priority-done-text' : ''
                }`}
                style={{
                  color: !hasText
                    ? 'var(--tt-muted)'
                    : item.done
                      ? 'var(--tt-muted)'
                      : 'var(--tt-text)',
                  textDecorationColor: 'var(--tt-text)',
                }}
              />

              {hasText && !item.done && (
                <button
                  type="button"
                  onClick={() => onOpenFocus(idx as 0 | 1 | 2)}
                  title="Open in Focus mode"
                  aria-label={`Focus on priority ${idx + 1}`}
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 inline-flex items-center justify-center w-6 h-6 rounded tt-hover transition-opacity shrink-0"
                  style={{ color: 'var(--tt-muted)' }}
                >
                  <Crosshair className="w-3 h-3" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                role="checkbox"
                aria-checked={item.done}
                disabled={!hasText}
                onClick={() => onToggleDone(idx as 0 | 1 | 2)}
                aria-label={
                  hasText
                    ? item.done
                      ? `Mark "${item.text.trim()}" incomplete`
                      : `Mark "${item.text.trim()}" complete`
                    : `Priority ${idx + 1} empty`
                }
                className="flex items-center justify-center w-6 h-6 rounded-[5px] shrink-0 active:scale-[0.94] transition-transform disabled:cursor-default"
              >
                <span
                  className={`flex items-center justify-center w-[17px] h-[17px] rounded-[4px] border transition-colors ${
                    !hasText
                      ? isLight
                        ? 'border-[#29241d]/22 opacity-40'
                        : 'border-[#f7f3e9]/26 opacity-40'
                      : item.done
                        ? isLight
                          ? 'bg-[#29241d] border-[#29241d] text-[#faf8f3]'
                          : 'bg-[#f4f4f1] border-[#f4f4f1] text-[#1f2429]'
                        : isLight
                          ? 'border-[#29241d]/55 hover:border-[#29241d]'
                          : 'border-[#f7f3e9]/60 hover:border-[#f7f3e9]'
                  }`}
                >
                  {item.done && (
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
            </li>
          );
        })}
      </ol>
    </section>
  );
}
