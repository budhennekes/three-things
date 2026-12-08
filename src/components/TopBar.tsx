import { Command, Pin, Settings } from 'lucide-react';
import { ViewMode } from '../types/threeThings';
import { AppLogo } from './AppLogo';

interface TopBarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  alwaysOnTop: boolean;
  onToggleAlwaysOnTop: () => void;
  onOpenCommand: () => void;
  onToggleHelp: () => void;
  helpActive: boolean;
  onOpenSettings: () => void;
  isLight: boolean;
  isMacElectron: boolean;
}

const MODES: { id: ViewMode; label: string; title: string }[] = [
  { id: 'all', label: 'All three', title: 'Show all three priorities' },
  { id: 'focus', label: 'Focus', title: 'Focus on one priority (⌘⇧F)' },
  { id: 'mini', label: 'Mini', title: 'Slim horizontal Mini bar (⌘M)' },
];

export function TopBar({
  viewMode,
  onViewModeChange,
  alwaysOnTop,
  onToggleAlwaysOnTop,
  onOpenCommand,
  onToggleHelp,
  helpActive,
  onOpenSettings,
  isLight,
  isMacElectron,
}: TopBarProps) {
  const trackClass = isLight
    ? 'bg-[#e8e9e6] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]'
    : 'bg-[#252a31]/95 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)]';

  const activePillClass = isLight
    ? 'bg-[#30343a] text-[#fafaf8] shadow-[0_1px_3px_rgba(0,0,0,0.18),inset_0_1px_rgba(255,255,255,0.12)]'
    : 'bg-[#f4f4f1] text-[#24282e] shadow-[0_1px_3px_rgba(0,0,0,0.24),inset_0_1px_rgba(255,255,255,0.65)]';

  const inactivePillClass = isLight
    ? 'text-[#36383c] hover:bg-[#dadcd8]'
    : 'text-[#e8e9eb] hover:bg-[#3a414b]';

  const utilBtnClass = (active = false) =>
    `app-no-drag inline-flex items-center justify-center gap-1.5 h-8 rounded-[8px] px-2 text-[12px] font-medium transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
      isLight
        ? active
          ? 'bg-[#30343a]/12 text-[#25292e] focus-visible:outline-[#29241d]'
          : 'text-[#29241d]/75 hover:bg-[#29241d]/8 hover:text-[#29241d] focus-visible:outline-[#29241d]'
        : active
          ? 'bg-white/18 text-white focus-visible:outline-white'
          : 'text-[#f7f3e9]/78 hover:bg-white/10 hover:text-[#f7f3e9] focus-visible:outline-white'
    }`;

  return (
    <header
      className={`app-drag relative z-20 flex items-center justify-between gap-2 h-[48px] shrink-0 pr-4 ${
        isMacElectron ? 'pl-[84px]' : 'pl-5'
      }`}
    >
      {/* Brand */}
      <button
        type="button"
        onClick={() => onViewModeChange('all')}
        className="app-no-drag flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        aria-label="Three Things — All three view"
      >
        <AppLogo isLight={isLight} size={26} />
        <span
          className="hidden sm:inline text-[13px] font-medium tracking-[-0.01em]"
          style={{ color: 'var(--tt-text)' }}
        >
          Three Things
        </span>
      </button>

      {/* Right-aligned neutral native control cluster */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div
          role="group"
          aria-label="View"
          className={`app-no-drag flex items-center gap-[2px] p-[3px] rounded-[11px] ${trackClass}`}
        >
          {MODES.map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                title={mode.title}
                onClick={() => onViewModeChange(mode.id)}
                className={`px-2.5 h-[28px] rounded-[8px] text-[12px] font-medium transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  active ? activePillClass : inactivePillClass
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleAlwaysOnTop}
          aria-pressed={alwaysOnTop}
          title={alwaysOnTop ? 'Always on top: On (⌘⇧T)' : 'Always on top: Off (⌘⇧T)'}
          aria-label={alwaysOnTop ? 'Disable always on top' : 'Keep window always on top'}
          className={utilBtnClass(alwaysOnTop)}
        >
          <Pin className={`w-3.5 h-3.5 ${alwaysOnTop ? 'fill-current' : ''}`} aria-hidden="true" />
          <span className="hidden md:inline">{alwaysOnTop ? 'Pinned' : 'Pin'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenCommand}
          title="Command menu (⌘K)"
          aria-label="Open command menu"
          className={utilBtnClass(false)}
        >
          <Command className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-mono-num text-[11px]">K</span>
        </button>

        <button
          type="button"
          onClick={onToggleHelp}
          aria-expanded={helpActive}
          title="Show introduction"
          className={utilBtnClass(helpActive)}
        >
          Help
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings & local backup"
          aria-label="Settings and local backup"
          className={utilBtnClass(false)}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
