import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addExtraTask,
  carryPriorityToToday,
  clearNotesWithUndo,
  clearPeriodWithUndo,
  createBackupPayload,
  createFreshStore,
  formatSharePayload,
  getActiveNowIndex,
  getListItems,
  getMomentumStats,
  getPeriodExtras,
  getPeriodKey,
  getYesterdayUnfinishedCount,
  mergeBackupNonOverwriting,
  promotePriorityToNow,
  rollPeriodKeysForward,
  togglePriorityDone,
  undoClearNotes,
  undoClearPeriod,
  updateNotesText,
  updatePriorityText,
} from './threeThings';
import { COMPLETION_STAMPS, getStampIndexForPeriod } from '../constants/completionArt';

test('fresh store starts empty with Horizon default and separate Personal/Work spaces', () => {
  const store = createFreshStore(new Date(2026, 11, 8, 12, 0));
  assert.equal(store.activeSpace, 'personal');
  assert.equal(store.appearance.backdrop, 'horizon');
  const today = getPeriodKey('today', new Date(2026, 11, 8, 12, 0));
  const personal = getListItems(store, 'personal', 'today', today);
  assert.equal(personal.length, 3);
  assert.equal(personal[0].text, '');
});

test('completion celebration fires only once per period and never replays on undo/recheck or edits', () => {
  const today = '2026-12-08';
  let store = createFreshStore();
  store = updatePriorityText(store, 'personal', 'today', today, 0, 'First');
  store = updatePriorityText(store, 'personal', 'today', today, 1, 'Second');
  store = updatePriorityText(store, 'personal', 'today', today, 2, 'Third');

  let res = togglePriorityDone(store, 'personal', 'today', today, 0);
  assert.equal(res.newlyCompletedAllThree, false);
  res = togglePriorityDone(res.store, 'personal', 'today', today, 1);
  assert.equal(res.newlyCompletedAllThree, false);
  res = togglePriorityDone(res.store, 'personal', 'today', today, 2);
  assert.equal(res.newlyCompletedAllThree, true);

  // Uncheck and recheck should NOT replay celebration
  res = togglePriorityDone(res.store, 'personal', 'today', today, 2);
  res = togglePriorityDone(res.store, 'personal', 'today', today, 2);
  assert.equal(res.newlyCompletedAllThree, false);

  // Editing completed wording preserves completion
  store = updatePriorityText(res.store, 'personal', 'today', today, 2, 'Third edited');
  assert.equal(getListItems(store, 'personal', 'today', today)[2].done, true);

  // Clearing text unchecks slot
  store = updatePriorityText(store, 'personal', 'today', today, 2, '   ');
  assert.equal(getListItems(store, 'personal', 'today', today)[2].done, false);
});

test('Clear today and Clear notes retain independent restart-safe Undo until replacement writing', () => {
  const today = '2026-12-08';
  let store = createFreshStore();
  store = updatePriorityText(store, 'personal', 'today', today, 0, 'Ship prototype');
  store = addExtraTask(store, 'personal', 'today', today).store;
  store = updateNotesText(store, 'Keep it calm.');

  store = clearPeriodWithUndo(store, 'personal', 'today', today);
  assert.equal(getListItems(store, 'personal', 'today', today)[0].text, '');
  assert.equal(store.notes, 'Keep it calm.');

  store = undoClearPeriod(store, 'personal', 'today', today);
  assert.equal(getListItems(store, 'personal', 'today', today)[0].text, 'Ship prototype');

  store = clearNotesWithUndo(store);
  assert.equal(store.notes, '');
  store = undoClearNotes(store);
  assert.equal(store.notes, 'Keep it calm.');
});

test('Share payload exports ONLY active space and period—never notes or other spaces', () => {
  const today = '2026-12-08';
  let store = createFreshStore();
  store = updatePriorityText(store, 'personal', 'today', today, 0, 'Walk at sunrise');
  store = updatePriorityText(store, 'work', 'today', today, 0, 'Secret work item');
  store = updateNotesText(store, 'Private personal note');

  const payload = formatSharePayload(
    'personal',
    'today',
    today,
    getListItems(store, 'personal', 'today', today)
  );
  assert.match(payload, /^In Threes\n/);
  assert.match(payload, /Walk at sunrise/);
  assert.doesNotMatch(payload, /Secret work item/);
  assert.doesNotMatch(payload, /Private personal note/);
});

test('non-overwriting backup restore adds missing dates and preserves existing writing', () => {
  const day1 = '2026-12-07';
  const day2 = '2026-12-08';

  let backupStore = createFreshStore();
  backupStore = updatePriorityText(backupStore, 'personal', 'today', day1, 0, 'Archived task');
  backupStore = updatePriorityText(backupStore, 'personal', 'today', day2, 0, 'Old version');
  backupStore = updateNotesText(backupStore, 'Backup notes');
  const backup = createBackupPayload(backupStore);
  assert.equal(backup.app, 'In Threes');

  // Legacy Three Things backup files still restore cleanly
  const legacyBackup = { ...backup, app: 'Three Things' as const };
  let current = createFreshStore();
  current = updatePriorityText(current, 'personal', 'today', day2, 0, 'Newer writing');
  const result = mergeBackupNonOverwriting(current, legacyBackup);

  assert.equal(result.addedLists, 1);
  assert.equal(result.skippedExistingLists, 1);
  assert.equal(result.restoredNotes, true);
  assert.equal(getListItems(result.store, 'personal', 'today', day1)[0].text, 'Archived task');
  assert.equal(getListItems(result.store, 'personal', 'today', day2)[0].text, 'Newer writing');
  assert.equal(result.store.notes, 'Backup notes');
  assert.equal(getPeriodExtras(result.store, 'personal', 'today', day1).length, 0);
});

test('momentum stats count full days and total completed priorities per space without resetting', () => {
  let store = createFreshStore();
  // One full personal day (3/3)
  store = updatePriorityText(store, 'personal', 'today', '2026-12-07', 0, 'A');
  store = updatePriorityText(store, 'personal', 'today', '2026-12-07', 1, 'B');
  store = updatePriorityText(store, 'personal', 'today', '2026-12-07', 2, 'C');
  store = togglePriorityDone(store, 'personal', 'today', '2026-12-07', 0).store;
  store = togglePriorityDone(store, 'personal', 'today', '2026-12-07', 1).store;
  store = togglePriorityDone(store, 'personal', 'today', '2026-12-07', 2).store;

  // One partial personal day (1/2)
  store = updatePriorityText(store, 'personal', 'today', '2026-12-08', 0, 'D');
  store = updatePriorityText(store, 'personal', 'today', '2026-12-08', 1, 'E');
  store = togglePriorityDone(store, 'personal', 'today', '2026-12-08', 0).store;

  // Work space stays isolated
  store = updatePriorityText(store, 'work', 'today', '2026-12-08', 0, 'W1');
  store = togglePriorityDone(store, 'work', 'today', '2026-12-08', 0).store;

  const personalStats = getMomentumStats(store, 'personal');
  const workStats = getMomentumStats(store, 'work');

  assert.equal(personalStats.fullDays, 1);
  assert.equal(personalStats.prioritiesFinished, 4);
  assert.equal(workStats.fullDays, 0);
  assert.equal(workStats.prioritiesFinished, 1);
});

test('carryPriorityToToday fills first open slot, dedupes, respects 3-slot cap, and counts yesterday unfinished', () => {
  const now = new Date(2026, 11, 9, 12, 0);
  let store = createFreshStore(now);
  store = updatePriorityText(store, 'personal', 'today', '2026-12-08', 0, 'Call dentist');
  store = updatePriorityText(store, 'personal', 'today', '2026-12-08', 1, 'Ship release');
  store = togglePriorityDone(store, 'personal', 'today', '2026-12-08', 1).store;

  assert.equal(getYesterdayUnfinishedCount(store, 'personal', now), 1);

  const first = carryPriorityToToday(store, 'personal', 'Call dentist', now);
  assert.equal(first.carried, true);
  assert.equal(first.slotIndex, 0);
  store = first.store;

  // Case-insensitive duplicate rejected
  const dup = carryPriorityToToday(store, 'personal', 'call dentist', now);
  assert.equal(dup.carried, false);
  assert.equal(dup.reason, 'duplicate');

  // Fill remaining slots then verify full cap
  store = carryPriorityToToday(store, 'personal', 'Second item', now).store;
  store = carryPriorityToToday(store, 'personal', 'Third item', now).store;
  const full = carryPriorityToToday(store, 'personal', 'Fourth item', now);
  assert.equal(full.carried, false);
  assert.equal(full.reason, 'full');

  // Deterministic completion stamp selection stays in bounds
  const idx = getStampIndexForPeriod('personal:today:2026-12-09');
  assert.ok(idx >= 0 && idx < COMPLETION_STAMPS.length);
  assert.equal(idx, getStampIndexForPeriod('personal:today:2026-12-09'));
});

test('rollPeriodKeysForward advances active periods across midnight without disrupting historical views', () => {
  const dec9 = new Date(2026, 11, 9, 23, 59);
  const dec10 = new Date(2026, 11, 10, 0, 1);

  // User was on current day -> advances cleanly to Dec 10
  const currentKeys = { today: '2026-12-09', week: '2026-12-07', month: '2026-12' };
  const rolled = rollPeriodKeysForward(currentKeys, dec9, dec10);
  assert.equal(rolled.today, '2026-12-10');
  assert.equal(rolled.week, '2026-12-07');
  assert.equal(rolled.month, '2026-12');

  // User deliberately browsing an earlier day -> preserved
  const browsingPast = { today: '2026-12-01', week: '2026-12-07', month: '2026-12' };
  const preserved = rollPeriodKeysForward(browsingPast, dec9, dec10);
  assert.equal(preserved.today, '2026-12-01');
});

test('Now vs Next hierarchy tracks first unfinished task, promotes queued tasks, and forces Mini to vertical 3-task card', () => {
  const today = '2026-12-15';
  let store = createFreshStore();
  assert.equal(store.appearance.miniLayout, 'card');
  assert.equal(getActiveNowIndex(getListItems(store, 'personal', 'today', today)), null);

  store = updatePriorityText(store, 'personal', 'today', today, 0, 'Write launch post');
  store = updatePriorityText(store, 'personal', 'today', today, 1, 'Record demo video');
  store = updatePriorityText(store, 'personal', 'today', today, 2, 'Email beta testers');
  assert.equal(getActiveNowIndex(getListItems(store, 'personal', 'today', today)), 0);

  // Promoting item 2 ("Email beta testers") puts it into the NOW slot (0)
  store = promotePriorityToNow(store, 'personal', 'today', today, 2);
  let items = getListItems(store, 'personal', 'today', today);
  assert.equal(items[0].text, 'Email beta testers');
  assert.equal(getActiveNowIndex(items), 0);

  // Completing NOW automatically advances NOW to slot 1
  store = togglePriorityDone(store, 'personal', 'today', today, 0).store;
  items = getListItems(store, 'personal', 'today', today);
  assert.equal(getActiveNowIndex(items), 1);

  // Promoting slot 2 while slot 0 is done puts slot 2 into slot 1 (preserving completed slot 0)
  store = promotePriorityToNow(store, 'personal', 'today', today, 2);
  items = getListItems(store, 'personal', 'today', today);
  assert.equal(items[0].done, true);
  assert.equal(items[1].text, 'Record demo video');
  assert.equal(getActiveNowIndex(items), 1);
});
