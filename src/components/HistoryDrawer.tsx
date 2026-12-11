import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Search, X } from 'lucide-react';
import { PeriodHorizon, Space, ThreeItems, ThreeThingsStore } from '../types/threeThings';
import {
  formatPeriodLabel,
  getCompletionSummary,
  getListItems,
  getMomentumStats,
  getPeriodKey,
  isListEmpty,
  stepPeriodKey,
} from '../utils/threeThings';
import { SubtleNumber, useSlidingPill } from './Transitions';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  store: ThreeThingsStore;
  activeSpace: Space;
  now: Date;
  onSelectPeriod: (space: Space, horizon: PeriodHorizon, periodKey: string) => void;
  onCarryToToday: (space: Space, text: string) => boolean;
}

interface HistoryEntry {
  space: Space;
  horizon: PeriodHorizon;
  periodKey: string;
  items: ThreeItems;
  filled: number;
  completed: number;
}

const BAR_COLORS = ['#efb25f', '#9ad776', '#8ac5e8'];

/**
 * Quiet visual history drawer ("Past"):
 * - Top: Cumulative, never-resetting momentum summary + 14d / 30d Three-Bar Rhythm grid
 *   echoing the app's 3-bar brand mark (no streak pressure, no failure red).
 * - Below: Chronological list of only non-empty saved periods with 1-click Open
 *   and 1-click "→ Today" for unfinished past priorities.
 */
export function HistoryDrawer({
  open,
  onClose,
  store,
  activeSpace,
  now,
  onSelectPeriod,
  onCarryToToday,
}: HistoryDrawerProps) {
  const [spaceFilter, setSpaceFilter] = useState<Space>(activeSpace);
  const [horizonFilter, setHorizonFilter] = useState<PeriodHorizon>('today');
  const [rhythmSpan, setRhythmSpan] = useState<14 | 30>(14);
  const [query, setQuery] = useState('');
  const [carriedNotice, setCarriedNotice] = useState<string | null>(null);
  const [rendered, setRendered] = useState(open);
  const [panelOpen, setPanelOpen] = useState(open);

  const { containerRef: spaceTabRef, pillRef: spacePillRef } = useSlidingPill(spaceFilter, rendered);
  const { containerRef: horizonTabRef, pillRef: horizonPillRef } = useSlidingPill(horizonFilter, rendered);
  const { containerRef: spanTabRef, pillRef: spanPillRef } = useSlidingPill(rhythmSpan, rendered);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setSpaceFilter(activeSpace);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setPanelOpen(true));
      });
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    setPanelOpen(false);
    setQuery('');
    setCarriedNotice(null);
    if (!rendered) return;
    const closeMs =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--panel-close-dur')) ||
      350;
    const timer = window.setTimeout(() => setRendered(false), closeMs + 20);
    return () => window.clearTimeout(timer);
  }, [open, activeSpace, onClose, rendered]);

  const todayKey = getPeriodKey('today', now);

  const todayItems = useMemo(
    () => getListItems(store, spaceFilter, 'today', todayKey),
    [store, spaceFilter, todayKey]
  );

  const todayNormalizedSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of todayItems) {
      const cleaned = item.text.trim().toLowerCase();
      if (cleaned) set.add(cleaned);
    }
    return set;
  }, [todayItems]);

  const todayHasOpenSlot = useMemo(
    () => todayItems.some((item) => item.text.trim().length === 0),
    [todayItems]
  );

  const momentum = useMemo(
    () => getMomentumStats(store, spaceFilter),
    [store, spaceFilter]
  );

  // Last 14 or 30 days for the Three-Bar Rhythm view (oldest left → today right)
  const rhythmDays = useMemo(() => {
    const days: {
      key: string;
      dayNum: string;
      shortLabel: string;
      isToday: boolean;
      allDone: boolean;
      items: ThreeItems;
      filled: number;
      completed: number;
    }[] = [];

    for (let offset = -(rhythmSpan - 1); offset <= 0; offset += 1) {
      const key = stepPeriodKey('today', todayKey, offset);
      const items = getListItems(store, spaceFilter, 'today', key);
      const summary = getCompletionSummary(items);
      const label = formatPeriodLabel('today', key, now);
      const dayNum = key.slice(8).replace(/^0/, '');
      days.push({
        key,
        dayNum,
        shortLabel: `${label.primary} · ${label.secondary}`,
        isToday: offset === 0,
        allDone: summary.allThreeComplete,
        items,
        filled: summary.filledCount,
        completed: summary.completedCount,
      });
    }
    return days;
  }, [store, spaceFilter, todayKey, now, rhythmSpan]);

  // All non-empty entries for the chosen space & horizon, newest first
  const entries = useMemo(() => {
    const result: HistoryEntry[] = [];
    const prefix = `${spaceFilter}:${horizonFilter}:`;
    for (const [fullKey, items] of Object.entries(store.lists)) {
      if (!fullKey.startsWith(prefix)) continue;
      if (!items || isListEmpty(items)) continue;
      const periodKey = fullKey.slice(prefix.length);
      const summary = getCompletionSummary(items);
      result.push({
        space: spaceFilter,
        horizon: horizonFilter,
        periodKey,
        items,
        filled: summary.filledCount,
        completed: summary.completedCount,
      });
    }
    result.sort((a, b) => b.periodKey.localeCompare(a.periodKey));
    return result;
  }, [store.lists, spaceFilter, horizonFilter]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) =>
      entry.items.some((item) => item.text.toLowerCase().includes(q))
    );
  }, [entries, query]);

  if (!rendered) return null;

  return (
    <div
      data-open={panelOpen ? 'true' : 'false'}
      className="t-panel-backdrop fixed inset-0 z-50 flex justify-end bg-[#080d13]/52"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
      onClick={onClose}
    >
      <div
        data-open={panelOpen ? 'true' : 'false'}
        onClick={(e) => e.stopPropagation()}
        className="t-panel-slide t-panel-slide--right flex h-full w-full max-w-[432px] flex-col bg-[#20262d] text-[#f2f3ef] border-l border-[#f2f3ef]/15 shadow-[-20px_0_60px_rgba(0,0,0,0.48)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3.5 border-b border-[#f2f3ef]/12">
          <div>
            <h2 id="history-title" className="text-[19px] font-[550] tracking-[-0.025em]">
              Past
            </h2>
            {momentum.prioritiesFinished > 0 ? (
              <p className="text-[12px] text-[#c4c9cf] mt-0.5 flex items-center gap-1.5">
                <SubtleNumber
                  value={momentum.fullDays}
                  className="font-mono-num text-[#9ad776] font-medium"
                />
                <span>{momentum.fullDays === 1 ? 'full day' : 'full days'}</span>
                <span className="opacity-45" aria-hidden="true">·</span>
                <SubtleNumber
                  value={momentum.prioritiesFinished}
                  className="font-mono-num text-[#efb25f] font-medium"
                />
                <span>
                  {momentum.prioritiesFinished === 1 ? 'priority finished' : 'priorities finished'}
                </span>
              </p>
            ) : (
              <p className="text-[12px] text-[#c4c9cf] mt-0.5">
                Quiet record of what mattered.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-[#c4c9cf] hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Space + Horizon controls with transitions.dev sliding pills */}
        <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-2">
          <div
            ref={spaceTabRef}
            className="t-tabs inline-grid grid-cols-2 gap-1 p-1 rounded-[9px] bg-[#161b21]"
          >
            <span
              ref={spacePillRef}
              aria-hidden="true"
              className="t-tabs-pill top-1 bottom-1 rounded-[6px] bg-[#f4f4f1]"
            />
            {(['personal', 'work'] as Space[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={spaceFilter === s}
                onClick={() => {
                  setSpaceFilter(s);
                  setCarriedNotice(null);
                }}
                className={`t-tab px-3 py-1 rounded-[6px] text-[12px] font-medium ${
                  spaceFilter === s ? 'text-[#24282e]' : 'text-[#c4c9cf] hover:text-white'
                }`}
              >
                {s === 'personal' ? 'Personal' : 'Work'}
              </button>
            ))}
          </div>

          <div
            ref={horizonTabRef}
            className="t-tabs inline-grid grid-cols-3 gap-0.5 p-1 rounded-[9px] bg-[#161b21]"
          >
            <span
              ref={horizonPillRef}
              aria-hidden="true"
              className="t-tabs-pill top-1 bottom-1 rounded-[6px] bg-white/16"
            />
            {(
              [
                { id: 'today', label: 'Days' },
                { id: 'week', label: 'Weeks' },
                { id: 'month', label: 'Months' },
              ] as { id: PeriodHorizon; label: string }[]
            ).map((h) => (
              <button
                key={h.id}
                type="button"
                aria-pressed={horizonFilter === h.id}
                onClick={() => setHorizonFilter(h.id)}
                className={`t-tab px-2.5 py-1 rounded-[6px] text-[11.5px] font-medium ${
                  horizonFilter === h.id ? 'text-white' : 'text-[#c4c9cf]/80 hover:text-white'
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>

        {/* 14d / 30d Three-Bar Rhythm Card */}
        <div className="mx-5 rounded-[12px] bg-[#161b21]/85 border border-[#f2f3ef]/10 px-3.5 py-3">
          <div className="flex items-center justify-between text-[11px] text-[#c4c9cf]/80 mb-2.5">
            <span>Last {rhythmSpan} days</span>
            <div
              ref={spanTabRef}
              className="t-tabs inline-flex items-center gap-0.5 rounded-[6px] bg-white/[0.06] p-0.5"
            >
              <span
                ref={spanPillRef}
                aria-hidden="true"
                className="t-tabs-pill top-0.5 bottom-0.5 rounded-[4px] bg-[#f4f4f1]"
              />
              {([14, 30] as const).map((span) => (
                <button
                  key={span}
                  type="button"
                  aria-pressed={rhythmSpan === span}
                  onClick={() => setRhythmSpan(span)}
                  className={`t-tab px-2 py-0.5 rounded-[4px] font-mono-num text-[10.5px] ${
                    rhythmSpan === span
                      ? 'text-[#20262d] font-semibold'
                      : 'text-[#c4c9cf]/80 hover:text-white'
                  }`}
                >
                  {span}d
                </button>
              ))}
            </div>
          </div>

          <div
            className={rhythmSpan === 14 ? 'grid gap-1' : 'grid gap-1.5'}
            style={{
              gridTemplateColumns:
                rhythmSpan === 14 ? 'repeat(14, minmax(0, 1fr))' : 'repeat(10, minmax(0, 1fr))',
            }}
            role="list"
            aria-label={`Last ${rhythmSpan} days rhythm`}
          >
            {rhythmDays.map((day) => (
              <button
                key={day.key}
                type="button"
                title={`${day.shortLabel} (${day.completed}/${day.filled || 3})`}
                onClick={() => {
                  onSelectPeriod(spaceFilter, 'today', day.key);
                  onClose();
                }}
                className={`group flex flex-col items-center gap-[3px] py-1.5 rounded-[6px] transition-colors hover:bg-white/12 ${
                  day.isToday
                    ? 'bg-white/[0.09] ring-1 ring-white/22'
                    : day.allDone
                      ? 'bg-[#9ad776]/[0.07]'
                      : ''
                }`}
              >
                {/* Three stacked micro-bars matching brand palette */}
                {([0, 1, 2] as const).map((slotIdx) => {
                  const item = day.items[slotIdx];
                  const hasText = item.text.trim().length > 0;
                  const done = hasText && item.done;
                  return (
                    <span
                      key={slotIdx}
                      className={`block rounded-full transition-opacity ${
                        rhythmSpan === 14 ? 'w-[13px] h-[3.5px]' : 'w-[18px] h-[3px]'
                      }`}
                      style={{
                        backgroundColor: done
                          ? BAR_COLORS[slotIdx]
                          : hasText
                            ? 'rgba(242, 243, 239, 0.38)'
                            : 'rgba(242, 243, 239, 0.11)',
                      }}
                    />
                  );
                })}
                <span
                  className={`mt-1 font-mono-num text-[9.5px] leading-none ${
                    day.isToday
                      ? 'text-white font-semibold'
                      : day.allDone
                        ? 'text-[#9ad776]/90 group-hover:text-white'
                        : 'text-[#c4c9cf]/65 group-hover:text-white'
                  }`}
                >
                  {day.dayNum}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Inline feedback after bringing an item to Today */}
        {carriedNotice && (
          <div className="mx-5 mt-3 flex items-center justify-between gap-2 rounded-[9px] bg-[#9ad776]/14 border border-[#9ad776]/28 px-3 py-2 text-[12px] text-[#e7f5df]">
            <span className="truncate">{carriedNotice}</span>
            <button
              type="button"
              onClick={() => {
                onSelectPeriod(spaceFilter, 'today', todayKey);
                onClose();
              }}
              className="shrink-0 font-medium underline underline-offset-4 hover:text-white"
            >
              Open today
            </button>
          </div>
        )}

        {/* Quiet search only when there are multiple saved periods */}
        {entries.length >= 3 && (
          <div className="px-5 pt-3">
            <div className="flex items-center gap-2 rounded-[9px] bg-[#161b21] border border-[#f2f3ef]/10 px-3 h-9">
              <Search className="w-3.5 h-3.5 text-[#c4c9cf]/70 shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search past priorities…"
                aria-label="Search past priorities"
                className="w-full bg-transparent text-[12.5px] text-[#f2f3ef] placeholder:text-[#c4c9cf]/60 outline-none"
              />
            </div>
          </div>
        )}

        {/* Saved periods list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-horizon text-[18px] text-[#f2f3ef]/90">
                {query ? 'Nothing matches that.' : 'No saved entries here yet.'}
              </p>
              <p className="mt-1.5 text-[12.5px] text-[#c4c9cf]/80 max-w-[28ch] mx-auto leading-[1.5]">
                {query
                  ? 'Try a shorter word, or clear the search.'
                  : 'As days pass, your three priorities settle here automatically—quietly out of your way.'}
              </p>
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const label = formatPeriodLabel(entry.horizon, entry.periodKey, now);
              const allDone = entry.filled === 3 && entry.completed === 3;
              const isTodayEntry = entry.horizon === 'today' && entry.periodKey === todayKey;
              return (
                <article
                  key={`${entry.space}:${entry.horizon}:${entry.periodKey}`}
                  className="rounded-[12px] bg-white/[0.035] border border-[#f2f3ef]/10 p-3.5 transition-colors hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-[#f2f3ef]">
                        {label.primary} · {label.secondary}
                      </span>
                      <span
                        className="font-mono-num text-[11px]"
                        style={{ color: allDone ? '#9ad776' : 'rgba(196, 201, 207, 0.75)' }}
                      >
                        {entry.completed}/{entry.filled}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectPeriod(entry.space, entry.horizon, entry.periodKey);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium text-[#c4c9cf] hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>

                  <ol className="space-y-1.5">
                    {entry.items.map((item, idx) => {
                      const text = item.text.trim();
                      if (!text) return null;
                      const alreadyOnToday = todayNormalizedSet.has(text.toLowerCase());
                      const canBringToToday =
                        !item.done && !isTodayEntry && !alreadyOnToday && todayHasOpenSlot;
                      return (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-2 text-[13px] leading-[1.45]"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className="mt-[3px] flex items-center justify-center w-3.5 h-3.5 rounded-[3px] shrink-0 border"
                              style={{
                                borderColor: item.done ? BAR_COLORS[idx] : 'rgba(242,243,239,0.28)',
                                backgroundColor: item.done ? BAR_COLORS[idx] : 'transparent',
                                color: '#1b2025',
                              }}
                            >
                              {item.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </span>
                            <span
                              className={
                                item.done
                                  ? 'text-[#c4c9cf]/75 line-through decoration-1'
                                  : 'text-[#f2f3ef]/92'
                              }
                            >
                              {text}
                            </span>
                          </div>

                          {!item.done && !isTodayEntry && alreadyOnToday && (
                            <span className="shrink-0 mt-[1px] rounded-[5px] bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] text-[#c4c9cf]/75">
                              On today
                            </span>
                          )}

                          {canBringToToday && (
                            <button
                              type="button"
                              onClick={() => {
                                const ok = onCarryToToday(spaceFilter, text);
                                if (ok) {
                                  setCarriedNotice(`Brought to today: "${text}"`);
                                }
                              }}
                              title="Add this to an open slot on today's list"
                              className="shrink-0 mt-[1px] inline-flex items-center gap-1 rounded-[5px] bg-white/[0.08] px-2 py-0.5 text-[10.5px] font-medium text-[#e5e9ee] hover:bg-white/18 hover:text-white transition-colors"
                            >
                              <span>Today</span>
                              <ArrowRight className="w-2.5 h-2.5" aria-hidden="true" />
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
