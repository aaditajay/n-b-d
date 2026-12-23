export type ThemePreset =
  | 'blush'
  | 'burgundy'
  | 'cream'
  | 'pine'
  | 'scrapbook'
  | 'cherry'
  | 'midnight'
  | 'plum';

export type LayoutPreset = 'standard' | 'reversed' | 'centered';

export type AccentColor = 'rose' | 'gold' | 'cherry' | 'pine' | 'cream';

export type SnowIntensity = 'off' | 'soft' | 'normal';

export type SectionType =
  | 'cover'
  | 'justYou'
  | 'notices'
  | 'insecurities'
  | 'scrapbook'
  | 'wishes'
  | 'christmasEve'
  | 'wishForYou'
  | 'oneLastThing'
  | 'presents'
  | 'custom';

export type ContentBlockType = 'paragraph' | 'quote' | 'note' | 'heading';

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  text: string;
}

export interface ImageSlot {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  sticker?: string;
  focalPoint: string; // e.g. "50% 28%"
  tilt?: string; // e.g. "-2.2deg"
}

export interface CoverLine {
  id: string;
  index: string;
  title: string;
}

export interface CoverMeta {
  editionBadge: string;
  dateLabel: string;
  tagline: string;
  subline: string;
  stamp: string;
  coverLines: CoverLine[];
}

export interface NoticeCard {
  id: string;
  tag: string;
  title: string;
  body: string;
}

export interface GiftBoxContent {
  enabled: boolean;
  label: string;
  openLabel: string;
  closeLabel: string;
  noteTitle: string;
  noteBody: string;
}

export interface OrnamentNote {
  id: string;
  color: 'rose' | 'gold' | 'berry';
  label: string;
  title: string;
  text: string;
}

export interface OrnamentsContent {
  enabled: boolean;
  hint: string;
  items: OrnamentNote[];
}

export interface SnowGlobeContent {
  enabled: boolean;
  hint: string;
  shakeLabel: string;
  message: string;
}

export interface LetterContent {
  salutation: string;
  richHtml: string;
  closing: string;
  signature: string;
  alignment: 'left' | 'center' | 'right';
}

export interface PresentItem {
  id: string;
  label: string;
  title: string;
  body: string;
  accent?: 'rose' | 'gold' | 'cherry' | 'pine' | 'plum';
}

export interface PresentsContent {
  items: PresentItem[];
}

export interface SiteSection {
  id: string;
  type: SectionType;
  name: string; // Friendly label inside /ezhuthachan
  enabled: boolean;
  themePreset: ThemePreset;
  layoutPreset: LayoutPreset;
  accentColor: AccentColor;
  showFairyLights: boolean;
  showDecorations: boolean;
  kicker: string;
  heading: string;
  lead: string;
  floatingNote?: string;
  blocks: ContentBlock[];
  images: ImageSlot[];
  coverMeta?: CoverMeta;
  noticeCards?: NoticeCard[];
  giftBox?: GiftBoxContent;
  ornaments?: OrnamentsContent;
  snowGlobe?: SnowGlobeContent;
  presents?: PresentsContent;
  letter?: LetterContent;
}

export interface NavLinkItem {
  id: string;
  label: string;
  targetId: string;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  siteMeta: {
    pageTitle: string;
    themeColor: string;
  };
  nav: {
    showNav: boolean;
    brand: string;
    links: NavLinkItem[];
  };
  opening: {
    eyebrow: string;
    prompt: string;
    buttonLabel: string;
    buttonDoneLabel: string;
    buttonHint?: string;
    afterWishHint: string;
    showFairyLights: boolean;
    snowIntensity: SnowIntensity;
  };
  reveal: {
    kicker: string;
    headline: string;
    subline: string;
    scrollHint: string;
    backgroundImageSrc: string;
    backgroundAlt: string;
    backgroundPosition: string;
    showFairyLights: boolean;
  };
  sections: SiteSection[];
  finalPage: {
    photo: ImageSlot;
    wish: string;
    finalLine: string;
    showArchFrame: boolean;
  };
}

export interface AssetFileInfo {
  filename: string;
  src: string;
  folder: 'images' | 'BG';
  sizeBytes: number;
  modifiedAt: string;
}
