import { useEffect, useState } from 'react';
import { BACKDROPS, getBackdropById } from '../constants/backdrops';
import {
  AppearanceSettings,
  BackdropCategory,
  BackdropId,
  ScrimStrength,
} from '../types/threeThings';

interface BackgroundModalProps {
  open: boolean;
  onClose: () => void;
  appearance: AppearanceSettings;
  onUpdate: (patch: Partial<AppearanceSettings>) => void;
}

const CATEGORIES: { id: BackdropCategory; label: string }[] = [
  { id: 'photo', label: 'Photographs' },
  { id: 'painting', label: 'Paintings' },
  { id: 'solid', label: 'Solids' },
];

/**
 * Glitch-free Background chooser:
 * - Uses tiny pre-generated 400px thumbnails (~10–40KB) instead of decoding full-size photos.
 * - Click-to-select (no hover-strobing across light/dark themes when moving your cursor).
 * - Smooth GPU cross-fade handled by <BackgroundStage /> once decoded.
 */
export function BackgroundModal({
  open,
  onClose,
  appearance,
  onUpdate,
}: BackgroundModalProps) {
  const [category, setCategory] = useState<BackdropCategory>(() =>
    getBackdropById(appearance.backdrop).category
  );

  useEffect(() => {
    if (!open) return;
    setCategory(getBackdropById(appearance.backdrop).category);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const visibleScenes = BACKDROPS.filter((b) => b.category === category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080d13]/52 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bg-chooser-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[432px] max-h-[92vh] overflow-y-auto rounded-[16px] bg-[#20262d] p-4 text-[#f2f3ef] border border-[#f2f3ef]/15 shadow-[0_18px_52px_rgba(0,0,0,0.48)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="bg-chooser-title" className="text-[20px] font-[550] tracking-[-0.025em]">
            Background
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3 rounded-[8px] text-[13px] font-[550] text-[#f2f3ef] hover:bg-white/10 transition-colors"
          >
            Done
          </button>
        </div>

        {/* Category switcher */}
        <div
          role="tablist"
          aria-label="Background collection"
          className="mt-3.5 grid grid-cols-3 gap-1 p-1 rounded-[10px] bg-[#161b21]"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`h-8 rounded-[7px] text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'bg-[#f4f4f1] text-[#24282e]'
                    : 'text-[#c4c9cf] hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Lightweight dedicated thumbnails with authored scrims */}
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          {visibleScenes.map((scene) => {
            const selected = appearance.backdrop === scene.id;
            return (
              <button
                key={scene.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onUpdate({ backdrop: scene.id as BackdropId })}
                className="group text-left rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2f3ef]"
              >
                <span
                  className={`relative block h-[60px] w-full overflow-hidden rounded-[8px] transition-shadow ${
                    selected
                      ? 'outline-2 outline-offset-[3px] outline-[#f2f3ef]'
                      : 'ring-1 ring-white/12 group-hover:ring-white/40'
                  }`}
                  style={{ backgroundColor: scene.baseColor }}
                >
                  {scene.thumbUrl && (
                    <img
                      src={scene.thumbUrl}
                      alt=""
                      loading="eager"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ objectPosition: scene.position }}
                    />
                  )}
                  {scene.textureUrl && (
                    <span
                      className="absolute inset-0"
                      style={{
                        backgroundImage: `url(${scene.textureUrl})`,
                        backgroundSize: '192px 192px',
                        backgroundRepeat: 'repeat',
                      }}
                    />
                  )}
                  {scene.scrimBalanced !== 'none' && (
                    <span
                      className="absolute inset-0"
                      style={{ backgroundImage: scene.scrimBalanced }}
                    />
                  )}
                </span>
                <span className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] text-[#f2f3ef]">{scene.name}</span>
                  {scene.isLight && (
                    <span className="text-[10.5px] text-[#c4c9cf]/70">Light</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Contrast strength */}
        <div className="mt-3 pt-3 border-t border-[#f2f3ef]/14 flex items-center justify-between gap-4">
          <p className="text-[13px] font-medium text-[#f2f3ef]">Reading contrast</p>
          <div className="inline-grid grid-cols-2 gap-1 p-1 rounded-[9px] bg-[#161b21]">
            {(
              [
                { id: 'balanced', label: 'Balanced' },
                { id: 'deep', label: 'Deep' },
              ] as { id: ScrimStrength; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={appearance.scrim === opt.id}
                onClick={() => onUpdate({ scrim: opt.id })}
                className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
                  appearance.scrim === opt.id
                    ? 'bg-[#f4f4f1] text-[#24282e]'
                    : 'text-[#c4c9cf] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
