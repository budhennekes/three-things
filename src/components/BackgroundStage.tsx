import { BackdropDefinition, BACKDROPS } from '../constants/backdrops';
import { ScrimStrength } from '../types/threeThings';

const decodedUrls = new Set<string>();
const inflightDecodes = new Map<string, Promise<void>>();

/**
 * Pre-decodes a local background image off-DOM so switching scenes never flashes
 * a blank frame or causes main-thread decode stutter.
 */
export function preloadBackdropImage(url: string | undefined): Promise<void> {
  if (!url || decodedUrls.has(url)) return Promise.resolve();
  const existing = inflightDecodes.get(url);
  if (existing) return existing;

  const p = new Promise<void>((resolve) => {
    const img = new Image();
    img.src = url;
    const finish = () => {
      decodedUrls.add(url);
      inflightDecodes.delete(url);
      resolve();
    };
    if (typeof img.decode === 'function') {
      img.decode().then(finish).catch(finish);
    } else {
      img.onload = finish;
      img.onerror = finish;
    }
  });
  inflightDecodes.set(url, p);
  return p;
}

/** Quietly warms all chooser thumbnails and full backgrounds in idle time */
export function warmBackdropCache(): void {
  if (typeof window === 'undefined') return;
  const run = () => {
    BACKDROPS.forEach((b) => {
      if (b.thumbUrl) void preloadBackdropImage(b.thumbUrl);
    });
    window.setTimeout(() => {
      BACKDROPS.forEach((b) => {
        if (b.imageUrl) void preloadBackdropImage(b.imageUrl);
      });
    }, 500);
  };
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => void })
    .requestIdleCallback;
  if (typeof ric === 'function') {
    ric(run);
  } else {
    globalThis.setTimeout(run, 300);
  }
}

interface BackgroundStageProps {
  backdrop: BackdropDefinition;
  scrim: ScrimStrength;
}

/**
 * Pure synchronous background layer bound 1:1 with App's displayedBackdrop.
 * Because App only commits displayedBackdrop AFTER preloadBackdropImage() resolves,
 * the background image and text polarity ALWAYS switch in the exact same frame.
 */
export function BackgroundStage({ backdrop, scrim }: BackgroundStageProps) {
  const activeScrim = scrim === 'deep' ? backdrop.scrimDeep : backdrop.scrimBalanced;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ backgroundColor: backdrop.baseColor }}
    >
      {backdrop.imageUrl && (
        <img
          key={backdrop.imageUrl}
          src={backdrop.imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: backdrop.position }}
        />
      )}

      {backdrop.textureUrl && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${backdrop.textureUrl})`,
            backgroundSize: '192px 192px',
            backgroundRepeat: 'repeat',
          }}
        />
      )}

      {activeScrim !== 'none' && (
        <div className="absolute inset-0" style={{ backgroundImage: activeScrim }} />
      )}
    </div>
  );
}
