export interface SectionItem {
  title: string;
  description: string;
  icon?: string;
  href?: string;
}

export interface SectionStat {
  value: string;
  label: string;
  note?: string;
}

export interface WebsiteSection {
  id?: string;
  type: string;
  eyebrow?: string;
  headline: string;
  subheadline?: string;
  body?: string;
  note?: string;
  items?: SectionItem[];
  cta?: { text: string; href: string };
  secondaryCta?: { text: string; href: string };
  image?: string;
  stats?: SectionStat[];
}
