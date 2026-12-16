import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, History, Palette, X } from 'lucide-react';
import { getBackdropById } from './constants/backdrops';
import {
  AppearanceSettings,
  Horizon,
  MiniLayout,
  MiniSurface,
  PeriodHorizon,
  Space,
  ThreeThingsStore,
  ViewMode,
} from './types/threeThings';
import { playAllThreeResolve, playCheckTone } from './utils/sound';
import {
  addExtraTask,
  carryPriorityToToday,
  clearNotesWithUndo,
  clearPeriodWithUndo,
  formatPeriodLabel,
  getActiveNowIndex,
  getCompletionSummary,
  getListItems,
  getPeriodExtras,
  getPeriodKey,
  getYesterdayUnfinishedCount,
  isListEmpty,
  loadStoreLocal,
  makeListKey,
  normalizeStore,
  promotePriorityToNow,
  removeExtraTask,
  reorderPriorities,
  rollPeriodKeysForward,
  saveStoreLocal,
  stepPeriodKey,
  toggleExtraTaskDone,
  togglePriorityDone,
  undoClearNotes,
  undoClearPeriod,
  updateExtraTaskText,
  updateNotesText,
  updatePriorityText,
} from './utils/threeThings';
import { isAppleWebKitHost } from './utils/appleHost';
import { TopBar } from './components/TopBar';
import { SpaceSwitcher } from './components/SpaceSwitcher';
import { PriorityHierarchyRole, PriorityRow } from './components/PriorityRow';
import { InlineIntro, OnboardingStep } from './components/InlineIntro';
import { CompletionRitual } from './components/CompletionRitual';
import { FocusView } from './components/FocusView';
import { MiniView } from './components/MiniView';
import { NotesView } from './components/NotesView';
import { BackgroundModal } from './components/BackgroundModal';
import {
  BackgroundStage,
  preloadBackdropImage,
  warmBackdropCache,
} from './components/BackgroundStage';
import { CommandPalette } from './components/CommandPalette';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal } from './components/ShareModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { MenuBarPopover } from './components/MenuBarPopover';
import { TextSwap } from './components/Transitions';

const HORIZONS: { id: Horizon; label: string }[] = [
  { id: 'today', label: 'today.' },
  { id: 'week', label: 'this week.' },
  { id: 'month', label: 'this month.' },
  { id: 'notes', label: 'notes' },
];

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [store, setStore] = useState<ThreeThingsStore>(() => loadStoreLocal(new Date()));
  const [hydrated, setHydrated] = useState(() => !window.threeThingsBridge);
  const [saveState, setSaveState] = useState<'opening' | 'saved' | 'saving' | 'error'>(
    window.threeThingsBridge ? 'opening' : 'saved'
  );
  const [dataPath, setDataPath] = useState<string | null>(null);

  const [horizon, setHorizon] = useState<Horizon>('today');
  const [periodKeys, setPeriodKeys] = useState<Record<PeriodHorizon, string>>(() => ({
    today: getPeriodKey('today', now),
    week: getPeriodKey('week', now),
    month: getPeriodKey('month', now),
  }));

  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [focusedIndex, setFocusedIndex] = useState<0 | 1 | 2>(0);
  const [introStep, setIntroStep] = useState<OnboardingStep | null>(null);
  const [justFinishedIntro, setJustFinishedIntro] = useState(false);
  const [animatingCelebrationKey, setAnimatingCelebrationKey] = useState<string | null>(null);
  const [focusExtraId, setFocusExtraId] = useState<string | null>(null);

  const [backgroundsOpen, setBackgroundsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [miniFloatingPin, setMiniFloatingPin] = useState(true);
  const [displayedBackdropId, setDisplayedBackdropId] = useState(() => store.appearance.backdrop);

  // Quietly warm thumbnails + full images after startup for instant zero-glitch switching
  useEffect(() => {
    warmBackdropCache();
  }, []);

  // Atomically commit displayedBackdropId ONLY after its image is decoded,
  // guaranteeing background image + text contrast polarity NEVER mismatch.
  useEffect(() => {
    const targetId = store.appearance.backdrop;
    if (targetId === displayedBackdropId) return;
    let cancelled = false;
    const target = getBackdropById(targetId);
    void preloadBackdropImage(target.imageUrl).then(() => {
      if (!cancelled) setDisplayedBackdropId(targetId);
    });
    return () => {
      cancelled = true;
    };
  }, [store.appearance.backdrop, displayedBackdropId]);

  const searchParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isPopoverMode = searchParams?.get('popover') === '1';
  const isMiniWindowMode = searchParams?.get('mini') === '1';

  const rowInputRefs = useRef<(HTMLTextAreaElement | null)[]>([null, null, null]);
  const reorderListRef = useRef<HTMLOListElement | null>(null);
  const reorderCallbackRef = useRef<(from: 0 | 1 | 2, to: 0 | 1 | 2) => void>(() => {});
  const prevNowRef = useRef<Date>(now);
  const saveTimerRef = useRef<number | null>(null);
  const skipNextPersistRef = useRef(false);
  const isMacElectron = Boolean(
    window.threeThingsBridge?.isElectron && window.threeThingsBridge.platform === 'darwin'
  );

  // Hydrate from Electron disk store on startup
  useEffect(() => {
    const bridge = window.threeThingsBridge;
    if (!bridge) {
      setIntroStep((prev) => (prev === null && !store.introDismissed ? 1 : prev));
      return;
    }

    let cancelled = false;
    Promise.all([bridge.loadStore(), bridge.getDataPath()]).then(([diskStore, path]) => {
      if (cancelled) return;
      if (path) setDataPath(path);
      const next = diskStore ? normalizeStore(diskStore, new Date()) : loadStoreLocal(new Date());
      setStore(next);
      setIntroStep(next.introDismissed ? null : 1);
      setHydrated(true);
      setSaveState('saved');
      void bridge.setAlwaysOnTop(next.appearance.alwaysOnTop);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh clock every minute AND automatically roll current today/week/month forward across midnight
  useEffect(() => {
    const tick = () => {
      const nextNow = new Date();
      const prevNow = prevNowRef.current;
      prevNowRef.current = nextNow;
      setNow(nextNow);
      setPeriodKeys((prev) => rollPeriodKeysForward(prev, prevNow, nextNow));
    };
    const timer = window.setInterval(tick, 60_000);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', tick);
    };
  }, []);

  // Receive live updates from sibling Electron window (main <-> menu bar popover)
  useEffect(() => {
    const bridge = window.threeThingsBridge;
    if (!bridge?.onStoreUpdated) return;
    return bridge.onStoreUpdated((incoming) => {
      skipNextPersistRef.current = true;
      setStore(normalizeStore(incoming, new Date()));
    });
  }, []);

  // Persist to localStorage immediately + debounced atomic write to Electron disk
  useEffect(() => {
    if (!hydrated) return;
    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      saveStoreLocal(store);
      return;
    }
    saveStoreLocal(store);
    const bridge = window.threeThingsBridge;
    if (!bridge) {
      setSaveState('saved');
      return;
    }

    setSaveState('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      bridge.saveStore(store).then((res) => {
        setSaveState(res.ok ? 'saved' : 'error');
      });
    }, 120);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [store, hydrated]);

  // Sync reduced-motion preference on root
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', store.appearance.reducedMotion);
  }, [store.appearance.reducedMotion]);

  // Listen to native macOS menu & tray commands
  useEffect(() => {
    const bridge = window.threeThingsBridge;
    if (!bridge) return;
    return bridge.onMenuCommand((cmd) => {
      if (cmd === 'command-palette') setCommandOpen((v) => !v);
      else if (cmd === 'view-all') handleViewModeChange('all');
      else if (cmd === 'view-focus') handleViewModeChange('focus');
      else if (cmd === 'view-mini') handleViewModeChange('mini');
      else if (cmd === 'toggle-pin') handleToggleAlwaysOnTop();
      else if (cmd === 'open-settings') setSettingsOpen(true);
      else if (cmd === 'open-share') setShareOpen(true);
      else if (cmd === 'open-backgrounds') setBackgroundsOpen(true);
      else if (cmd === 'replay-intro') setIntroStep(1);
    });
  });

  const activeSpace = store.activeSpace;
  const activePeriodHorizon: PeriodHorizon = horizon === 'notes' ? 'today' : horizon;
  const activePeriodKey = periodKeys[activePeriodHorizon];
  const activeListKey = makeListKey(activeSpace, activePeriodHorizon, activePeriodKey);

  const currentItems = useMemo(
    () => getListItems(store, activeSpace, activePeriodHorizon, activePeriodKey),
    [store, activeSpace, activePeriodHorizon, activePeriodKey]
  );

  const currentExtras = useMemo(
    () => getPeriodExtras(store, activeSpace, activePeriodHorizon, activePeriodKey),
    [store, activeSpace, activePeriodHorizon, activePeriodKey]
  );

  const personalSummary = useMemo(
    () => getCompletionSummary(getListItems(store, 'personal', activePeriodHorizon, activePeriodKey)),
    [store, activePeriodHorizon, activePeriodKey]
  );

  const workSummary = useMemo(
    () => getCompletionSummary(getListItems(store, 'work', activePeriodHorizon, activePeriodKey)),
    [store, activePeriodHorizon, activePeriodKey]
  );

  const activeSummary = activeSpace === 'personal' ? personalSummary : workSummary;
  const periodMeta = useMemo(
    () => formatPeriodLabel(activePeriodHorizon, activePeriodKey, now),
    [activePeriodHorizon, activePeriodKey, now]
  );

  const backdrop = getBackdropById(displayedBackdropId);
  const isLight = backdrop.isLight;

  const hasPeriodUndo = Boolean(store.undoSnapshots[activeListKey]);
  const listIsEmpty = isListEmpty(currentItems) && currentExtras.length === 0;
  const yesterdayUnfinished = useMemo(
    () => getYesterdayUnfinishedCount(store, activeSpace, now),
    [store, activeSpace, now]
  );
  const canClearCurrent =
    horizon !== 'notes' &&
    !listIsEmpty &&
    (activePeriodHorizon !== 'today' || periodMeta.isCurrent);

  const handleViewModeChange = useCallback(
    (nextMode: ViewMode, overrideMiniLayout?: MiniLayout) => {
      if (nextMode === 'focus') {
        if (horizon === 'notes') setHorizon('today');
        const firstUnfinished = currentItems.findIndex((i) => i.text.trim() && !i.done);
        setFocusedIndex((firstUnfinished >= 0 ? firstUnfinished : 0) as 0 | 1 | 2);
      }
      if (nextMode === 'mini') {
        setMiniFloatingPin(true);
        const layoutToUse = overrideMiniLayout ?? store.appearance.miniLayout;
        const surfaceToUse = store.appearance.miniSurface;
        if (window.threeThingsBridge) {
          void window.threeThingsBridge.setViewMode('mini', layoutToUse, surfaceToUse);
          return;
        }
        setViewMode('mini');
        return;
      }
      setViewMode(nextMode);
      void window.threeThingsBridge?.setViewMode(
        nextMode,
        store.appearance.miniLayout,
        store.appearance.miniSurface
      );
    },
    [horizon, currentItems, store.appearance.miniLayout, store.appearance.miniSurface]
  );

  const handleOpenFocusForItem = useCallback(
    (index: 0 | 1 | 2) => {
      if (isMiniWindowMode && window.threeThingsBridge) {
        void window.threeThingsBridge.openMainWindow('focus');
        return;
      }
      setFocusedIndex(index);
      setViewMode('focus');
      void window.threeThingsBridge?.setViewMode('focus');
    },
    [isMiniWindowMode]
  );

  const handleMiniLayoutChange = useCallback(
    (nextLayout: MiniLayout) => {
      setStore((prev) => ({
        ...prev,
        appearance: { ...prev.appearance, miniLayout: nextLayout },
        updatedAt: new Date().toISOString(),
      }));
      void window.threeThingsBridge?.setViewMode('mini', nextLayout, store.appearance.miniSurface);
    },
    [store.appearance.miniSurface]
  );

  const handleMiniSurfaceChange = useCallback((nextSurface: MiniSurface) => {
    setStore((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, miniSurface: nextSurface },
      updatedAt: new Date().toISOString(),
    }));
    void window.threeThingsBridge?.setMiniSurface(nextSurface);
  }, []);

  // Sync Mini layout & floating pin state when hosted inside Bitrig native Apple shell
  const appleWindowLayout = viewMode === 'mini' ? store.appearance.miniLayout : 'all';
  useEffect(() => {
    window.webkit?.messageHandlers?.miniWindow?.postMessage(appleWindowLayout);
  }, [appleWindowLayout]);

  const applePinned = viewMode === 'mini' ? miniFloatingPin : store.appearance.alwaysOnTop;
  useEffect(() => {
    window.webkit?.messageHandlers?.pinWindow?.postMessage(applePinned);
  }, [applePinned]);

  const handleToggleAlwaysOnTop = useCallback(() => {
    if (!window.webkit?.messageHandlers?.pinWindow && !window.threeThingsBridge) return;
    if (isMiniWindowMode || viewMode === 'mini') {
      setMiniFloatingPin((prev) => {
        const next = !prev;
        void window.threeThingsBridge?.setAlwaysOnTop(next);
        return next;
      });
      return;
    }
    setStore((prev) => {
      const next = !prev.appearance.alwaysOnTop;
      void window.threeThingsBridge?.setAlwaysOnTop(next);
      return {
        ...prev,
        appearance: { ...prev.appearance, alwaysOnTop: next },
        updatedAt: new Date().toISOString(),
      };
    });
  }, [isMiniWindowMode, viewMode]);

  const handleJumpToCurrentPeriod = useCallback(() => {
    setPeriodKeys((prev) => ({
      ...prev,
      [activePeriodHorizon]: getPeriodKey(activePeriodHorizon, now),
    }));
  }, [activePeriodHorizon, now]);

  const handleStepPeriod = useCallback(
    (delta: number) => {
      setPeriodKeys((prev) => ({
        ...prev,
        [activePeriodHorizon]: stepPeriodKey(activePeriodHorizon, prev[activePeriodHorizon], delta),
      }));
    },
    [activePeriodHorizon]
  );

  // Superhuman-fast global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        return;
      }
      if (mod && key === 'b' && !e.shiftKey) {
        e.preventDefault();
        setBackgroundsOpen((v) => !v);
        return;
      }
      if (mod && key === 'h') {
        e.preventDefault();
        setHistoryOpen((v) => !v);
        return;
      }
      if (mod && key === ',') {
        e.preventDefault();
        setSettingsOpen((v) => !v);
        return;
      }
      if (mod && key === '1') {
        e.preventDefault();
        setStore((prev) => ({ ...prev, activeSpace: 'personal' }));
        return;
      }
      if (mod && key === '2') {
        e.preventDefault();
        setStore((prev) => ({ ...prev, activeSpace: 'work' }));
        return;
      }
      if (mod && e.shiftKey && key === 'f') {
        e.preventDefault();
        handleViewModeChange(viewMode === 'focus' ? 'all' : 'focus');
        return;
      }
      if (mod && key === 'm' && !e.shiftKey) {
        e.preventDefault();
        if (isMiniWindowMode) {
          void window.threeThingsBridge?.openMainWindow('all');
        } else {
          handleViewModeChange(viewMode === 'mini' ? 'all' : 'mini');
        }
        return;
      }
      if (mod && e.shiftKey && key === 't') {
        e.preventDefault();
        handleToggleAlwaysOnTop();
        return;
      }
      if (mod && key === 't' && !e.shiftKey) {
        e.preventDefault();
        setHorizon('today');
        handleJumpToCurrentPeriod();
        return;
      }
      if (mod && e.key === '[') {
        e.preventDefault();
        if (horizon !== 'notes') handleStepPeriod(-1);
        return;
      }
      if (mod && e.key === ']') {
        e.preventDefault();
        if (horizon !== 'notes') handleStepPeriod(1);
        return;
      }
      if (
        e.key === 'Escape' &&
        !commandOpen &&
        !historyOpen &&
        !backgroundsOpen &&
        !shareOpen &&
        !settingsOpen
      ) {
        if (isMiniWindowMode) {
          e.preventDefault();
          void window.threeThingsBridge?.openMainWindow('all');
        } else if (viewMode !== 'all') {
          e.preventDefault();
          handleViewModeChange('all');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    viewMode,
    horizon,
    commandOpen,
    historyOpen,
    backgroundsOpen,
    shareOpen,
    settingsOpen,
    handleViewModeChange,
    handleToggleAlwaysOnTop,
    handleJumpToCurrentPeriod,
    handleStepPeriod,
  ]);

  const dismissIntro = () => {
    setIntroStep(null);
    setJustFinishedIntro(true);
    setStore((prev) => (prev.introDismissed ? prev : { ...prev, introDismissed: true }));
  };

  const handleUpdateAppearance = (patch: Partial<AppearanceSettings>) => {
    setStore((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleChangePriorityText = (index: 0 | 1 | 2, text: string) => {
    if (introStep !== null && text.trim().length > 0) {
      setIntroStep(null);
    }
    setStore((prev) => {
      const next = updatePriorityText(
        prev,
        prev.activeSpace,
        activePeriodHorizon,
        activePeriodKey,
        index,
        text
      );
      return text.trim().length > 0 && !next.introDismissed
        ? { ...next, introDismissed: true }
        : next;
    });
  };

  const handleTogglePriorityDone = (index: 0 | 1 | 2) => {
    const wasDone = currentItems[index].done;
    const hasText = currentItems[index].text.trim().length > 0;
    if (!hasText) return;

    setStore((prev) => {
      const result = togglePriorityDone(
        prev,
        prev.activeSpace,
        activePeriodHorizon,
        activePeriodKey,
        index
      );
      if (result.newlyCompletedAllThree) {
        playAllThreeResolve(prev.appearance.soundEnabled);
        const key = makeListKey(prev.activeSpace, activePeriodHorizon, activePeriodKey);
        setAnimatingCelebrationKey(key);
        window.setTimeout(() => setAnimatingCelebrationKey((curr) => (curr === key ? null : curr)), 1200);
      } else if (!wasDone) {
        playCheckTone(prev.appearance.soundEnabled);
      }
      return result.store;
    });
  };

  const handleReorderPriority = (from: 0 | 1 | 2, to: 0 | 1 | 2) => {
    setStore((prev) =>
      reorderPriorities(prev, prev.activeSpace, activePeriodHorizon, activePeriodKey, from, to)
    );
    requestAnimationFrame(() => rowInputRefs.current[to]?.focus());
  };

  const handlePromoteToNow = (index: 0 | 1 | 2) => {
    setStore((prev) =>
      promotePriorityToNow(prev, prev.activeSpace, activePeriodHorizon, activePeriodKey, index)
    );
  };

  reorderCallbackRef.current = (from, to) => {
    setStore((prev) =>
      reorderPriorities(prev, prev.activeSpace, activePeriodHorizon, activePeriodKey, from, to)
    );
  };

  // transitions.dev 37 · Pointer-driven drag-to-reorder on the 01/02/03 handles
  useEffect(() => {
    const list = reorderListRef.current;
    if (!list) return;

    let drag: {
      item: HTMLElement;
      rows: HTMLElement[];
      from: number;
      to: number;
      startY: number;
      step: number;
    } | null = null;
    let pending: { run: () => void; timer: number } | null = null;

    const getStep = () => {
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const first = list.children[0] as HTMLElement | undefined;
      return (first ? first.getBoundingClientRect().height : 72) + gap;
    };
    const readDropMs = () => {
      const v = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--reorder-drop')
      );
      return Number.isFinite(v) ? v : 260;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-drag-handle="true"]') || e.button !== 0) return;
      const item = target.closest('.t-reorder-item') as HTMLElement | null;
      if (!item) return;

      if (pending) {
        window.clearTimeout(pending.timer);
        pending.run();
      }
      const rows = Array.from(list.children) as HTMLElement[];
      const from = rows.indexOf(item);
      if (from < 0) return;

      e.preventDefault();
      drag = {
        item,
        rows,
        from,
        to: from,
        startY: e.clientY,
        step: getStep(),
      };
      try {
        item.setPointerCapture(e.pointerId);
      } catch {
        // Non-fatal
      }
      item.classList.add('is-dragging');
      item.style.setProperty('--dy', '0px');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!drag) return;
      const dy = e.clientY - drag.startY;
      drag.item.style.setProperty('--dy', `${dy}px`);

      const to = Math.max(
        0,
        Math.min(drag.rows.length - 1, drag.from + Math.round(dy / drag.step))
      );
      if (to === drag.to) return;
      drag.to = to;

      drag.rows.forEach((row, i) => {
        if (row === drag!.item) return;
        let shift = 0;
        if (drag!.from < to && i > drag!.from && i <= to) shift = -drag!.step;
        if (drag!.from > to && i >= to && i < drag!.from) shift = drag!.step;
        row.style.transform = `translateY(${shift}px)`;
      });
    };

    const endDrag = () => {
      if (!drag) return;
      const d = drag;
      drag = null;
      d.item.classList.remove('is-dragging');
      d.item.style.setProperty('--rest', `${(d.to - d.from) * d.step}px`);
      d.item.classList.add('is-settling');

      const run = () => {
        if (!pending) return;
        pending = null;
        d.rows.forEach((row) => {
          row.style.transition = 'none';
          row.style.transform = '';
          row.style.removeProperty('--dy');
          row.style.removeProperty('--rest');
        });
        d.item.classList.remove('is-settling');
        if (d.from !== d.to) {
          reorderCallbackRef.current(d.from as 0 | 1 | 2, d.to as 0 | 1 | 2);
        }
        void list.offsetHeight;
        d.rows.forEach((row) => {
          row.style.transition = '';
        });
      };
      pending = { run, timer: window.setTimeout(run, readDropMs()) };
    };

    list.addEventListener('pointerdown', onPointerDown);
    list.addEventListener('pointermove', onPointerMove);
    list.addEventListener('pointerup', endDrag);
    list.addEventListener('pointercancel', endDrag);

    return () => {
      if (pending) window.clearTimeout(pending.timer);
      list.removeEventListener('pointerdown', onPointerDown);
      list.removeEventListener('pointermove', onPointerMove);
      list.removeEventListener('pointerup', endDrag);
      list.removeEventListener('pointercancel', endDrag);
    };
  }, [horizon, viewMode]);

  const handleCycleMiniHorizon = () => {
    const order: PeriodHorizon[] = ['today', 'week', 'month'];
    const idx = order.indexOf(activePeriodHorizon);
    setHorizon(order[(idx + 1) % order.length]);
  };

  const clearButtonLabel =
    activePeriodHorizon === 'today'
      ? 'Clear today'
      : activePeriodHorizon === 'week'
        ? 'Clear week'
        : 'Clear month';

  const clearedStatusLabel =
    activePeriodHorizon === 'today'
      ? 'Today cleared.'
      : activePeriodHorizon === 'week'
        ? 'This week cleared.'
        : 'This month cleared.';

  if (isPopoverMode) {
    const todayKey = getPeriodKey('today', now);
    const todayItems = getListItems(store, activeSpace, 'today', todayKey);
    const todayLabel = formatPeriodLabel('today', todayKey, now);
    return (
      <MenuBarPopover
        space={activeSpace}
        onSpaceChange={(s) => setStore((prev) => ({ ...prev, activeSpace: s }))}
        dateLabel={todayLabel.secondary}
        items={todayItems}
        onChangeText={(idx, text) =>
          setStore((prev) => updatePriorityText(prev, prev.activeSpace, 'today', todayKey, idx, text))
        }
        onToggleDone={(idx) => {
          const wasDone = todayItems[idx].done;
          if (!todayItems[idx].text.trim()) return;
          setStore((prev) => {
            const res = togglePriorityDone(prev, prev.activeSpace, 'today', todayKey, idx);
            if (res.newlyCompletedAllThree) {
              playAllThreeResolve(prev.appearance.soundEnabled);
            } else if (!wasDone) {
              playCheckTone(prev.appearance.soundEnabled);
            }
            return res.store;
          });
        }}
        onOpenFullWindow={() => void window.threeThingsBridge?.openMainWindow('all')}
        onOpenMini={() => void window.threeThingsBridge?.openMainWindow('mini')}
        onQuitApp={() => void window.threeThingsBridge?.quitApp?.()}
      />
    );
  }

  if (isMiniWindowMode) {
    const miniSurface = store.appearance.miniSurface;
    const isGlassSurface = miniSurface === 'glass';
    const isIvorySurface = miniSurface === 'ivory';
    return (
      <div
        className="relative flex h-full w-full flex-col overflow-hidden rounded-[22px]"
        style={
          {
            '--tt-text': isGlassSurface
              ? '#faf7f0'
              : isIvorySurface
                ? '#1f1b16'
                : backdrop.textColor,
            '--tt-muted': isGlassSurface
              ? 'rgba(218, 224, 234, 0.68)'
              : isIvorySurface
                ? 'rgba(41, 35, 28, 0.56)'
                : backdrop.mutedColor,
            '--tt-line': isGlassSurface
              ? 'rgba(255, 255, 255, 0.1)'
              : isIvorySurface
                ? 'rgba(41, 35, 28, 0.1)'
                : backdrop.lineColor,
            '--tt-hover-bg': isGlassSurface
              ? 'rgba(255, 255, 255, 0.1)'
              : isIvorySurface
                ? 'rgba(41, 35, 28, 0.06)'
                : backdrop.hoverBg,
            color: isGlassSurface
              ? '#faf7f0'
              : isIvorySurface
                ? '#1f1b16'
                : backdrop.textColor,
          } as React.CSSProperties
        }
      >
        {miniSurface === 'scene' && (
          <BackgroundStage backdrop={backdrop} scrim={store.appearance.scrim} />
        )}
        <div className="relative z-10 flex h-full w-full flex-col overflow-hidden">
          <MiniView
            space={activeSpace}
            onSpaceChange={(s) => setStore((prev) => ({ ...prev, activeSpace: s }))}
            horizon={activePeriodHorizon}
            onCycleHorizon={handleCycleMiniHorizon}
            layout={store.appearance.miniLayout}
            onChangeLayout={handleMiniLayoutChange}
            surface={store.appearance.miniSurface}
            onChangeSurface={handleMiniSurfaceChange}
            items={currentItems}
            onChangeText={handleChangePriorityText}
            onToggleDone={handleTogglePriorityDone}
            onPromoteToNow={handlePromoteToNow}
            onOpenFocus={handleOpenFocusForItem}
            onExpand={() => void window.threeThingsBridge?.openMainWindow('all')}
            alwaysOnTop={miniFloatingPin}
            onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
            isLight={isLight}
            isStandaloneWindow={true}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={
        {
          '--tt-text': backdrop.textColor,
          '--tt-muted': backdrop.mutedColor,
          '--tt-line': backdrop.lineColor,
          '--tt-hover-bg': backdrop.hoverBg,
          color: backdrop.textColor,
        } as React.CSSProperties
      }
    >
      <BackgroundStage
        backdrop={backdrop}
        scrim={store.appearance.scrim}
      />
      <div className="relative z-10 flex h-full w-full flex-col overflow-hidden">
      {/* Dedicated full-screen 3-step onboarding ritual: zero workspace chrome until finished or skipped */}
      {introStep !== null ? (
        <InlineIntro
          step={introStep}
          activeBackdropId={store.appearance.backdrop}
          soundEnabled={store.appearance.soundEnabled}
          onToggleSound={() =>
            handleUpdateAppearance({ soundEnabled: !store.appearance.soundEnabled })
          }
          onSelectBackdrop={(id) => handleUpdateAppearance({ backdrop: id })}
          onStepChange={(next) => setIntroStep(next)}
          onCommitFirstPriority={(text) => {
            setIntroStep(null);
            setJustFinishedIntro(true);
            setHorizon('today');
            setStore((prev) => {
              const todayKey = getPeriodKey('today', now);
              const updated = updatePriorityText(prev, prev.activeSpace, 'today', todayKey, 0, text);
              return { ...updated, introDismissed: true };
            });
            requestAnimationFrame(() => rowInputRefs.current[1]?.focus());
          }}
          onSkip={dismissIntro}
          isLight={isLight}
          isMacElectron={isMacElectron}
        />
      ) : viewMode === 'mini' ? (
        <MiniView
          space={activeSpace}
          onSpaceChange={(s) => setStore((prev) => ({ ...prev, activeSpace: s }))}
          horizon={activePeriodHorizon}
          onCycleHorizon={handleCycleMiniHorizon}
          layout={store.appearance.miniLayout}
          onChangeLayout={handleMiniLayoutChange}
          surface={store.appearance.miniSurface}
          onChangeSurface={handleMiniSurfaceChange}
          items={currentItems}
          onChangeText={handleChangePriorityText}
          onToggleDone={handleTogglePriorityDone}
          onPromoteToNow={handlePromoteToNow}
          onOpenFocus={handleOpenFocusForItem}
          onExpand={() => handleViewModeChange('all')}
          alwaysOnTop={miniFloatingPin}
          onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
          isLight={isLight}
          isStandaloneWindow={false}
        />
      ) : (
        <div
          className={`flex flex-1 flex-col h-full w-full overflow-hidden ${
            justFinishedIntro ? 't-workspace-enter' : ''
          }`}
        >
          <TopBar
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            onOpenCommand={() => setCommandOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            isLight={isLight}
            isMacElectron={isMacElectron}
          />

          {viewMode === 'focus' ? (
            <main className="relative z-10 flex flex-1 flex-col overflow-y-auto">
              <FocusView
                space={activeSpace}
                periodLabel={`${periodMeta.primary} · ${periodMeta.secondary}`}
                items={currentItems}
                focusedIndex={focusedIndex}
                onSelectIndex={setFocusedIndex}
                onToggleDone={handleTogglePriorityDone}
                onChangeText={handleChangePriorityText}
                onExitFocus={() => handleViewModeChange('all')}
                isLight={isLight}
              />
            </main>
          ) : (
            <main className="relative z-10 flex-1 overflow-y-auto">
              <div className="mx-auto flex min-h-full w-full max-w-[780px] flex-col px-6 sm:px-9 pt-4 sm:pt-6 pb-8">
                {/* Editorial Georgia serif horizon navigation */}
                <nav
                  aria-label="Priorities and notes"
                  className="flex flex-wrap items-baseline gap-x-5 sm:gap-x-7 gap-y-1"
                >
                  {HORIZONS.map((tab) => {
                    const active = horizon === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setHorizon(tab.id)}
                        className="font-horizon pb-1 text-[23px] sm:text-[28px] leading-[1.25] transition-colors duration-100 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4"
                        style={{
                          color: active ? 'var(--tt-text)' : 'var(--tt-muted)',
                          opacity: active ? 1 : 0.72,
                          textDecoration: active ? 'underline' : 'none',
                          textDecorationThickness: '1px',
                          textUnderlineOffset: '7px',
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>

                {horizon === 'notes' ? (
                  <NotesView
                    value={store.notes}
                    hasUndo={Boolean(store.notesUndo)}
                    onChange={(val) => setStore((prev) => updateNotesText(prev, val))}
                    onClearNotes={() => setStore((prev) => clearNotesWithUndo(prev))}
                    onUndoClearNotes={() => setStore((prev) => undoClearNotes(prev))}
                  />
                ) : (
                  <>
                    {/* Date stepper + Back to today + Clear / Undo */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 -ml-2">
                        <button
                          type="button"
                          onClick={() => handleStepPeriod(-1)}
                          aria-label="Previous period"
                          title="Previous (⌘[)"
                          className="tt-hover inline-flex items-center justify-center w-9 h-9 rounded-[8px] transition-colors"
                          style={{ color: 'var(--tt-muted)' }}
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        </button>

                        <p
                          className="px-1 text-[12.5px] font-mono-num"
                          style={{ color: 'var(--tt-muted)' }}
                          aria-live="polite"
                        >
                          <TextSwap text={`${periodMeta.primary} · ${periodMeta.secondary}`} />
                        </p>

                        <button
                          type="button"
                          onClick={() => handleStepPeriod(1)}
                          aria-label="Next period"
                          title="Next (⌘])"
                          className="tt-hover inline-flex items-center justify-center w-9 h-9 rounded-[8px] transition-colors"
                          style={{ color: 'var(--tt-muted)' }}
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>

                        {!periodMeta.isCurrent && (
                          <button
                            type="button"
                            onClick={handleJumpToCurrentPeriod}
                            className="ml-2 h-8 px-1.5 text-[12px] font-medium underline underline-offset-4"
                            style={{ color: 'var(--tt-text)' }}
                          >
                            Back to today
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-[12px]">
                        <button
                          type="button"
                          onClick={() => setHistoryOpen(true)}
                          title="Browse past days and rhythm (⌘H)"
                          className="tt-hover inline-flex items-center gap-1.5 h-8 px-2 rounded-[7px] transition-colors"
                          style={{ color: 'var(--tt-muted)' }}
                        >
                          <History className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Past</span>
                        </button>

                        {hasPeriodUndo && listIsEmpty ? (
                          <span
                            role="status"
                            className="flex items-center gap-2"
                            style={{ color: 'var(--tt-muted)' }}
                          >
                            <span>{clearedStatusLabel}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setStore((prev) =>
                                  undoClearPeriod(prev, activeSpace, activePeriodHorizon, activePeriodKey)
                                )
                              }
                              className="h-8 font-medium underline underline-offset-4"
                              style={{ color: 'var(--tt-text)' }}
                            >
                              Undo
                            </button>
                          </span>
                        ) : canClearCurrent ? (
                          <button
                            type="button"
                            onClick={() =>
                              setStore((prev) =>
                                clearPeriodWithUndo(prev, activeSpace, activePeriodHorizon, activePeriodKey)
                              )
                            }
                            className="h-8 underline underline-offset-4 hover:opacity-100 opacity-80 transition-opacity"
                            style={{ color: 'var(--tt-muted)' }}
                          >
                            {clearButtonLabel}
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {/* Neutral raised Personal / Work switch */}
                    <div className="mt-4">
                      <SpaceSwitcher
                        activeSpace={activeSpace}
                        onChange={(s: Space) => setStore((prev) => ({ ...prev, activeSpace: s }))}
                        personalProgress={{
                          completed: personalSummary.completedCount,
                          filled: personalSummary.filledCount,
                        }}
                        workProgress={{
                          completed: workSummary.completedCount,
                          filled: workSummary.filledCount,
                        }}
                        isLight={isLight}
                      />
                    </div>

                    {/* Three direct-on-scene priorities with clear NOW vs UP NEXT hierarchy */}
                    {(() => {
                      const activeNowIndex = getActiveNowIndex(currentItems);
                      const firstUpNextIndex =
                        activeNowIndex !== null
                          ? currentItems.findIndex(
                              (it, i) => i > activeNowIndex && !it.done
                            )
                          : -1;
                      return (
                        <ol
                          ref={reorderListRef}
                          aria-label={`${periodMeta.primary}'s three priorities`}
                          className="t-reorder mt-4"
                        >
                          {currentItems.map((item, idx) => {
                            const role: PriorityHierarchyRole = item.done
                              ? 'done'
                              : activeNowIndex === idx
                                ? 'now'
                                : activeNowIndex === null && listIsEmpty && idx === 0
                                  ? 'empty-lead'
                                  : 'next';
                            return (
                              <PriorityRow
                                key={item.id}
                                index={idx as 0 | 1 | 2}
                                item={item}
                                role={role}
                                showUpNextDivider={
                                  !activeSummary.allThreeComplete &&
                                  firstUpNextIndex === idx
                                }
                                onChangeText={(text) => handleChangePriorityText(idx as 0 | 1 | 2, text)}
                                onToggleDone={() => handleTogglePriorityDone(idx as 0 | 1 | 2)}
                                onPromoteToNow={
                                  role === 'next' && item.text.trim().length > 0
                                    ? () => handlePromoteToNow(idx as 0 | 1 | 2)
                                    : undefined
                                }
                                onMoveUp={
                                  idx > 0
                                    ? () => handleReorderPriority(idx as 0 | 1 | 2, (idx - 1) as 0 | 1 | 2)
                                    : undefined
                                }
                                onMoveDown={
                                  idx < 2
                                    ? () => handleReorderPriority(idx as 0 | 1 | 2, (idx + 1) as 0 | 1 | 2)
                                    : undefined
                                }
                                onFocusItem={() => handleOpenFocusForItem(idx as 0 | 1 | 2)}
                                onNavigateRow={(delta) => {
                                  const next = idx + delta;
                                  if (next >= 0 && next <= 2) {
                                    rowInputRefs.current[next]?.focus();
                                  }
                                }}
                                inputRef={(el) => {
                                  rowInputRefs.current[idx] = el;
                                }}
                                isLight={isLight}
                                isLast={idx === 2}
                                condensed={activeSummary.allThreeComplete}
                              />
                            );
                          })}
                        </ol>
                      );
                    })()}

                    {/* Quiet contextual tip once user has started writing (dismissible forever) */}
                    {horizon === 'today' &&
                      periodMeta.isCurrent &&
                      introStep === null &&
                      store.introDismissed &&
                      !store.miniTipDismissed &&
                      activeSummary.filledCount >= 2 &&
                      !activeSummary.allThreeComplete && (
                        <div className="mt-5 flex items-center justify-center">
                          <div
                            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px]"
                            style={{
                              backgroundColor: isLight
                                ? 'rgba(41, 36, 29, 0.06)'
                                : 'rgba(247, 243, 233, 0.07)',
                              color: 'var(--tt-muted)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setStore((prev) => ({ ...prev, miniTipDismissed: true }));
                                handleViewModeChange('mini');
                              }}
                              className="hover:underline underline-offset-4"
                              style={{ color: 'var(--tt-text)' }}
                            >
                              Try Live Activity Mini<span className="keyboard-hint font-mono-num"> (⌘M)</span>
                            </button>
                            {!isAppleWebKitHost() && (
                              <>
                                <span aria-hidden="true" className="opacity-45">·</span>
                                <span>
                                  or Menu Bar from any app (<span className="font-mono-num">⌘⇧3</span>)
                                </span>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setStore((prev) => ({ ...prev, miniTipDismissed: true }))
                              }
                              aria-label="Dismiss tip"
                              className="ml-0.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-white/15 transition-colors"
                              style={{ color: 'var(--tt-muted)' }}
                            >
                              <X className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}

                    {/* Quiet morning whisper when Today is blank & Yesterday had unfinished items */}
                    {horizon === 'today' &&
                      periodMeta.isCurrent &&
                      listIsEmpty &&
                      introStep === null &&
                      yesterdayUnfinished > 0 && (
                        <div className="mt-5 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => setHistoryOpen(true)}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] tt-hover transition-colors"
                            style={{ color: 'var(--tt-muted)' }}
                          >
                            <span>
                              Yesterday had {yesterdayUnfinished}{' '}
                              {yesterdayUnfinished === 1 ? 'unfinished item' : 'unfinished items'}
                            </span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span
                              className="underline underline-offset-4"
                              style={{ color: 'var(--tt-text)' }}
                            >
                              Review in Past
                            </span>
                          </button>
                        </div>
                      )}

                    {/* Quiet completion ending + rotating painterly vignettes + A little extra */}
                    {activeSummary.allThreeComplete && (
                      <CompletionRitual
                        periodSeed={activeListKey}
                        animateReveal={animatingCelebrationKey === activeListKey}
                        extras={currentExtras}
                        onAddExtra={() => {
                          setStore((prev) => {
                            const { store: nextStore, extraId } = addExtraTask(
                              prev,
                              activeSpace,
                              activePeriodHorizon,
                              activePeriodKey
                            );
                            setFocusExtraId(extraId);
                            return nextStore;
                          });
                        }}
                        onUpdateExtraText={(id, text) =>
                          setStore((prev) =>
                            updateExtraTaskText(
                              prev,
                              activeSpace,
                              activePeriodHorizon,
                              activePeriodKey,
                              id,
                              text
                            )
                          )
                        }
                        onToggleExtraDone={(id) =>
                          setStore((prev) =>
                            toggleExtraTaskDone(
                              prev,
                              activeSpace,
                              activePeriodHorizon,
                              activePeriodKey,
                              id
                            )
                          )
                        }
                        onRemoveExtra={(id) =>
                          setStore((prev) =>
                            removeExtraTask(
                              prev,
                              activeSpace,
                              activePeriodHorizon,
                              activePeriodKey,
                              id
                            )
                          )
                        }
                        focusExtraId={focusExtraId}
                        onClearFocusExtra={() => setFocusExtraId(null)}
                        isLight={isLight}
                      />
                    )}
                  </>
                )}
              </div>
            </main>
          )}

          {/* Fixed quiet workspace footer outside the scroll area */}
          <footer className="relative z-10 mx-auto flex w-full max-w-[780px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 sm:px-9 py-3 shrink-0 text-[12px]">
            <div className="flex items-center gap-3">
              <span role="status" style={{ color: 'var(--tt-muted)' }}>
                {saveState === 'error'
                  ? 'Could not save to disk'
                  : saveState === 'opening'
                    ? 'Opening…'
                    : isAppleWebKitHost()
                      ? 'Saved on this device'
                      : 'Saved on this Mac'}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--tt-muted)', opacity: 0.45 }}>
                ·
              </span>
              <button
                type="button"
                onClick={() => setBackgroundsOpen(true)}
                title="Change background (⌘B)"
                className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                style={{ color: 'var(--tt-text)' }}
              >
                <Palette className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                <span>Background · {backdrop.name}</span>
              </button>
            </div>

            {horizon !== 'notes' && (
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="hover:underline underline-offset-4"
                style={{ color: 'var(--tt-text)' }}
              >
                Share / export
              </button>
            )}
          </footer>
        </div>
      )}

      {/* Protected neutral dialogs */}
      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        store={store}
        activeSpace={activeSpace}
        now={now}
        onSelectPeriod={(space, nextHorizon, key) => {
          setStore((prev) => ({ ...prev, activeSpace: space }));
          setHorizon(nextHorizon);
          setPeriodKeys((prev) => ({ ...prev, [nextHorizon]: key }));
          if (viewMode !== 'all') handleViewModeChange('all');
        }}
        onCarryToToday={(space, text) => {
          const preview = carryPriorityToToday(store, space, text, now);
          if (!preview.carried) return false;
          setStore((prev) => {
            const res = carryPriorityToToday(prev, space, text, now);
            return res.carried ? res.store : prev;
          });
          return true;
        }}
      />

      <BackgroundModal
        open={backgroundsOpen}
        onClose={() => setBackgroundsOpen(false)}
        appearance={store.appearance}
        onUpdate={handleUpdateAppearance}
      />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        space={activeSpace}
        horizon={activePeriodHorizon}
        periodKey={activePeriodKey}
        items={currentItems}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        store={store}
        dataPath={dataPath}
        onRestoreStore={(next) => setStore(next)}
        onUpdateAppearance={handleUpdateAppearance}
        onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
        onOpenBackgrounds={() => setBackgroundsOpen(true)}
        onReplayWelcome={() => {
          setHorizon('today');
          if (viewMode !== 'all') handleViewModeChange('all');
          setIntroStep(1);
        }}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        alwaysOnTop={viewMode === 'mini' ? miniFloatingPin : store.appearance.alwaysOnTop}
        soundEnabled={store.appearance.soundEnabled}
        onSetSpace={(s) => setStore((prev) => ({ ...prev, activeSpace: s }))}
        onSetHorizon={(h) => {
          setHorizon(h);
          if (viewMode !== 'all') handleViewModeChange('all');
        }}
        onSetViewMode={handleViewModeChange}
        onSetBackdrop={(id) => handleUpdateAppearance({ backdrop: id })}
        onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
        onToggleSound={() =>
          handleUpdateAppearance({ soundEnabled: !store.appearance.soundEnabled })
        }
        onJumpToday={handleJumpToCurrentPeriod}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenBackgrounds={() => setBackgroundsOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onReplayIntro={() => setIntroStep(1)}
      />
      </div>
    </div>
  );
}
