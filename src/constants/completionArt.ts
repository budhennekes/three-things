import { COMPLETION_ART_URL } from './backdrops';

export interface CompletionStamp {
  id: string;
  title: string;
  headline: string;
  kind: 'image' | 'svg';
  imageUrl?: string;
}

/**
 * Five quiet painterly completion vignettes sharing the app's warm ochre,
 * sage green, and horizon blue pigment palette.
 * Deterministically picked per completed period so each full day feels
 * like a small fresh finish without visual noise.
 */
export const COMPLETION_STAMPS: CompletionStamp[] = [
  {
    id: 'three-to-sea',
    title: 'Three to Sea',
    headline: 'Well done.',
    kind: 'image',
    imageUrl: COMPLETION_ART_URL,
  },
  {
    id: 'sunlit-ridge',
    title: 'Sunlit Ridge',
    headline: 'That’s a full day.',
    kind: 'svg',
  },
  {
    id: 'quiet-horizon',
    title: 'Quiet Horizon',
    headline: 'Clean finish.',
    kind: 'svg',
  },
  {
    id: 'cairn-of-three',
    title: 'Cairn of Three',
    headline: 'Nicely done.',
    kind: 'svg',
  },
  {
    id: 'morning-terrace',
    title: 'Morning Terrace',
    headline: 'All three, done.',
    kind: 'svg',
  },
];

/** Deterministic stamp index for a given space + period key */
export function getStampIndexForPeriod(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % COMPLETION_STAMPS.length;
}
