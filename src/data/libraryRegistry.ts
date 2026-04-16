/**
 * Component Library Registry
 * Central catalog of all premium React components.
 * Used by Component Library page, Website Builder, and AI Assistant.
 */
import type { LibraryComponent, ComponentCategory } from '../types/funnelTypes';

export const COMPONENT_REGISTRY: LibraryComponent[] = [
  {
    id: 'hero-aurora',
    name: 'Hero Aurora',
    description: 'Magic UI / Aceternity Hero Section mit glow-effekten und Framer Motion.',
    category: 'hero',
    tags: ['hero', 'landing', 'aurora', 'premium'],
    industries: ['all'],
    defaultContent: { headline: 'Willkommen in der Zukunft.', subline: 'Endlevel Design für alle Plattformen.' },
  },
  {
    id: 'bento-grid',
    name: 'Bento Grid',
    description: 'Apple-style animiertes Bento-Grid.',
    category: 'features',
    tags: ['features', 'grid', 'bento'],
    industries: ['all'],
    defaultContent: { headline: 'Features', subline: 'Alles was du brauchst.' },
  },
  {
    id: 'marquee-trust',
    name: 'Trust Marquee',
    description: 'Infinite scrolling logos.',
    category: 'features',
    tags: ['social proof', 'logos', 'marquee'],
    industries: ['all'],
    defaultContent: { headline: 'Trusted By' },
  },
  {
    id: 'pricing-animated',
    name: 'Pricing Animated',
    description: '3D Hover-Karten Pricing Tabelle.',
    category: 'pricing',
    tags: ['pricing', '3d'],
    industries: ['all'],
    defaultContent: { headline: 'Preise' },
  },
  {
    id: 'contact-terminal',
    name: 'Contact Terminal',
    description: 'Tech-Formular mit Glow.',
    category: 'contact',
    tags: ['form', 'contact', 'terminal'],
    industries: ['all'],
    defaultContent: { headline: 'Kontakt' },
  },
  {
    id: 'faq-accordion',
    name: 'FAQ Accordion',
    description: 'Weiches, animiertes Accordion.',
    category: 'features',
    tags: ['faq', 'accordion'],
    industries: ['all'],
    defaultContent: { headline: 'Häufige Fragen' },
  },
  {
    id: 'footer-premium',
    name: 'Footer Premium',
    description: 'Ultra cleaner Footer mit Navigation.',
    category: 'contact',
    tags: ['footer'],
    industries: ['all'],
    defaultContent: { companyName: 'Endlevel', tagline: 'Future of Web' },
  },
  {
    id: 'hero-video',
    name: 'Hero Hintergrund Video',
    description: 'Hero Bereich mit Vollbild Video im Hintergrund und starken CTA.',
    category: 'hero',
    tags: ['video', 'hero', 'premium'],
    industries: ['all'],
    defaultContent: { headline: 'Next-Gen', subline: 'Video Hero' },
  },
  {
    id: 'hero-split',
    name: 'Hero Split Screen',
    description: 'Moderne Two-Column Split Hero Section. Ein klares Bild, starke Typografie.',
    category: 'hero',
    tags: ['hero', 'split', 'image'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'trust-ticker',
    name: 'Logo Ticker',
    description: 'Horizontal scrollendes Logo-Band für Trust und Social Proof.',
    category: 'features',
    tags: ['trust', 'logos', 'social-proof'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'bento-features',
    name: 'Bento Grid Features',
    description: 'Hochmodernes Apple-style Bento Layout.',
    category: 'features',
    tags: ['grid', 'bento', 'modern'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'minimal-features',
    name: 'Minimalistische Vorteile',
    description: 'Auf das wesentliche reduziertes Two-Column Listen-Layout.',
    category: 'features',
    tags: ['clean', 'list'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'hover-cards',
    name: 'Interaktive Hover Cards',
    description: 'Drei Karten mit flüssigen Hover-Effekten und Gradient Reveal.',
    category: 'features',
    tags: ['cards', 'hover', 'animated'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'stat-counters',
    name: 'Zahlen & Fakten',
    description: 'Counter-Elemente für harte Fakten und Erfolge.',
    category: 'stats',
    tags: ['numbers', 'counter'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'pricing-tiers',
    name: 'Premium Pricing Tiers',
    description: 'Drei Preis-Pakete mit Hover-Skalierung, Highlight Card.',
    category: 'pricing',
    tags: ['prices', 'packages'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'roster-team',
    name: 'Team Raster',
    description: 'Kompakte Übersicht des Teams mit Profilbildern.',
    category: 'team',
    tags: ['team', 'staff'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'whatsapp-btn',
    name: 'WhatsApp Direkt Chat',
    description: 'Call-to-Action Element für direkten WhatsApp Support.',
    category: 'contact',
    tags: ['chat', 'support', 'whatsapp'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'opening-hours',
    name: 'Öffnungszeiten Business',
    description: 'Minimalistischer Kasten für Geschäfts- oder Praxiszeiten.',
    category: 'contact',
    tags: ['local', 'business', 'time'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'video-teaser',
    name: 'Video Teaser',
    description: 'Großes 16:9 Video-Element (Lightbox-Aufruf) in abgerundeter Form.',
    category: 'gallery',
    tags: ['video', 'media'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'faq-two',
    name: 'FAQ Accordion Compact',
    description: 'Kompakte, cleane FAQ Box ohne viel Schnickschnack.',
    category: 'faq',
    tags: ['faq', 'compact'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'contact-map',
    name: 'Maps & Standort',
    description: 'Google Maps Integration in Graustufen mit Floating Adresskarte.',
    category: 'contact',
    tags: ['map', 'location'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'footer-minimal',
    name: 'Footer Minimalistisch',
    description: 'Ganz kleiner kompakter Footer.',
    category: 'footer',
    tags: ['footer', 'dark'],
    industries: ['all'],
    defaultContent: {},
  },
  {
    id: 'cta-compact',
    name: 'Gradient CTA Block',
    description: 'Farbiger Eye-Catcher Action Block.',
    category: 'cta',
    tags: ['gradient', 'button'],
    industries: ['all'],
    defaultContent: {},
  }
];

export const CATEGORY_META: Record<ComponentCategory, { label: string; icon: string; color: string }> = {
  hero:         { label: 'Hero',         icon: '🏔️', color: '#C084FC' },
  features:     { label: 'Features',     icon: '⚡', color: '#60A5FA' },
  pricing:      { label: 'Pricing',      icon: '💰', color: '#4ADE80' },
  contact:      { label: 'Kontakt',      icon: '📧', color: '#F59E0B' },
  testimonials: { label: 'Testimonials', icon: '⭐', color: '#F97316' },
  cta:          { label: 'CTA',          icon: '🎯', color: '#EF4444' },
  footer:       { label: 'Footer',       icon: '📋', color: '#6B7280' },
  faq:          { label: 'FAQ',          icon: '❓', color: '#06B6D4' },
  navigation:   { label: 'Navigation',   icon: '🧭', color: '#8B5CF6' },
  gallery:      { label: 'Galerie',      icon: '🖼️', color: '#EC4899' },
  stats:        { label: 'Statistiken',  icon: '📊', color: '#10B981' },
  team:         { label: 'Team',         icon: '👥', color: '#3B82F6' },
};

/**
 * Find components matching a search query (used by AI Chat + filters)
 */
export function searchComponents(query: string): LibraryComponent[] {
  const q = query.toLowerCase();
  return COMPONENT_REGISTRY.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.description.toLowerCase().includes(q) ||
    c.tags.some(t => t.includes(q)) ||
    c.category.includes(q)
  );
}

/**
 * AI-suggest components based on an industry
 */
export function suggestForIndustry(industry: string): LibraryComponent[] {
  const q = industry.toLowerCase();
  // First: exact industry matches, then: 'all'
  const exact = COMPONENT_REGISTRY.filter(c =>
    c.industries.some(ind => ind.toLowerCase().includes(q))
  );
  if (exact.length > 0) return exact;
  return COMPONENT_REGISTRY.filter(c => c.industries.includes('all'));
}

/**
 * Build a default website page structure with recommended components
 */
export function buildDefaultPageStructure(): string[] {
  return ['hero-premium', 'feature-grid', 'testimonial-slider', 'pricing-table', 'faq-accordion', 'cta-banner', 'contact-form', 'footer-premium'];
}
