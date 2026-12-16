export type Space = 'personal' | 'work';

export type Horizon = 'today' | 'week' | 'month' | 'notes';

export type PeriodHorizon = Exclude<Horizon, 'notes'>;

export type ViewMode = 'all' | 'focus' | 'mini';

export type MiniLayout = 'card';

export type MiniSurface = 'glass' | 'ivory' | 'scene';

export type BackdropId =
  | 'horizon'
  | 'dunes'
  | 'pasture'
  | 'highland'
  | 'beacon'
  | 'ripples'
  | 'pine-quiet'
  | 'cobalt-glow'
  | 'summer-meadow'
  | 'coastal-terrace'
  | 'quiet-lake'
  | 'graphite'
  | 'paper'
  | 'sage'
  | 'sky';

export type BackdropCategory = 'photo' | 'painting' | 'solid';

export type ScrimStrength = 'balanced' | 'deep';

export interface PriorityItem {
  id: string;
  text: string;
  done: boolean;
  completedAt?: string;
}

export interface ExtraItem {
  id: string;
  text: string;
  done: boolean;
  completedAt?: string;
}

export type ThreeItems = [PriorityItem, PriorityItem, PriorityItem];

export interface PeriodUndoSnapshot {
  items: ThreeItems;
  extras: ExtraItem[];
  clearedAt: string;
}

export interface AppearanceSettings {
  backdrop: BackdropId;
  scrim: ScrimStrength;
  alwaysOnTop: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  miniLayout: MiniLayout;
  miniSurface: MiniSurface;
}

export interface ThreeThingsStore {
  version: number;
  activeSpace: Space;
  /** Key format: `${space}:${horizon}:${periodKey}` e.g. `personal:today:2026-12-08` */
  lists: Record<string, ThreeItems>;
  /** Optional extras per period key */
  extras: Record<string, ExtraItem[]>;
  /** Tracks periods whose completion painting has already been revealed once */
  celebratedPeriods: Record<string, boolean>;
  /** Single continuous freeform notes page, never auto-cleared */
  notes: string;
  /** Independent restart-safe Undo snapshots per period key */
  undoSnapshots: Record<string, PeriodUndoSnapshot>;
  /** Independent restart-safe Undo for Clear notes */
  notesUndo?: string;
  appearance: AppearanceSettings;
  introDismissed: boolean;
  miniTipDismissed?: boolean;
  updatedAt: string;
}

export interface BackupPayload {
  app: 'In Threes' | 'Three Things';
  version: number;
  exportedAt: string;
  lists: Record<string, ThreeItems>;
  extras?: Record<string, ExtraItem[]>;
  notes: string | Record<Space, string>;
  appearance?: Partial<AppearanceSettings>;
}

export interface RestoreResult {
  store: ThreeThingsStore;
  addedLists: number;
  skippedExistingLists: number;
  restoredNotes: boolean;
}

export interface ElectronBridge {
  isElectron: true;
  platform: string;
  loadStore: () => Promise<ThreeThingsStore | null>;
  saveStore: (store: ThreeThingsStore) => Promise<{ ok: boolean; error?: string }>;
  setViewMode: (
    mode: ViewMode,
    miniLayout?: MiniLayout,
    miniSurface?: MiniSurface
  ) => Promise<void>;
  setMiniSurface: (surface: MiniSurface) => Promise<void>;
  setAlwaysOnTop: (enabled: boolean) => Promise<boolean>;
  getAlwaysOnTop: () => Promise<boolean>;
  getLoginItem: () => Promise<boolean>;
  setLoginItem: (enabled: boolean) => Promise<boolean>;
  saveTextFile: (
    defaultFilename: string,
    content: string
  ) => Promise<{ ok: boolean; path?: string; canceled?: boolean }>;
  shareText: (text: string) => Promise<{ ok: boolean }>;
  getDataPath: () => Promise<string>;
  openMainWindow: (mode?: ViewMode) => Promise<void>;
  hidePopover: () => Promise<void>;
  quitApp?: () => Promise<void>;
  onStoreUpdated: (listener: (store: ThreeThingsStore) => void) => () => void;
  onMenuCommand: (listener: (command: string) => void) => () => void;
}

declare global {
  interface Window {
    threeThingsBridge?: ElectronBridge;
  }
}
