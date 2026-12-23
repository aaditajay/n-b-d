import type { SiteSection } from '../../types/content';
import { CoverSection } from './CoverSection';
import { JustYouSection } from './JustYouSection';
import { NoticesSection } from './NoticesSection';
import { InsecuritiesSection } from './InsecuritiesSection';
import { ScrapbookSection } from './ScrapbookSection';
import { WishesSection } from './WishesSection';
import { ChristmasEveSection } from './ChristmasEveSection';
import { WishForYouSection } from './WishForYouSection';
import { OneLastThingSection } from './OneLastThingSection';
import { PresentsSection } from './PresentsSection';
import { CustomSection } from './CustomSection';

interface SectionRendererProps {
  section: SiteSection;
}

export function SectionRenderer({ section }: SectionRendererProps) {
  if (!section.enabled) return null;

  switch (section.type) {
    case 'cover':
      return <CoverSection section={section} />;
    case 'justYou':
      return <JustYouSection section={section} />;
    case 'notices':
      return <NoticesSection section={section} />;
    case 'insecurities':
      return <InsecuritiesSection section={section} />;
    case 'scrapbook':
      return <ScrapbookSection section={section} />;
    case 'wishes':
      return <WishesSection section={section} />;
    case 'christmasEve':
      return <ChristmasEveSection section={section} />;
    case 'wishForYou':
      return <WishForYouSection section={section} />;
    case 'oneLastThing':
      return <OneLastThingSection section={section} />;
    case 'presents':
      return <PresentsSection section={section} />;
    case 'custom':
    default:
      return <CustomSection section={section} />;
  }
}
