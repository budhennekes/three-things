import { BackdropCategory, BackdropId } from '../types/threeThings';

export interface BackdropDefinition {
  id: BackdropId;
  name: string;
  category: BackdropCategory;
  imageUrl?: string;
  thumbUrl?: string;
  textureUrl?: string;
  position: string;
  isLight: boolean;
  baseColor: string;
  textColor: string;
  mutedColor: string;
  lineColor: string;
  hoverBg: string;
  scrimBalanced: string;
  scrimDeep: string;
  credit?: string;
}

export const COMPLETION_ART_URL = './assets/ritual/three-to-sea.webp';

export const BACKDROPS: BackdropDefinition[] = [
  // Photographs (real editorial photography + Cobalt Glow)
  {
    id: 'horizon',
    name: 'Horizon',
    category: 'photo',
    imageUrl: './assets/backgrounds/horizon.jpg',
    thumbUrl: './assets/backgrounds/thumbs/horizon.jpg',
    position: '50% 50%',
    isLight: false,
    baseColor: '#192836',
    textColor: '#f7f3e9',
    mutedColor: '#dce5ea',
    lineColor: 'rgba(247, 243, 233, 0.22)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(5, 22, 38, 0.64) 0%, rgba(5, 22, 38, 0.58) 48%, rgba(5, 22, 38, 0.34) 84%, rgba(5, 20, 34, 0.62) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(5, 18, 32, 0.78) 0%, rgba(5, 20, 35, 0.74) 50%, rgba(5, 18, 32, 0.62) 100%)',
    credit: 'Photo by Shaafi Ali on Unsplash',
  },
  {
    id: 'dunes',
    name: 'Dunes',
    category: 'photo',
    imageUrl: './assets/backgrounds/dunes.jpg',
    thumbUrl: './assets/backgrounds/thumbs/dunes.jpg',
    position: '50% 60%',
    isLight: false,
    baseColor: '#281d14',
    textColor: '#fff8e8',
    mutedColor: '#efe5d2',
    lineColor: 'rgba(255, 248, 232, 0.22)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(40, 26, 12, 0.68) 0%, rgba(40, 26, 12, 0.64) 50%, rgba(20, 16, 12, 0.26) 82%, rgba(16, 12, 8, 0.58) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(34, 22, 10, 0.82) 0%, rgba(34, 22, 10, 0.78) 54%, rgba(18, 14, 10, 0.60) 100%)',
    credit: 'Photo by Rafael Peier on Unsplash',
  },
  {
    id: 'pasture',
    name: 'Pasture',
    category: 'photo',
    imageUrl: './assets/backgrounds/pasture.jpg',
    thumbUrl: './assets/backgrounds/thumbs/pasture.jpg',
    position: '55% 55%',
    isLight: false,
    baseColor: '#192d24',
    textColor: '#fffced',
    mutedColor: '#e5eed6',
    lineColor: 'rgba(255, 252, 237, 0.24)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(17, 38, 28, 0.68) 0%, rgba(17, 38, 28, 0.64) 72%, rgba(14, 32, 24, 0.56) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(14, 32, 23, 0.80) 0%, rgba(14, 32, 23, 0.76) 75%, rgba(12, 26, 19, 0.70) 100%)',
    credit: 'Photo by Luca Pozzoli on Unsplash',
  },
  {
    id: 'highland',
    name: 'Highland',
    category: 'photo',
    imageUrl: './assets/backgrounds/highland.jpg',
    thumbUrl: './assets/backgrounds/thumbs/highland.jpg',
    position: '62% 50%',
    isLight: false,
    baseColor: '#152520',
    textColor: '#fff8ea',
    mutedColor: '#e8ede4',
    lineColor: 'rgba(255, 248, 234, 0.22)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(12, 28, 23, 0.66) 0%, rgba(12, 28, 23, 0.62) 48%, rgba(10, 24, 19, 0.68) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(10, 22, 18, 0.80) 0%, rgba(10, 22, 18, 0.76) 50%, rgba(10, 22, 18, 0.80) 100%)',
    credit: 'Photo by frdm on Unsplash',
  },
  {
    id: 'beacon',
    name: 'Beacon',
    category: 'photo',
    imageUrl: './assets/backgrounds/beacon.jpg',
    thumbUrl: './assets/backgrounds/thumbs/beacon.jpg',
    position: '50% 58%',
    isLight: false,
    baseColor: '#16212b',
    textColor: '#fff6e6',
    mutedColor: '#e2e6df',
    lineColor: 'rgba(255, 246, 230, 0.22)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(18, 28, 36, 0.58) 0%, rgba(18, 28, 36, 0.58) 46%, rgba(14, 22, 29, 0.36) 84%, rgba(12, 19, 25, 0.62) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(14, 22, 30, 0.74) 0%, rgba(14, 22, 30, 0.72) 50%, rgba(12, 18, 25, 0.66) 100%)',
    credit: "Photo by Guillaume de l'Estourbeillon on Unsplash",
  },
  {
    id: 'ripples',
    name: 'Ripples',
    category: 'photo',
    imageUrl: './assets/backgrounds/ripples.jpg',
    thumbUrl: './assets/backgrounds/thumbs/ripples.jpg',
    position: '50% 50%',
    isLight: false,
    baseColor: '#172329',
    textColor: '#f7f3ea',
    mutedColor: '#e0e8eb',
    lineColor: 'rgba(247, 243, 234, 0.22)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(14, 24, 30, 0.66) 0%, rgba(14, 24, 30, 0.62) 56%, rgba(12, 20, 26, 0.58) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(11, 20, 25, 0.80) 0%, rgba(11, 20, 25, 0.76) 56%, rgba(10, 18, 23, 0.74) 100%)',
  },
  {
    id: 'pine-quiet',
    name: 'Pine Quiet',
    category: 'photo',
    imageUrl: './assets/backgrounds/pine-quiet.jpg',
    thumbUrl: './assets/backgrounds/thumbs/pine-quiet.jpg',
    position: '50% 45%',
    isLight: false,
    baseColor: '#17251f',
    textColor: '#f5f4e8',
    mutedColor: '#dfe7d9',
    lineColor: 'rgba(245, 244, 232, 0.22)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(19, 34, 27, 0.72) 0%, rgba(19, 34, 27, 0.68) 55%, rgba(16, 28, 22, 0.66) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(15, 27, 21, 0.84) 0%, rgba(15, 27, 21, 0.80) 58%, rgba(13, 24, 19, 0.78) 100%)',
  },
  {
    id: 'cobalt-glow',
    name: 'Cobalt Glow',
    category: 'photo',
    imageUrl: './assets/backgrounds/cobalt-glow.jpg',
    thumbUrl: './assets/backgrounds/thumbs/cobalt-glow.jpg',
    position: '58% 50%',
    isLight: false,
    baseColor: '#0b0d12',
    textColor: '#f6f6f2',
    mutedColor: '#d4dbe6',
    lineColor: 'rgba(246, 246, 242, 0.19)',
    hoverBg: 'rgba(255, 255, 255, 0.11)',
    scrimBalanced:
      'linear-gradient(90deg, rgba(8, 10, 15, 0.44) 0%, rgba(8, 10, 15, 0.28) 58%, rgba(8, 10, 15, 0.18) 100%)',
    scrimDeep:
      'linear-gradient(90deg, rgba(8, 10, 15, 0.64) 0%, rgba(8, 10, 15, 0.48) 62%, rgba(8, 10, 15, 0.36) 100%)',
  },

  // Daylight paintings (original Hermes watercolor/gouache series with protected top/bottom legibility)
  {
    id: 'summer-meadow',
    name: 'Summer Meadow',
    category: 'painting',
    imageUrl: './assets/backgrounds/summer-meadow.jpg',
    thumbUrl: './assets/backgrounds/thumbs/summer-meadow.jpg',
    position: '50% 50%',
    isLight: true,
    baseColor: '#d6e8ae',
    textColor: '#172514',
    mutedColor: '#283d23',
    lineColor: 'rgba(23, 37, 20, 0.22)',
    hoverBg: 'rgba(23, 37, 20, 0.08)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(244, 247, 224, 0.54) 0%, rgba(244, 247, 224, 0.38) 45%, rgba(244, 247, 224, 0.34) 76%, rgba(241, 246, 218, 0.82) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(244, 247, 224, 0.70) 0%, rgba(244, 247, 224, 0.60) 60%, rgba(241, 246, 218, 0.88) 100%)',
  },
  {
    id: 'coastal-terrace',
    name: 'Coastal Terrace',
    category: 'painting',
    imageUrl: './assets/backgrounds/coastal-terrace.jpg',
    thumbUrl: './assets/backgrounds/thumbs/coastal-terrace.jpg',
    position: '50% 50%',
    isLight: true,
    baseColor: '#e8e9dc',
    textColor: '#162821',
    mutedColor: '#2e453d',
    lineColor: 'rgba(22, 40, 33, 0.20)',
    hoverBg: 'rgba(22, 40, 33, 0.08)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(248, 244, 232, 0.58) 0%, rgba(248, 244, 232, 0.42) 48%, rgba(248, 244, 232, 0.42) 78%, rgba(246, 241, 228, 0.84) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(248, 244, 232, 0.74) 0%, rgba(248, 244, 232, 0.64) 62%, rgba(246, 241, 228, 0.90) 100%)',
  },
  {
    id: 'quiet-lake',
    name: 'Quiet Lake',
    category: 'painting',
    imageUrl: './assets/backgrounds/quiet-lake.jpg',
    thumbUrl: './assets/backgrounds/thumbs/quiet-lake.jpg',
    position: '50% 50%',
    isLight: true,
    baseColor: '#dde8ee',
    textColor: '#132720',
    mutedColor: '#264039',
    lineColor: 'rgba(19, 39, 32, 0.20)',
    hoverBg: 'rgba(19, 39, 32, 0.08)',
    scrimBalanced:
      'linear-gradient(180deg, rgba(245, 248, 248, 0.56) 0%, rgba(245, 248, 248, 0.40) 52%, rgba(245, 248, 248, 0.40) 78%, rgba(242, 246, 246, 0.84) 100%)',
    scrimDeep:
      'linear-gradient(180deg, rgba(245, 248, 248, 0.72) 0%, rgba(245, 248, 248, 0.64) 64%, rgba(242, 246, 246, 0.90) 100%)',
  },

  // Solids & tactile neutrals
  {
    id: 'graphite',
    name: 'Graphite',
    category: 'solid',
    textureUrl: './assets/textures/charcoal-grain.png',
    position: '0 0',
    isLight: false,
    baseColor: '#242422',
    textColor: '#f5f0df',
    mutedColor: '#c8c6ba',
    lineColor: 'rgba(245, 240, 223, 0.16)',
    hoverBg: 'rgba(255, 255, 255, 0.10)',
    scrimBalanced:
      'radial-gradient(ellipse 90% 65% at 88% 0%, rgba(62, 62, 56, 0.38) 0%, transparent 66%)',
    scrimDeep:
      'radial-gradient(ellipse 90% 65% at 88% 0%, rgba(44, 44, 40, 0.22) 0%, rgba(0, 0, 0, 0.18) 100%)',
  },
  {
    id: 'paper',
    name: 'Paper',
    category: 'solid',
    textureUrl: './assets/textures/paper-grain.png',
    position: '0 0',
    isLight: true,
    baseColor: '#f5efe3',
    textColor: '#29241d',
    mutedColor: '#5c5244',
    lineColor: 'rgba(41, 36, 29, 0.16)',
    hoverBg: 'rgba(41, 36, 29, 0.07)',
    scrimBalanced:
      'radial-gradient(ellipse 95% 70% at 80% 0%, rgba(255, 251, 242, 0.55) 0%, transparent 68%)',
    scrimDeep:
      'radial-gradient(ellipse 95% 70% at 80% 0%, rgba(255, 251, 242, 0.3) 0%, rgba(228, 218, 200, 0.18) 100%)',
  },
  {
    id: 'sage',
    name: 'Sage',
    category: 'solid',
    position: '0 0',
    isLight: true,
    baseColor: '#d8e2d2',
    textColor: '#223025',
    mutedColor: '#445542',
    lineColor: 'rgba(34, 48, 37, 0.18)',
    hoverBg: 'rgba(34, 48, 37, 0.08)',
    scrimBalanced: 'none',
    scrimDeep: 'linear-gradient(180deg, rgba(34, 48, 37, 0.04) 0%, rgba(34, 48, 37, 0.08) 100%)',
  },
  {
    id: 'sky',
    name: 'Sky',
    category: 'solid',
    position: '0 0',
    isLight: true,
    baseColor: '#d7e5ef',
    textColor: '#1e3343',
    mutedColor: '#3f5669',
    lineColor: 'rgba(30, 51, 67, 0.18)',
    hoverBg: 'rgba(30, 51, 67, 0.08)',
    scrimBalanced: 'none',
    scrimDeep: 'linear-gradient(180deg, rgba(30, 51, 67, 0.04) 0%, rgba(30, 51, 67, 0.08) 100%)',
  },
];

export function getBackdropById(id: string | undefined): BackdropDefinition {
  return BACKDROPS.find((b) => b.id === id) ?? BACKDROPS[0];
}
