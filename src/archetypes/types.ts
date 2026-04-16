/**
 * Archetype-Typen — Vordefinierte Design-Regelsets pro Industrie/Stil.
 *
 * Jeder Archetype beschreibt STRUKTURELLE Constraints (was DARF, was MUSS, was ist VERBOTEN),
 * nicht konkrete Werte. Die konkreten Brand-Werte (Farbe, Font-Name) kommen aus der
 * RawBrandExtraction und werden in Stage 4 (Token-Komposition) innerhalb dieser Constraints
 * eingesetzt.
 *
 * Bewusste Design-Entscheidung: JSON statt TypeScript-Literale, damit Team-Mitglieder
 * ohne TS-Wissen Regelsets tunen können.
 */

// ── Primitive-Typen ───────────────────────────────────────────────
export type StrictnessLevel = 'strict' | 'moderate' | 'loose';
export type ColorHue =
  | 'red' | 'orange' | 'amber' | 'yellow'
  | 'lime' | 'green' | 'emerald' | 'teal'
  | 'cyan' | 'sky' | 'blue' | 'indigo'
  | 'violet' | 'purple' | 'fuchsia' | 'pink' | 'rose'
  | 'slate' | 'gray' | 'navy' | 'neutral' | 'warm-neutral' | 'cool-neutral'
  | 'neon' | 'pastel' | 'earth' | 'gold' | 'silver' | 'black';

export type TypographyStyle =
  | 'sans-serif' | 'serif' | 'slab-serif' | 'display' | 'script'
  | 'mono' | 'handwritten' | 'condensed' | 'geometric' | 'humanist';

export type HeroVariant =
  | 'split-text-screenshot'   // SaaS-klassisch
  | 'full-bleed-image'        // Fashion/Luxury
  | 'minimal-centered'        // Legal/Editorial
  | 'video-background'        // Creative/Agency
  | 'product-grid'            // E-Commerce
  | 'trust-first'             // Healthcare
  | 'story-scroll'            // Restaurant/Hospitality
  | 'bold-statement';         // Creative

export type PricingVariant =
  | '3-tier-comparison-table'
  | 'single-cta-no-pricing'   // Healthcare, Legal — keine öffentlichen Preise
  | 'menu-grid'               // Restaurant
  | 'product-cards'           // E-Commerce
  | 'custom-quote';           // B2B Enterprise

export type SocialProofPosition = 'above-fold' | 'below-hero' | 'dedicated-section' | 'omit';

// ── Signale für Stage 2 Classifier ─────────────────────────────────
export interface ArchetypeSignals {
  /** Wörter die typisch im Brand-Content dieser Industrie vorkommen */
  keywords: string[];
  /** Explizite Branchen-Bezeichnungen (vom User / Meta-Tags) */
  industryKeywords: string[];
  /** Zielgruppen-Marker (z.B. "CTO", "Endkunde B2C", "Patient") */
  audienceIndicators: string[];
  /** Visuelle Hinweise die bei Domain-Analyse auftauchen */
  visualCues: string[];
}

// ── Visuelle Constraints ───────────────────────────────────────────
export interface ColorPaletteRules {
  /** Welche Rolle hat die Primärfarbe semantisch? */
  primaryRole: 'trust' | 'energy' | 'luxury' | 'warmth' | 'expertise' | 'playful';
  /** Erlaubte Hue-Kategorien für die Primärfarbe */
  primaryHueRange: ColorHue[];
  /** Hues die für DIESE Branche NICHT erlaubt sind */
  forbiddenHues: ColorHue[];
  /** Maximal erlaubte Anzahl kräftiger/gesättigter Farben */
  maxVibrantColors: number;
  /** Mindest-Kontrast-Stufe WCAG */
  contrastMinimum: 'AA' | 'AAA';
  /** Strategie für Farbverwendung */
  paletteStrategy:
    | 'monochromatic-with-accent'
    | 'complementary-duo'
    | 'earth-tones'
    | 'high-contrast-bw'
    | 'warm-accents'
    | 'vibrant-playful';
}

export interface TypographyRules {
  maxFontFamilies: number;
  headingStyle: TypographyStyle[];
  headingWeight: 'regular' | 'medium' | 'semibold' | 'bold' | 'black';
  bodyStyle: TypographyStyle[];
  /** Empfohlene Google-Font-Namen, die zur Branche passen */
  recommendedFonts: string[];
  forbiddenStyles: TypographyStyle[];
}

export interface SpacingRules {
  /** Grid-Basis in px */
  scale: 4 | 8;
  /** Minimaler Abstand zwischen Sektionen in px */
  sectionGapMin: number;
  sectionGapMax: number;
  containerMaxWidth: number;
  /** Gesamt-Dichte des Layouts */
  density: 'dense' | 'balanced' | 'generous' | 'spacious';
}

export interface ImageryRules {
  /** Beschreibung des erwarteten Bild-Stils */
  style: string;
  /** Was explizit NICHT verwendet werden sollte */
  forbidden: string[];
}

export interface VisualRules {
  colorPalette: ColorPaletteRules;
  typography: TypographyRules;
  spacing: SpacingRules;
  imagery: ImageryRules;
  radius: { base: number; large: number; pill: number };
  elevation: 'flat' | 'subtle-shadows' | 'layered' | 'dramatic';
}

// ── Layout-Constraints ─────────────────────────────────────────────
export interface LayoutRules {
  /** Sections die eine Seite dieser Branche zwingend braucht */
  requiredSections: string[];
  optionalSections: string[];
  /** Semantische Reihenfolge (Pipe-separated string für Lesbarkeit) */
  sectionOrder: string;
  heroVariant: HeroVariant;
  pricingVariant: PricingVariant;
  socialProofPosition: SocialProofPosition;
}

// ── Content-Constraints ────────────────────────────────────────────
export interface CtaRules {
  /** Grundmuster für primäre CTA (z.B. "Verb + Nutzen") */
  primaryPattern: string;
  /** Phrasen die NIE verwendet werden sollen */
  forbiddenPhrases: string[];
  /** Darf es mehrere CTAs pro Section geben? */
  allowMultiple: boolean;
  /** Ist sekundärer CTA sinnvoll für diese Branche? */
  secondaryAllowed: boolean;
}

export interface ContentRules {
  headlineMaxChars: number;
  headlineStyle: 'value-proposition' | 'question' | 'statement' | 'benefit-first' | 'poetic' | 'direct';
  /** Harte Regeln die jede Headline einhalten muss */
  headlineRules: string[];
  subheadlineMaxChars: number;
  ctaRules: CtaRules;
  /** Tonalitäts-Deskriptoren für Copy */
  tonalityRules: string[];
}

// ── Trust-Elemente ─────────────────────────────────────────────────
export interface TrustElements {
  /** Müssen vorhanden sein (z.B. Zertifikate bei Medical) */
  required: string[];
  /** Sollten idealerweise dabei sein */
  recommended: string[];
}

// ── Strictness (Stellschraube) ─────────────────────────────────────
export interface StrictnessConfig {
  /** Wie fest werden Farb-Regeln durchgesetzt? */
  colors: StrictnessLevel;
  typography: StrictnessLevel;
  layout: StrictnessLevel;
}

// ── Quality Bar ────────────────────────────────────────────────────
export interface QualityBar {
  accessibilityMin: 'AA' | 'AAA';
  copyReadabilityTarget: string; // z.B. "grade-8", "grade-10"
  loadPerformanceTarget: string; // z.B. "LCP < 2.5s"
}

// ── Haupt-Config ───────────────────────────────────────────────────
export interface ArchetypeConfig {
  id: string;
  name: string;
  /** Einzeiler für UI-Anzeige */
  tagline: string;
  description: string;
  signals: ArchetypeSignals;
  visualRules: VisualRules;
  layoutRules: LayoutRules;
  contentRules: ContentRules;
  trustElements: TrustElements;
  /** Komponenten-IDs aus src/components/library/ die für diesen Archetype freigegeben sind */
  componentWhitelist: string[];
  /** Anti-Patterns die in diesem Archetype vermieden werden müssen */
  forbiddenPatterns: string[];
  qualityBar: QualityBar;
  strictness: StrictnessConfig;
}
