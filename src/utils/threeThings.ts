import {
  AppearanceSettings,
  BackupPayload,
  ExtraItem,
  PeriodHorizon,
  PriorityItem,
  RestoreResult,
  Space,
  ThreeItems,
  ThreeThingsStore,
} from '../types/threeThings';
import { getBackdropById } from '../constants/backdrops';

export const STORAGE_KEY = 'three-things-proto-v2';

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const LONG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function createEmptyThreeItems(): ThreeItems {
  return [
    { id: 'slot-1', text: '', done: false },
    { id: 'slot-2', text: '', done: false },
    { id: 'slot-3', text: '', done: false },
  ];
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

/** Returns Monday of the week for the given date */
export function getWeekStart(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const day = copy.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return copy;
}

export function getPeriodKey(horizon: PeriodHorizon, anchorDate: Date): string {
  if (horizon === 'today') return toLocalDateKey(anchorDate);
  if (horizon === 'week') return toLocalDateKey(getWeekStart(anchorDate));
  return `${anchorDate.getFullYear()}-${pad2(anchorDate.getMonth() + 1)}`;
}

export function stepPeriodKey(
  horizon: PeriodHorizon,
  currentKey: string,
  delta: number
): string {
  if (horizon === 'today') {
    const d = parseDateKey(currentKey);
    d.setDate(d.getDate() + delta);
    return toLocalDateKey(d);
  }
  if (horizon === 'week') {
    const d = parseDateKey(currentKey);
    d.setDate(d.getDate() + delta * 7);
    return toLocalDateKey(getWeekStart(d));
  }
  const [y, m] = currentKey.split('-').map(Number);
  const next = new Date(y, (m || 1) - 1 + delta, 1, 12, 0, 0);
  return `${next.getFullYear()}-${pad2(next.getMonth() + 1)}`;
}

export function getISOWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function formatPeriodLabel(
  horizon: PeriodHorizon,
  periodKey: string,
  now: Date = new Date()
): { primary: string; secondary: string; isCurrent: boolean } {
  const todayKey = getPeriodKey('today', now);

  if (horizon === 'today') {
    const d = parseDateKey(periodKey);
    const yesterdayKey = stepPeriodKey('today', todayKey, -1);
    const tomorrowKey = stepPeriodKey('today', todayKey, 1);
    const dateStr = `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;

    if (periodKey === todayKey) return { primary: 'Today', secondary: dateStr, isCurrent: true };
    if (periodKey === yesterdayKey) return { primary: 'Yesterday', secondary: dateStr, isCurrent: false };
    if (periodKey === tomorrowKey) return { primary: 'Tomorrow', secondary: dateStr, isCurrent: false };
    return {
      primary: SHORT_DAYS[d.getDay()],
      secondary: d.getFullYear() === now.getFullYear() ? dateStr : `${dateStr}, ${d.getFullYear()}`,
      isCurrent: false,
    };
  }

  if (horizon === 'week') {
    const start = parseDateKey(periodKey);
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 6);
    const currentWeekKey = getPeriodKey('week', now);
    const startStr = `${SHORT_MONTHS[start.getMonth()]} ${start.getDate()}`;
    const endStr =
      start.getMonth() === end.getMonth()
        ? `${end.getDate()}`
        : `${SHORT_MONTHS[end.getMonth()]} ${end.getDate()}`;

    if (periodKey === currentWeekKey) {
      return { primary: 'This week', secondary: `${startStr} – ${endStr}`, isCurrent: true };
    }
    return {
      primary: `Week ${getISOWeekNumber(start)}`,
      secondary: `${startStr} – ${endStr}`,
      isCurrent: false,
    };
  }

  const [y, m] = periodKey.split('-').map(Number);
  const currentMonthKey = getPeriodKey('month', now);
  const monthName = LONG_MONTHS[(m || 1) - 1] ?? 'January';
  return {
    primary: monthName,
    secondary: String(y),
    isCurrent: periodKey === currentMonthKey,
  };
}

export function makeListKey(
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string
): string {
  return `${space}:${horizon}:${periodKey}`;
}

export function getListItems(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string
): ThreeItems {
  const existing = store.lists[makeListKey(space, horizon, periodKey)];
  if (!existing || existing.length !== 3) return createEmptyThreeItems();
  return existing;
}

export function getPeriodExtras(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string
): ExtraItem[] {
  return store.extras[makeListKey(space, horizon, periodKey)] ?? [];
}

export function isListEmpty(items: ThreeItems): boolean {
  return items.every((item) => item.text.trim().length === 0);
}

export function getCompletionSummary(items: ThreeItems): {
  filledCount: number;
  completedCount: number;
  allThreeComplete: boolean;
} {
  let filledCount = 0;
  let completedCount = 0;
  for (const item of items) {
    if (item.text.trim().length > 0) {
      filledCount += 1;
      if (item.done) completedCount += 1;
    }
  }
  return {
    filledCount,
    completedCount,
    allThreeComplete: filledCount === 3 && completedCount === 3,
  };
}

export function updatePriorityText(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  index: 0 | 1 | 2,
  text: string
): ThreeThingsStore {
  const key = makeListKey(space, horizon, periodKey);
  const current = getListItems(store, space, horizon, periodKey);
  const nextItems: ThreeItems = [{ ...current[0] }, { ...current[1] }, { ...current[2] }];
  const trimmedEmpty = text.trim().length === 0;
  nextItems[index] = {
    ...nextItems[index],
    text,
    done: trimmedEmpty ? false : nextItems[index].done,
    completedAt: trimmedEmpty ? undefined : nextItems[index].completedAt,
  };

  // Retire only this period's Undo once replacement writing begins
  const nextUndos = { ...store.undoSnapshots };
  if (!trimmedEmpty && nextUndos[key]) {
    delete nextUndos[key];
  }

  return {
    ...store,
    lists: { ...store.lists, [key]: nextItems },
    undoSnapshots: nextUndos,
    updatedAt: new Date().toISOString(),
  };
}

export function togglePriorityDone(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  index: 0 | 1 | 2
): { store: ThreeThingsStore; newlyCompletedAllThree: boolean } {
  const key = makeListKey(space, horizon, periodKey);
  const current = getListItems(store, space, horizon, periodKey);
  if (current[index].text.trim().length === 0) {
    return { store, newlyCompletedAllThree: false };
  }
  const nextItems: ThreeItems = [{ ...current[0] }, { ...current[1] }, { ...current[2] }];
  const nextDone = !nextItems[index].done;
  nextItems[index] = {
    ...nextItems[index],
    done: nextDone,
    completedAt: nextDone ? new Date().toISOString() : undefined,
  };

  const summary = getCompletionSummary(nextItems);
  const alreadyCelebrated = Boolean(store.celebratedPeriods[key]);
  const newlyCompletedAllThree = nextDone && summary.allThreeComplete && !alreadyCelebrated;

  return {
    store: {
      ...store,
      lists: { ...store.lists, [key]: nextItems },
      celebratedPeriods: newlyCompletedAllThree
        ? { ...store.celebratedPeriods, [key]: true }
        : store.celebratedPeriods,
      updatedAt: new Date().toISOString(),
    },
    newlyCompletedAllThree,
  };
}

export function reorderPriorities(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  fromIndex: 0 | 1 | 2,
  toIndex: 0 | 1 | 2
): ThreeThingsStore {
  if (fromIndex === toIndex) return store;
  const key = makeListKey(space, horizon, periodKey);
  const current = getListItems(store, space, horizon, periodKey);
  const nextItems: ThreeItems = [{ ...current[0] }, { ...current[1] }, { ...current[2] }];
  const temp = nextItems[fromIndex];
  nextItems[fromIndex] = nextItems[toIndex];
  nextItems[toIndex] = temp;

  return {
    ...store,
    lists: { ...store.lists, [key]: nextItems },
    updatedAt: new Date().toISOString(),
  };
}

/** One-click Clear period with independent, atomic, restart-safe Undo */
export function clearPeriodWithUndo(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string
): ThreeThingsStore {
  const key = makeListKey(space, horizon, periodKey);
  const currentItems = getListItems(store, space, horizon, periodKey);
  const currentExtras = getPeriodExtras(store, space, horizon, periodKey);
  if (isListEmpty(currentItems) && currentExtras.length === 0) return store;

  return {
    ...store,
    lists: { ...store.lists, [key]: createEmptyThreeItems() },
    extras: { ...store.extras, [key]: [] },
    undoSnapshots: {
      ...store.undoSnapshots,
      [key]: {
        items: [{ ...currentItems[0] }, { ...currentItems[1] }, { ...currentItems[2] }],
        extras: currentExtras.map((e) => ({ ...e })),
        clearedAt: new Date().toISOString(),
      },
    },
    updatedAt: new Date().toISOString(),
  };
}

export function undoClearPeriod(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string
): ThreeThingsStore {
  const key = makeListKey(space, horizon, periodKey);
  const snap = store.undoSnapshots[key];
  if (!snap) return store;

  const nextUndos = { ...store.undoSnapshots };
  delete nextUndos[key];

  return {
    ...store,
    lists: { ...store.lists, [key]: snap.items },
    extras: { ...store.extras, [key]: snap.extras },
    undoSnapshots: nextUndos,
    updatedAt: new Date().toISOString(),
  };
}

export function addExtraTask(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string
): { store: ThreeThingsStore; extraId: string } {
  const key = makeListKey(space, horizon, periodKey);
  const current = getPeriodExtras(store, space, horizon, periodKey);
  // Reuse an existing blank editor rather than accumulating blanks
  const existingBlank = current.find((e) => e.text.trim().length === 0);
  if (existingBlank) {
    return { store, extraId: existingBlank.id };
  }
  const extraId = `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const nextExtras = [...current, { id: extraId, text: '', done: false }];
  return {
    store: {
      ...store,
      extras: { ...store.extras, [key]: nextExtras },
      updatedAt: new Date().toISOString(),
    },
    extraId,
  };
}

export function updateExtraTaskText(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  extraId: string,
  text: string
): ThreeThingsStore {
  const key = makeListKey(space, horizon, periodKey);
  const current = getPeriodExtras(store, space, horizon, periodKey);
  const trimmedEmpty = text.trim().length === 0;
  const nextExtras = current.map((e) =>
    e.id === extraId
      ? { ...e, text, done: trimmedEmpty ? false : e.done, completedAt: trimmedEmpty ? undefined : e.completedAt }
      : e
  );
  return {
    ...store,
    extras: { ...store.extras, [key]: nextExtras },
    updatedAt: new Date().toISOString(),
  };
}

export function toggleExtraTaskDone(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  extraId: string
): ThreeThingsStore {
  const key = makeListKey(space, horizon, periodKey);
  const current = getPeriodExtras(store, space, horizon, periodKey);
  const nextExtras = current.map((e) => {
    if (e.id !== extraId || e.text.trim().length === 0) return e;
    const nextDone = !e.done;
    return { ...e, done: nextDone, completedAt: nextDone ? new Date().toISOString() : undefined };
  });
  return {
    ...store,
    extras: { ...store.extras, [key]: nextExtras },
    updatedAt: new Date().toISOString(),
  };
}

export function removeExtraTask(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  extraId: string
): ThreeThingsStore {
  const key = makeListKey(space, horizon, periodKey);
  const current = getPeriodExtras(store, space, horizon, periodKey);
  return {
    ...store,
    extras: { ...store.extras, [key]: current.filter((e) => e.id !== extraId) },
    updatedAt: new Date().toISOString(),
  };
}

export function updateNotesText(store: ThreeThingsStore, text: string): ThreeThingsStore {
  return {
    ...store,
    notes: text,
    notesUndo: text.trim().length > 0 ? undefined : store.notesUndo,
    updatedAt: new Date().toISOString(),
  };
}

export function clearNotesWithUndo(store: ThreeThingsStore): ThreeThingsStore {
  if (!store.notes.trim()) return store;
  return {
    ...store,
    notes: '',
    notesUndo: store.notes,
    updatedAt: new Date().toISOString(),
  };
}

export function undoClearNotes(store: ThreeThingsStore): ThreeThingsStore {
  if (!store.notesUndo) return store;
  return {
    ...store,
    notes: store.notesUndo,
    notesUndo: undefined,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Formats ONLY the active space's three priorities for the selected period.
 * Notes, extras, other spaces, and other dates are strictly excluded.
 */
export function formatSharePayload(
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  items: ThreeItems
): string {
  const spaceLabel = space === 'personal' ? 'Personal' : 'Work';
  const periodPrefix = horizon === 'week' ? `Week of ${periodKey}` : periodKey;

  const lines = items
    .map((item, idx) => {
      const clean = item.text.trim();
      if (!clean) return null;
      const box = item.done ? '[x]' : '[ ]';
      return `${box} ${idx + 1}. ${clean}`;
    })
    .filter((line): line is string => line !== null);

  const body = lines.length > 0 ? lines.join('\n') : '(No priorities written yet)';
  return `In Threes\n${spaceLabel} · ${periodPrefix}\n\n${body}`;
}

export function formatReadableJournal(store: ThreeThingsStore): string {
  const sections: string[] = ['In Threes — Readable Export', ''];
  const keys = Object.keys(store.lists).sort();

  for (const key of keys) {
    const items = store.lists[key];
    const extras = (store.extras[key] ?? []).filter((e) => e.text.trim().length > 0);
    if ((!items || isListEmpty(items)) && extras.length === 0) continue;
    const [space, horizon, periodKey] = key.split(':');
    const spaceLabel = space === 'work' ? 'Work' : 'Personal';
    const horizonLabel =
      horizon === 'week' ? 'Week of' : horizon === 'month' ? 'Month' : 'Day';
    sections.push(`${spaceLabel} · ${horizonLabel} ${periodKey}`);
    items?.forEach((item, idx) => {
      const clean = item.text.trim();
      if (clean) {
        sections.push(`  ${item.done ? '[x]' : '[ ]'} ${idx + 1}. ${clean}`);
      }
    });
    if (extras.length > 0) {
      sections.push('  A little extra:');
      extras.forEach((extra) => {
        sections.push(`    ${extra.done ? '[x]' : '[ ]'} ${extra.text.trim()}`);
      });
    }
    sections.push('');
  }

  if (store.notes.trim()) {
    sections.push('Notes');
    sections.push(store.notes.trim());
    sections.push('');
  }

  return sections.join('\n').trim() + '\n';
}

export function createBackupPayload(store: ThreeThingsStore): BackupPayload {
  return {
    app: 'In Threes',
    version: store.version,
    exportedAt: new Date().toISOString(),
    lists: store.lists,
    extras: store.extras,
    notes: store.notes,
    appearance: store.appearance,
  };
}

function isValidThreeItems(candidate: unknown): candidate is ThreeItems {
  if (!Array.isArray(candidate) || candidate.length !== 3) return false;
  return candidate.every(
    (entry) =>
      typeof entry === 'object' &&
      entry !== null &&
      typeof (entry as PriorityItem).text === 'string' &&
      typeof (entry as PriorityItem).done === 'boolean'
  );
}

/**
 * Non-overwriting restore:
 * Adds missing dates/lists, missing extras, and missing Notes page.
 * NEVER replaces an existing non-empty list or existing writing.
 */
export function mergeBackupNonOverwriting(
  currentStore: ThreeThingsStore,
  rawBackup: unknown
): RestoreResult {
  if (typeof rawBackup !== 'object' || rawBackup === null) {
    throw new Error('This file is not a valid In Threes backup.');
  }

  const candidate = rawBackup as Partial<BackupPayload>;
  if (!candidate.lists && candidate.notes === undefined) {
    throw new Error('No priorities or notes were found in this backup file.');
  }

  const nextLists: Record<string, ThreeItems> = { ...currentStore.lists };
  const nextExtras: Record<string, ExtraItem[]> = { ...currentStore.extras };
  let addedLists = 0;
  let skippedExistingLists = 0;

  if (candidate.lists && typeof candidate.lists === 'object') {
    for (const [key, value] of Object.entries(candidate.lists)) {
      if (!isValidThreeItems(value) || isListEmpty(value)) continue;
      const existing = nextLists[key];
      if (existing && !isListEmpty(existing)) {
        skippedExistingLists += 1;
        continue;
      }
      nextLists[key] = [
        { id: value[0].id || 'slot-1', text: value[0].text, done: value[0].done, completedAt: value[0].completedAt },
        { id: value[1].id || 'slot-2', text: value[1].text, done: value[1].done, completedAt: value[1].completedAt },
        { id: value[2].id || 'slot-3', text: value[2].text, done: value[2].done, completedAt: value[2].completedAt },
      ];
      if (candidate.extras && Array.isArray(candidate.extras[key]) && !(nextExtras[key]?.length)) {
        nextExtras[key] = candidate.extras[key].filter(
          (e) => e && typeof e.text === 'string' && e.text.trim().length > 0
        );
      }
      addedLists += 1;
    }
  }

  let nextNotes = currentStore.notes;
  let restoredNotes = false;
  if (!nextNotes.trim() && candidate.notes !== undefined) {
    if (typeof candidate.notes === 'string' && candidate.notes.trim()) {
      nextNotes = candidate.notes;
      restoredNotes = true;
    } else if (typeof candidate.notes === 'object' && candidate.notes !== null) {
      const combined = [candidate.notes.personal, candidate.notes.work]
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .join('\n\n');
      if (combined) {
        nextNotes = combined;
        restoredNotes = true;
      }
    }
  }

  return {
    store: {
      ...currentStore,
      lists: nextLists,
      extras: nextExtras,
      notes: nextNotes,
      updatedAt: new Date().toISOString(),
    },
    addedLists,
    skippedExistingLists,
    restoredNotes,
  };
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  backdrop: 'horizon',
  scrim: 'balanced',
  alwaysOnTop: false,
  soundEnabled: true,
  reducedMotion: false,
  miniLayout: 'live',
  miniSurface: 'glass',
};

export function createFreshStore(now: Date = new Date()): ThreeThingsStore {
  return {
    version: 2,
    activeSpace: 'personal',
    lists: {},
    extras: {},
    celebratedPeriods: {},
    notes: '',
    undoSnapshots: {},
    appearance: { ...DEFAULT_APPEARANCE },
    introDismissed: false,
    miniTipDismissed: false,
    updatedAt: now.toISOString(),
  };
}

export function normalizeStore(raw: unknown, now: Date = new Date()): ThreeThingsStore {
  if (!raw || typeof raw !== 'object') return createFreshStore(now);
  const parsed = raw as Partial<ThreeThingsStore> & { notes?: unknown };
  const notesValue =
    typeof parsed.notes === 'string'
      ? parsed.notes
      : parsed.notes && typeof parsed.notes === 'object'
        ? [
            (parsed.notes as Record<string, unknown>).personal,
            (parsed.notes as Record<string, unknown>).work,
          ]
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .join('\n\n')
        : '';

  const backdrop = getBackdropById(parsed.appearance?.backdrop).id;

  return {
    version: 2,
    activeSpace: parsed.activeSpace === 'work' ? 'work' : 'personal',
    lists: parsed.lists && typeof parsed.lists === 'object' ? parsed.lists : {},
    extras: parsed.extras && typeof parsed.extras === 'object' ? parsed.extras : {},
    celebratedPeriods:
      parsed.celebratedPeriods && typeof parsed.celebratedPeriods === 'object'
        ? parsed.celebratedPeriods
        : {},
    notes: notesValue,
    undoSnapshots:
      parsed.undoSnapshots && typeof parsed.undoSnapshots === 'object'
        ? parsed.undoSnapshots
        : {},
    notesUndo: typeof parsed.notesUndo === 'string' ? parsed.notesUndo : undefined,
    appearance: {
      backdrop,
      scrim: parsed.appearance?.scrim === 'deep' ? 'deep' : 'balanced',
      alwaysOnTop: Boolean(parsed.appearance?.alwaysOnTop),
      soundEnabled:
        typeof parsed.appearance?.soundEnabled === 'boolean'
          ? parsed.appearance.soundEnabled
          : true,
      reducedMotion: Boolean(parsed.appearance?.reducedMotion),
      miniLayout:
        parsed.appearance?.miniLayout === 'card'
          ? 'card'
          : parsed.appearance?.miniLayout === 'bar'
            ? 'bar'
            : 'live',
      miniSurface: parsed.appearance?.miniSurface === 'scene' ? 'scene' : 'glass',
    },
    introDismissed: Boolean(parsed.introDismissed),
    miniTipDismissed: Boolean(parsed.miniTipDismissed),
    updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : now.toISOString(),
  };
}

export function loadStoreLocal(now: Date = new Date()): ThreeThingsStore {
  try {
    const raw =
      (typeof window !== 'undefined' ? window.initialPlannerStore : undefined) ??
      window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshStore(now);
    return normalizeStore(JSON.parse(raw), now);
  } catch {
    return createFreshStore(now);
  }
}

export function saveStoreLocal(store: ThreeThingsStore): void {
  const serialized = JSON.stringify(store);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
  if (typeof window !== 'undefined') {
    window.webkit?.messageHandlers?.persistStore?.postMessage(serialized);
    window.initialPlannerStore = serialized;
  }
}

/**
 * Returns the index of the single primary "NOW" task:
 * the first non-empty, unfinished priority in the list (or null if none).
 */
export function getActiveNowIndex(items: ThreeItems): 0 | 1 | 2 | null {
  for (let i = 0; i < 3; i += 1) {
    if (items[i].text.trim().length > 0 && !items[i].done) {
      return i as 0 | 1 | 2;
    }
  }
  return null;
}

/**
 * Promotes a queued priority to become the active "NOW" task by placing it
 * in the first unfinished slot (preserving completed tasks above it).
 */
export function promotePriorityToNow(
  store: ThreeThingsStore,
  space: Space,
  horizon: PeriodHorizon,
  periodKey: string,
  index: 0 | 1 | 2
): ThreeThingsStore {
  const items = getListItems(store, space, horizon, periodKey);
  const targetSlot = getActiveNowIndex(items);
  if (targetSlot === null || targetSlot === index) return store;

  const key = makeListKey(space, horizon, periodKey);
  const next = [{ ...items[0] }, { ...items[1] }, { ...items[2] }];
  const [moved] = next.splice(index, 1);
  next.splice(targetSlot, 0, moved);

  return {
    ...store,
    lists: { ...store.lists, [key]: next as ThreeItems },
    updatedAt: new Date().toISOString(),
  };
}

export interface MomentumStats {
  fullDays: number;
  prioritiesFinished: number;
}

/**
 * Cumulative, never-resetting momentum for a space:
 * - fullDays: saved daily lists with all 3 priorities completed
 * - prioritiesFinished: total completed priority items across days, weeks, and months
 */
export function getMomentumStats(store: ThreeThingsStore, space: Space): MomentumStats {
  let fullDays = 0;
  let prioritiesFinished = 0;
  const spacePrefix = `${space}:`;
  const dayPrefix = `${space}:today:`;

  for (const [fullKey, items] of Object.entries(store.lists)) {
    if (!fullKey.startsWith(spacePrefix) || !items || items.length !== 3) continue;
    const summary = getCompletionSummary(items);
    prioritiesFinished += summary.completedCount;
    if (fullKey.startsWith(dayPrefix) && summary.allThreeComplete) {
      fullDays += 1;
    }
  }

  return { fullDays, prioritiesFinished };
}

export interface CarryResult {
  store: ThreeThingsStore;
  carried: boolean;
  slotIndex: 0 | 1 | 2 | null;
  reason?: 'empty' | 'duplicate' | 'full';
}

/**
 * Brings an unfinished past priority into the first open slot of Today's list
 * in the same space. Prevents duplicates and never overwrites existing items.
 */
export function carryPriorityToToday(
  store: ThreeThingsStore,
  space: Space,
  text: string,
  now: Date = new Date()
): CarryResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return { store, carried: false, slotIndex: null, reason: 'empty' };
  }

  const todayKey = getPeriodKey('today', now);
  const todayItems = getListItems(store, space, 'today', todayKey);

  const normalizedTarget = cleaned.toLowerCase();
  const alreadyPresent = todayItems.some(
    (item) => item.text.trim().toLowerCase() === normalizedTarget
  );
  if (alreadyPresent) {
    return { store, carried: false, slotIndex: null, reason: 'duplicate' };
  }

  const emptyIndex = todayItems.findIndex((item) => item.text.trim().length === 0);
  if (emptyIndex < 0) {
    return { store, carried: false, slotIndex: null, reason: 'full' };
  }

  const slotIndex = emptyIndex as 0 | 1 | 2;
  const nextStore = updatePriorityText(store, space, 'today', todayKey, slotIndex, cleaned);
  return { store: nextStore, carried: true, slotIndex };
}

/** Counts non-empty unfinished items from yesterday for a quiet morning link */
export function getYesterdayUnfinishedCount(
  store: ThreeThingsStore,
  space: Space,
  now: Date = new Date()
): number {
  const todayKey = getPeriodKey('today', now);
  const yesterdayKey = stepPeriodKey('today', todayKey, -1);
  const items = getListItems(store, space, 'today', yesterdayKey);
  return items.filter((item) => item.text.trim().length > 0 && !item.done).length;
}

/**
 * Automatically advances active period keys across midnight (or week/month boundary)
 * when the user was viewing the current period—while leaving deliberate historical
 * browsing untouched.
 */
export function rollPeriodKeysForward(
  periodKeys: Record<PeriodHorizon, string>,
  prevNow: Date,
  nextNow: Date
): Record<PeriodHorizon, string> {
  const prevToday = getPeriodKey('today', prevNow);
  const nextToday = getPeriodKey('today', nextNow);
  if (prevToday === nextToday) return periodKeys;

  const prevWeek = getPeriodKey('week', prevNow);
  const nextWeek = getPeriodKey('week', nextNow);
  const prevMonth = getPeriodKey('month', prevNow);
  const nextMonth = getPeriodKey('month', nextNow);

  return {
    today: periodKeys.today === prevToday ? nextToday : periodKeys.today,
    week: periodKeys.week === prevWeek ? nextWeek : periodKeys.week,
    month: periodKeys.month === prevMonth ? nextMonth : periodKeys.month,
  };
}
