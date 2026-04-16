/**
 * Stage 3 — Constraint Loading + Compatibility Validation
 *
 * Pure Lookup (kein LLM). Lädt den Archetype-Config und prüft, wie gut
 * die Brand-Extraktion mit den Regeln dieses Archetypes zusammenpasst.
 *
 * Output: LoadedConstraints + CompatibilityReport. Letzterer enthält
 * Warnings/Errors wenn z.B. die Primary-Farbe in `forbiddenHues` liegt —
 * im späteren Token-Compose-Schritt (Stage 4, nicht Teil der PoC) würde
 * man das entweder auto-korrigieren (strict) oder dem User zur Wahl
 * überlassen (moderate/loose).
 */
import type {
  RawBrandExtraction,
  LoadedConstraints,
  CompatibilityReport,
  CompatibilityWarning,
} from './types';
import type { ArchetypeConfig, ColorHue, TypographyStyle } from '../archetypes/types';
import { getArchetype } from '../archetypes/registry';
import { now } from '../services/storage';

export function loadConstraints(archetypeId: string): LoadedConstraints {
  const archetype = getArchetype(archetypeId);
  return { archetype, loadedAt: now() };
}

export function validateCompatibility(
  raw: RawBrandExtraction,
  archetype: ArchetypeConfig,
): CompatibilityReport {
  const warnings: CompatibilityWarning[] = [];

  warnings.push(...checkColors(raw, archetype));
  warnings.push(...checkTypography(raw, archetype));
  warnings.push(...checkVoice(raw, archetype));
  warnings.push(...checkIndustryMatch(raw, archetype));

  const hasBlockers = warnings.some(w => w.severity === 'error');
  const overallFit = computeOverallFit(warnings, archetype.strictness);

  return { hasBlockers, overallFit, warnings };
}

// ── Color-Check ────────────────────────────────────────────────────
function checkColors(raw: RawBrandExtraction, archetype: ArchetypeConfig): CompatibilityWarning[] {
  const warnings: CompatibilityWarning[] = [];
  const rules = archetype.visualRules.colorPalette;
  const strictness = archetype.strictness.colors;

  const primary = raw.branding.colors?.find(c => c.role === 'primary');
  if (!primary) {
    warnings.push({
      severity: 'warning',
      rule: 'colors.primary-missing',
      found: '(keine Primärfarbe extrahiert)',
      message: 'Es wurde keine Primärfarbe gefunden — Stage 4 müsste eine aus dem Archetype-Range wählen.',
      suggestion: `Setze manuell eine Farbe aus: ${rules.primaryHueRange.join(', ')}`,
    });
    return warnings;
  }

  const hue = classifyHue(primary.hex);

  if (rules.forbiddenHues.includes(hue)) {
    warnings.push({
      severity: strictness === 'strict' ? 'error' : 'warning',
      rule: 'colors.forbidden-hue',
      found: `${primary.hex} (${hue})`,
      message: `Die Primärfarbe fällt in eine Hue-Kategorie ('${hue}'), die für Archetype "${archetype.name}" verboten ist.`,
      suggestion: `Wähle stattdessen aus: ${rules.primaryHueRange.join(', ')}`,
    });
  } else if (!rules.primaryHueRange.includes(hue)) {
    warnings.push({
      severity: strictness === 'strict' ? 'warning' : 'info',
      rule: 'colors.hue-outside-recommended',
      found: `${primary.hex} (${hue})`,
      message: `Die Primärfarbe liegt außerhalb der empfohlenen Hue-Range für diesen Archetype.`,
      suggestion: `Empfohlen: ${rules.primaryHueRange.join(', ')}`,
    });
  }

  // Sättigung und "Anzahl kräftiger Farben"-Check
  const vibrantCount = (raw.branding.colors ?? []).filter(c => isVibrant(c.hex)).length;
  if (vibrantCount > rules.maxVibrantColors) {
    warnings.push({
      severity: strictness === 'strict' ? 'warning' : 'info',
      rule: 'colors.too-many-vibrant',
      found: `${vibrantCount} kräftige Farben in Palette`,
      message: `Archetype erlaubt maximal ${rules.maxVibrantColors} kräftig gesättigte Farben.`,
      suggestion: 'Reduziere Sättigung oder lasse Stage 4 die Palette harmonisieren.',
    });
  }

  return warnings;
}

// ── Typography-Check ───────────────────────────────────────────────
function checkTypography(raw: RawBrandExtraction, archetype: ArchetypeConfig): CompatibilityWarning[] {
  const warnings: CompatibilityWarning[] = [];
  const rules = archetype.visualRules.typography;
  const strictness = archetype.strictness.typography;

  const fonts = [raw.branding.typography?.primary, raw.branding.typography?.secondary]
    .filter((f): f is string => Boolean(f));

  if (fonts.length === 0) {
    warnings.push({
      severity: 'warning',
      rule: 'typography.none-extracted',
      found: '(keine Fonts)',
      message: 'Keine Typografie extrahiert — Stage 4 müsste Defaults aus dem Archetype nehmen.',
      suggestion: `Empfohlen: ${rules.recommendedFonts.slice(0, 3).join(', ')}`,
    });
    return warnings;
  }

  for (const font of fonts) {
    const style = inferTypographyStyle(font);
    if (style && rules.forbiddenStyles.includes(style)) {
      warnings.push({
        severity: strictness === 'strict' ? 'error' : 'warning',
        rule: 'typography.forbidden-style',
        found: `${font} (${style})`,
        message: `Font-Stil "${style}" ist für Archetype "${archetype.name}" nicht erlaubt.`,
        suggestion: `Ersatz: ${rules.recommendedFonts.slice(0, 3).join(', ')}`,
      });
    }
  }

  if (fonts.length > rules.maxFontFamilies) {
    warnings.push({
      severity: 'info',
      rule: 'typography.too-many-families',
      found: `${fonts.length} Fonts`,
      message: `Archetype empfiehlt max. ${rules.maxFontFamilies} Font-Familien.`,
    });
  }

  return warnings;
}

// ── Brand-Voice-Check (weich) ──────────────────────────────────────
function checkVoice(raw: RawBrandExtraction, archetype: ArchetypeConfig): CompatibilityWarning[] {
  const warnings: CompatibilityWarning[] = [];
  const tonality = archetype.contentRules.tonalityRules.map(t => t.toLowerCase());
  const adj = (raw.branding.brandVoice?.adjectives ?? []).map(a => a.toLowerCase());

  // Konflikt-Heuristik: wenn Archetype "restrained"/"formal"/"no-sales-language" sagt,
  // aber Brand-Voice "verspielt"/"playful"/"laut" → Warning
  const restrainedArchetype = tonality.some(t =>
    /formal|restrained|precise|diskret|calm|empath|no-sales/.test(t)
  );
  const loudVoice = adj.some(a => /playful|laut|loud|bold|verspielt|wild|fun|crazy/.test(a));

  if (restrainedArchetype && loudVoice) {
    warnings.push({
      severity: 'info',
      rule: 'voice.tone-mismatch',
      found: `Brand-Adjektive: ${adj.join(', ')}`,
      message: `Brand-Voice ist "verspielt/laut", aber Archetype erwartet zurückhaltend-formal. Bei manueller Review ggf. Tone anpassen.`,
    });
  }

  return warnings;
}

// ── Industry-Match-Check ───────────────────────────────────────────
function checkIndustryMatch(raw: RawBrandExtraction, archetype: ArchetypeConfig): CompatibilityWarning[] {
  const warnings: CompatibilityWarning[] = [];
  const inferred = raw.signals.inferredIndustry?.toLowerCase() ?? '';
  if (!inferred || inferred.includes('unbekannt')) return warnings;

  const matches = archetype.signals.industryKeywords.some(kw =>
    inferred.includes(kw.toLowerCase()) || kw.toLowerCase().includes(inferred)
  );
  if (!matches) {
    warnings.push({
      severity: 'info',
      rule: 'industry.label-mismatch',
      found: inferred,
      message: `Extrahierte Branche passt textlich nicht exakt zu den Archetype-Industries (${archetype.signals.industryKeywords.join(', ')}). Das ist kein Blocker, wenn die anderen Signale stimmen.`,
    });
  }

  return warnings;
}

// ── Fit-Score ──────────────────────────────────────────────────────
function computeOverallFit(
  warnings: CompatibilityWarning[],
  strictness: ArchetypeConfig['strictness'],
): number {
  let score = 1.0;
  for (const w of warnings) {
    if (w.severity === 'error') score -= 0.25;
    else if (w.severity === 'warning') score -= 0.1;
    else if (w.severity === 'info') score -= 0.03;
  }
  // Strictness-Aware Boost: bei loose-Archetype sind Warnings weniger schlimm
  const looseCount = [strictness.colors, strictness.typography, strictness.layout]
    .filter(s => s === 'loose').length;
  score += looseCount * 0.05;
  return Math.max(0, Math.min(1, score));
}

// ── Hue-Klassifikation ─────────────────────────────────────────────
/**
 * Grobe Hue-Klassifikation eines Hex-Werts in die ColorHue-Kategorien.
 * Best-effort — reicht für Pass/Fail-Entscheidungen im Validator.
 */
export function classifyHue(hex: string): ColorHue {
  const rgb = hexToRgb(hex);
  if (!rgb) return 'neutral';

  const { r, g, b } = rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // Near-grey / neutral
  if (delta < 20) {
    if (lum < 0.12) return 'black';
    if (lum < 0.4) return 'slate';
    if (lum < 0.7) return 'gray';
    return 'neutral';
  }

  // Hue in degrees
  let h = 0;
  if (max === r) h = 60 * (((g - b) / delta) % 6);
  else if (max === g) h = 60 * ((b - r) / delta + 2);
  else h = 60 * ((r - g) / delta + 4);
  if (h < 0) h += 360;

  const saturation = max === 0 ? 0 : delta / max;

  // Pastel = hoch hell + niedrige Sättigung
  if (lum > 0.8 && saturation < 0.4) return 'pastel';
  // Neon = sehr hohe Sättigung bei mittlerer Helligkeit
  if (saturation > 0.9 && lum > 0.5 && lum < 0.85) return 'neon';

  // Hue-Ranges
  if (h < 15 || h >= 345) return 'red';
  if (h < 40) return 'orange';
  if (h < 55) return 'amber';
  if (h < 70) return 'yellow';
  if (h < 90) return 'lime';
  if (h < 140) return 'green';
  if (h < 160) return 'emerald';
  if (h < 180) return 'teal';
  if (h < 200) return 'cyan';
  if (h < 215) return 'sky';
  if (h < 235) {
    // Navy bei niedriger Luminanz
    if (lum < 0.3) return 'navy';
    return 'blue';
  }
  if (h < 260) return 'indigo';
  if (h < 285) return 'violet';
  if (h < 305) return 'purple';
  if (h < 325) return 'fuchsia';
  if (h < 345) return 'pink';
  return 'rose';
}

export function isVibrant(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return false;
  const max = Math.max(rgb.r, rgb.g, rgb.b);
  const min = Math.min(rgb.r, rgb.g, rgb.b);
  const saturation = max === 0 ? 0 : (max - min) / max;
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return saturation > 0.55 && lum > 0.2 && lum < 0.9;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  if (full.length !== 6) return null;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some(v => Number.isNaN(v))) return null;
  return { r, g, b };
}

// ── Typography-Stil-Inferenz ───────────────────────────────────────
/**
 * Best-effort-Kategorisierung eines Font-Namens in TypographyStyle.
 * Nutzt eine kleine bekannte Font-Map — bei unbekannten Fonts undefined.
 */
export function inferTypographyStyle(fontName: string): TypographyStyle | undefined {
  const name = fontName.toLowerCase();

  // Handwritten / Script
  if (/(script|pacific|caveat|kaushan|dancing|great vibes|satisfy|sacramento|lobster)/.test(name))
    return 'script';
  if (/(handwritten|patrick|shadow|handlee|gloria)/.test(name))
    return 'handwritten';

  // Display
  if (/(display|bebas|anton|oswald|poster|ultra|abril|lilita)/.test(name))
    return 'display';

  // Mono
  if (/(mono|code|consolas|menlo|fira code|jetbrains|ibm plex mono|geist mono)/.test(name))
    return 'mono';

  // Slab
  if (/(slab|roboto slab|arvo|rockwell|bree|josefin slab)/.test(name))
    return 'slab-serif';

  // Serif (klassisch)
  if (/(playfair|cormorant|lora|merriweather|garamond|georgia|times|libre baskerville|canela|reckless|editorial|frank ruhl|source serif)/.test(name))
    return 'serif';

  // Geometric Sans
  if (/(geist|poppins|montserrat|gilroy|futura|avenir|nunito|quicksand|circular)/.test(name))
    return 'geometric';

  // Humanist Sans
  if (/(inter|source sans|open sans|ibm plex sans|work sans|noto sans|roboto|lato|manrope|söhne|sohne)/.test(name))
    return 'humanist';

  // Condensed
  if (/condensed|narrow/.test(name))
    return 'condensed';

  // Fallback
  return 'sans-serif';
}
