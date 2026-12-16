import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { BACKDROPS } from '../constants/backdrops';
import { BackdropId, Horizon, Space, ViewMode } from '../types/threeThings';
import { canPinWindow, canQuitApp, quitAppNative } from '../utils/appleHost';
import { ModalShell } from './Transitions';

interface CommandAction {
  id: string;
  group: string;
  label: string;
  shortcut?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  alwaysOnTop: boolean;
  soundEnabled: boolean;
  onSetSpace: (space: Space) => void;
  onSetHorizon: (horizon: Horizon) => void;
  onSetViewMode: (mode: ViewMode) => void;
  onSetBackdrop: (backdrop: BackdropId) => void;
  onToggleAlwaysOnTop: () => void;
  onToggleSound: () => void;
  onJumpToday: () => void;
  onOpenHistory: () => void;
  onOpenBackgrounds: () => void;
  onOpenShare: () => void;
  onOpenSettings: () => void;
  onReplayIntro: () => void;
}

export function CommandPalette({
  open,
  onClose,
  alwaysOnTop,
  soundEnabled,
  onSetSpace,
  onSetHorizon,
  onSetViewMode,
  onSetBackdrop,
  onToggleAlwaysOnTop,
  onToggleSound,
  onJumpToday,
  onOpenHistory,
  onOpenBackgrounds,
  onOpenShare,
  onOpenSettings,
  onReplayIntro,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const actions: CommandAction[] = useMemo(
    () => [
      { id: 'space-personal', group: 'Space', label: 'Switch to Personal', shortcut: '⌘1', run: () => onSetSpace('personal') },
      { id: 'space-work', group: 'Space', label: 'Switch to Work', shortcut: '⌘2', run: () => onSetSpace('work') },
      { id: 'mode-all', group: 'View', label: 'All three view', shortcut: 'Esc', run: () => onSetViewMode('all') },
      { id: 'mode-focus', group: 'View', label: 'Enter Focus mode', shortcut: '⌘⇧F', run: () => onSetViewMode('focus') },
      { id: 'mode-mini', group: 'View', label: 'Open floating Mini card', shortcut: '⌘M', run: () => onSetViewMode('mini') },
      ...(canPinWindow()
        ? [{ id: 'toggle-pin', group: 'Window', label: alwaysOnTop ? 'Unpin from top' : 'Keep window always on top', shortcut: '⌘⇧T', run: onToggleAlwaysOnTop }]
        : []),
      { id: 'horizon-today', group: 'Time', label: 'Go to today.', shortcut: '⌘T', run: () => { onSetHorizon('today'); onJumpToday(); } },
      { id: 'horizon-week', group: 'Time', label: 'Go to this week.', run: () => onSetHorizon('week') },
      { id: 'horizon-month', group: 'Time', label: 'Go to this month.', run: () => onSetHorizon('month') },
      { id: 'horizon-notes', group: 'Time', label: 'Open notes', run: () => onSetHorizon('notes') },
      { id: 'open-history', group: 'Time', label: 'View past tasks (History)', shortcut: '⌘H', run: onOpenHistory },
      { id: 'open-bg', group: 'Appearance', label: 'Choose background…', shortcut: '⌘B', run: onOpenBackgrounds },
      { id: 'toggle-sound', group: 'Appearance', label: soundEnabled ? 'Mute completion chime' : 'Enable quiet completion chime', run: onToggleSound },
      { id: 'open-share', group: 'Actions', label: 'Share / export these three', run: onOpenShare },
      { id: 'open-settings', group: 'Actions', label: 'Settings & local backup', shortcut: '⌘,', run: onOpenSettings },
      { id: 'open-help', group: 'Actions', label: 'Replay introduction', run: onReplayIntro },
      ...(canQuitApp()
        ? [{ id: 'quit-app', group: 'Actions', label: 'Quit In Threes', shortcut: '⌘Q', run: quitAppNative }]
        : []),
      ...BACKDROPS.map((b) => ({
        id: `bg-${b.id}`,
        group: 'Scene',
        label: `Background: ${b.name}`,
        run: () => onSetBackdrop(b.id),
      })),
    ],
    [
      alwaysOnTop,
      soundEnabled,
      onSetSpace,
      onSetHorizon,
      onSetViewMode,
      onSetBackdrop,
      onToggleAlwaysOnTop,
      onToggleSound,
      onJumpToday,
      onOpenHistory,
      onOpenBackgrounds,
      onOpenShare,
      onOpenSettings,
      onReplayIntro,
    ]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedIndex(0);
      return;
    }
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const execute = (action: CommandAction | undefined) => {
    if (!action) return;
    action.run();
    onClose();
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      ariaLabel="Command menu"
      backdropClassName="fixed inset-0 z-50 flex items-start justify-center bg-[#080d13]/52 p-4 pt-[13vh]"
      panelClassName="w-full max-w-[468px] overflow-hidden rounded-[16px] bg-[#20262d] text-[#f2f3ef] border border-[#f2f3ef]/16 shadow-[0_24px_70px_rgba(0,0,0,0.56)]"
    >
        <div className="flex items-center gap-3 border-b border-[#f2f3ef]/12 px-4 py-3.5">
          <Search className="w-4 h-4 text-[#c4c9cf] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
                );
              } else if (e.key === 'Enter') {
                e.preventDefault();
                execute(filtered[selectedIndex]);
              }
            }}
            placeholder="Jump to a space, view, or background…"
            aria-label="Filter commands"
            className="w-full bg-transparent text-[14.5px] text-[#f2f3ef] placeholder:text-[#c4c9cf]/70 outline-none"
          />
          <span className="font-mono-num text-[11px] text-[#c4c9cf] shrink-0">ESC</span>
        </div>

        <ul role="listbox" className="max-h-[340px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-[13px] text-[#c4c9cf]">
              No matching commands
            </li>
          ) : (
            filtered.map((action, idx) => {
              const active = idx === selectedIndex;
              return (
                <li key={action.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => execute(action)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                      active
                        ? 'bg-[#f4f4f1] text-[#24282e] font-medium'
                        : 'text-[#f2f3ef]/85 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-[11px] w-[72px] shrink-0 ${
                          active ? 'text-[#24282e]/65' : 'text-[#c4c9cf]/75'
                        }`}
                      >
                        {action.group}
                      </span>
                      <span className="truncate">{action.label}</span>
                    </span>
                    {action.shortcut && (
                      <span
                        className={`keyboard-hint font-mono-num text-[11px] shrink-0 ${
                          active ? 'text-[#24282e]/65' : 'text-[#c4c9cf]/75'
                        }`}
                      >
                        {action.shortcut}
                      </span>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
    </ModalShell>
  );
}
