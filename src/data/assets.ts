export interface PhotoAsset {
  id: string;
  src: string;
  alt: string;
  plate: string;
  title: string;
  mood: string;
  objectPosition: string;
  aspectRatio: string;
}

/**
 * Organized asset mapping for every supplied photograph.
 * Original filenames in `public/images/` and `public/BG/` are preserved intact.
 */
export const REVEAL_BACKGROUND = {
  src: '/BG/reveal-macbook-web.jpg',
  originalSrc: '/BG/MacBook%20Pro%2016_%20-%201.png',
  alt: 'Kalyani smiling warmly in a close-up mirror selfie',
  objectPosition: '42% 38%',
} as const;

export const PHOTOS = {
  hills: {
    id: 'hills',
    src: '/images/WhatsApp%20Image%202026-11-05%20at%2013.53.20.jpeg',
    alt: 'Kalyani framed by misty green hills and overhanging leaves, smiling gently into the distance',
    plate: 'PL. 01',
    title: 'Quiet Altitude',
    mood: 'Open sky & unhurried grace',
    objectPosition: '50% 28%',
    aspectRatio: '3 / 4',
  },
  magenta: {
    id: 'magenta',
    src: '/images/WhatsApp%20Image%202026-12-11%20at%2020.09.20.jpeg',
    alt: 'Kalyani in an embroidered burgundy festive ensemble against warm golden circles and fresh flowers',
    plate: 'PL. 02',
    title: 'In Full Bloom',
    mood: 'Warmth, poise & quiet radiance',
    objectPosition: '50% 22%',
    aspectRatio: '3 / 4',
  },
  doorway: {
    id: 'doorway',
    src: '/images/WhatsApp%20Image%202026-11-05%20at%2013.53.21.jpeg',
    alt: 'Kalyani standing outside a sunlit arched wooden doorway beside lush green plants in a white patterned dress',
    plate: 'PL. 03',
    title: 'Between Light & Leaves',
    mood: 'Effortless stillness & wonder',
    objectPosition: '50% 36%',
    aspectRatio: '3 / 4',
  },
  cafe: {
    id: 'cafe',
    src: '/images/WhatsApp%20Image%202026-11-05%20at%2013.53.16.jpeg',
    alt: 'Kalyani in a mustard knit sweater resting her chin on her hand with a warm candid smile at a cafe table',
    plate: 'PL. 04',
    title: 'Golden Hour, Indoors',
    mood: 'Unfiltered warmth & everyday joy',
    objectPosition: '50% 30%',
    aspectRatio: '3 / 4',
  },
} satisfies Record<string, PhotoAsset>;

export const GALLERY_ORDER: PhotoAsset[] = [
  PHOTOS.hills,
  PHOTOS.cafe,
  PHOTOS.doorway,
  PHOTOS.magenta,
];
