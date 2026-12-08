import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addExtraTask,
  clearNotesWithUndo,
  clearPeriodWithUndo,
  createBackupPayload,
  createFreshStore,
  formatSharePayload,
  getListItems,
  getPeriodExtras,
  getPeriodKey,
  mergeBackupNonOverwriting,
  togglePriorityDone,
  undoClearNotes,
  undoClearPeriod,
  updateNotesText,
  updatePriorityText,
} from './threeThings';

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

  let current = createFreshStore();
  current = updatePriorityText(current, 'personal', 'today', day2, 0, 'Newer writing');
  const result = mergeBackupNonOverwriting(current, backup);

  assert.equal(result.addedLists, 1);
  assert.equal(result.skippedExistingLists, 1);
  assert.equal(result.restoredNotes, true);
  assert.equal(getListItems(result.store, 'personal', 'today', day1)[0].text, 'Archived task');
  assert.equal(getListItems(result.store, 'personal', 'today', day2)[0].text, 'Newer writing');
  assert.equal(result.store.notes, 'Backup notes');
  assert.equal(getPeriodExtras(result.store, 'personal', 'today', day1).length, 0);
});
