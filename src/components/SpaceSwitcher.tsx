import React, { useRef } from 'react';
import { Space } from '../types/threeThings';
import { SubtleNumber } from './Transitions';

interface SpaceSwitcherProps {
  activeSpace: Space;
  onChange: (space: Space) => void;
  personalProgress?: { completed: number; filled: number };
  workProgress?: { completed: number; filled: number };
  isLight: boolean;
  compact?: boolean;
}

const SPACES: { id: Space; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'work', label: 'Work' },
];

/**
 * Neutral raised sliding segmented control from Hermes 0.18.0 surface.css.
 * Scene colors never tint the track or selected thumb.
 */
export function SpaceSwitcher({
  activeSpace,
  onChange,
  personalProgress,
  workProgress,
  isLight,
  compact = false,
}: SpaceSwitcherProps) {
  const buttonRefs = useRef<Record<Space, HTMLButtonElement | null>>({
    personal: null,
    work: null,
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    let target: Space | null = null;
    if (e.key === 'ArrowRight' || e.key === 'End') {
      target = activeSpace === 'personal' || e.key === 'End' ? 'work' : 'personal';
    } else if (e.key === 'ArrowLeft' || e.key === 'Home') {
      target = activeSpace === 'work' || e.key === 'Home' ? 'personal' : 'work';
    }
    if (target && target !== activeSpace) {
      e.preventDefault();
      onChange(target);
      requestAnimationFrame(() => buttonRefs.current[target!]?.focus());
    }
  };

  const progressFor = (space: Space) =>
    space === 'personal' ? personalProgress : workProgress;

  return (
    <div
      role="tablist"
      aria-label="Priority space"
      className={`app-no-drag relative inline-grid grid-cols-2 p-[4px] rounded-[12px] select-none ${
        isLight
          ? 'bg-[#e8e9e6] shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]'
          : 'bg-[#252a31]/95 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[4px] bottom-[4px] left-[4px] w-[calc(50%-4px)] rounded-[8px] ${
          activeSpace === 'work' ? 'translate-x-full' : 'translate-x-0'
        } ${
          isLight
            ? 'bg-[#30343a] shadow-[0_1px_3px_rgba(0,0,0,0.18),inset_0_1px_rgba(255,255,255,0.12)]'
            : 'bg-[#f4f4f1] shadow-[0_1px_3px_rgba(0,0,0,0.24),inset_0_1px_rgba(255,255,255,0.65)]'
        }`}
        style={{
          transition: 'transform var(--tabs-dur) var(--tabs-ease)',
          willChange: 'transform',
        }}
      />

      {SPACES.map((space) => {
        const selected = activeSpace === space.id;
        const prog = progressFor(space.id);
        const showRatio = !compact && prog && prog.filled > 0;

        return (
          <button
            key={space.id}
            ref={(el) => {
              buttonRefs.current[space.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(space.id)}
            onKeyDown={handleKeyDown}
            className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              compact
                ? 'min-w-[78px] h-[28px] px-2.5 text-[12px]'
                : 'min-w-[104px] h-[34px] px-4 text-[14px]'
            } ${
              selected
                ? isLight
                  ? 'text-[#fafaf8]'
                  : 'text-[#24282e]'
                : isLight
                  ? 'text-[#36383c] hover:text-[#181a1d]'
                  : 'text-[#e8e9eb] hover:text-white'
            }`}
          >
            <span>{space.label}</span>
            {showRatio && (
              <span
                className={`inline-flex items-baseline font-mono-num text-[11px] ${
                  selected
                    ? isLight
                      ? 'text-[#fafaf8]/65'
                      : 'text-[#24282e]/55'
                    : isLight
                      ? 'text-[#36383c]/55'
                      : 'text-[#e8e9eb]/50'
                }`}
              >
                <SubtleNumber value={prog.completed} />
                <span>/{prog.filled}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
