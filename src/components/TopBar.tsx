import { Command, Settings } from 'lucide-react';
import { ViewMode } from '../types/threeThings';
import { AppLogo } from './AppLogo';
import { useSlidingPill } from './Transitions';

interface TopBarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenCommand: () => void;
  onOpenSettings: () => void;
  isLight: boolean;
  isMacElectron: boolean;
}

const MODES: { id: ViewMode; label: string; title: string }[] = [
  { id: 'all', label: 'All three', title: 'Show all three priorities' },
  { id: 'focus', label: 'Focus', title: 'Focus on one priority (⌘⇧F)' },
  { id: 'mini', label: 'Mini', title: 'Floating vertical Mini card (⌘M)' },
];

export function TopBar({
  viewMode,
  onViewModeChange,
  onOpenCommand,
  onOpenSettings,
  isLight,
  isMacElectron,
}: TopBarProps) {
  const { containerRef, pillRef } = useSlidingPill(viewMode);

  const trackClass = isLight
    ? 'bg-[#e8e9e6] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]'
    : 'bg-[#252a31]/95 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)]';

  const pillSurfaceClass = isLight
    ? 'bg-[#30343a] shadow-[0_1px_3px_rgba(0,0,0,0.18),inset_0_1px_rgba(255,255,255,0.12)]'
    : 'bg-[#f4f4f1] shadow-[0_1px_3px_rgba(0,0,0,0.24),inset_0_1px_rgba(255,255,255,0.65)]';

  const activeTextClass = isLight ? 'text-[#fafaf8]' : 'text-[#24282e]';
  const inactiveTextClass = isLight
    ? 'text-[#36383c] hover:text-[#181a1d]'
    : 'text-[#e8e9eb] hover:text-white';

  const utilBtnClass = `app-no-drag inline-flex items-center justify-center gap-1.5 h-8 rounded-[8px] px-2 text-[12px] font-medium transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
    isLight
      ? 'text-[#29241d]/75 hover:bg-[#29241d]/8 hover:text-[#29241d] focus-visible:outline-[#29241d]'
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
        aria-label="In Threes — All three view"
      >
        <AppLogo isLight={isLight} size={26} />
        <span
          className="hidden sm:inline text-[13px] font-medium tracking-[-0.01em]"
          style={{ color: 'var(--tt-text)' }}
        >
          In Threes
        </span>
      </button>

      {/* Right-aligned minimal native control cluster: sliding View tabs · ⌘K · Settings */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div
          ref={containerRef}
          role="group"
          aria-label="View"
          className={`t-tabs app-no-drag flex items-center gap-[2px] p-[3px] rounded-[11px] ${trackClass}`}
        >
          <span
            ref={pillRef}
            aria-hidden="true"
            className={`t-tabs-pill top-[3px] h-[28px] rounded-[8px] ${pillSurfaceClass}`}
          />
          {MODES.map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                title={mode.title}
                onClick={() => onViewModeChange(mode.id)}
                className={`t-tab px-2.5 h-[28px] rounded-[8px] text-[12px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  active ? activeTextClass : inactiveTextClass
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenCommand}
          title="Command menu (⌘K)"
          aria-label="Open command menu"
          className={utilBtnClass}
        >
          <Command className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="keyboard-hint font-mono-num text-[11px]">K</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings & local backup (⌘,)"
          aria-label="Settings and local backup"
          className={utilBtnClass}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
