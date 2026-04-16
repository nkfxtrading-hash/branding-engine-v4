/**
 * Stage 1 — Input Normalization
 *
 * Egal ob PDF, URL oder Fixture: am Ende fällt immer dieselbe
 * RawBrandExtraction heraus. Dadurch werden Stages 2+3
 * inputs-agnostisch.
 *
 * Wichtig: BrandingData aus dem bestehenden PDF-Extractor (brandImport.ts)
 * hat KEINE IndustrySignals. Hier leiten wir die fehlenden Signale
 * aus den bereits extrahierten Daten ab (best-effort, reicht für Classifier).
 */
import type { PipelineInput, RawBrandExtraction, IndustrySignals } from './types';
import type { BrandingData } from '../types/branding';
import { extractBrandingFromPdf } from '../services/brandImport';
import { extractBrandFromDomain } from '../services/domainAnalyzer';
import { getFixture } from './fixtures';
import { now } from '../services/storage';

export interface Stage1Options {
  apiKey: string;
  onProgress?: (msg: string) => void;
}

export async function runStage1(
  input: PipelineInput,
  opts: Stage1Options,
): Promise<RawBrandExtraction> {
  if (input.kind === 'pdf') {
    opts.onProgress?.('📄 Lese PDF…');
    const pdfResult = await extractBrandingFromPdf(input.file, {
      apiKey: opts.apiKey,
      onProgress: opts.onProgress,
    });
    return {
      sourceType: 'pdf',
      sourceLabel: pdfResult.filename,
      branding: pdfResult.extracted,
      // PDF-Extractor liefert keine Signals → aus Branding ableiten
      signals: deriveSignalsFromBranding(pdfResult.extracted),
      extractionConfidence: pdfResult.confidence,
      extractedAt: now(),
    };
  }

  if (input.kind === 'url') {
    return extractBrandFromDomain(input.url, opts.apiKey, opts.onProgress);
  }

  if (input.kind === 'fixture') {
    opts.onProgress?.('🧪 Lade Testdaten…');
    const fixture = getFixture(input.fixtureId);
    // Fixtures haben feste Timestamp — wir setzen einen frischen
    return { ...fixture, extractedAt: now() };
  }

  throw new Error(`Unbekannter Input-Typ: ${(input as { kind: string }).kind}`);
}

/**
 * Best-effort-Signal-Ableitung, wenn die Quelle (PDF) keine lieferte.
 * Nutzt BrandingData.brandVoice + brandPersonality als Text-Quelle.
 */
function deriveSignalsFromBranding(branding: BrandingData): IndustrySignals {
  const voiceText = [
    branding.brandPersonality,
    branding.brandVoice?.tone,
    ...(branding.brandVoice?.adjectives ?? []),
    ...(branding.brandVoice?.doList ?? []),
    ...(branding.taglines ?? []),
  ].filter(Boolean).join(' ');

  const keywords = extractKeywords(voiceText);

  return {
    keywords,
    inferredIndustry: 'unbekannt (aus PDF nicht ableitbar)',
    inferredAudience: 'unbekannt (aus PDF nicht ableitbar)',
    visualCues: deriveVisualCues(branding),
  };
}

function extractKeywords(text: string): string[] {
  if (!text) return [];
  // Wörter mit 4+ Buchstaben, die öfter als 1x vorkommen oder Substantiv-Kandidaten sind
  const words = text.toLowerCase().match(/\b[a-zäöüß]{4,}\b/g) ?? [];
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  // Top-Wörter nach Häufigkeit, aber Stop-Words raus
  const STOP = new Set([
    'sich', 'eine', 'einer', 'einem', 'einen', 'dein', 'seine', 'unser',
    'dass', 'weil', 'aber', 'auch', 'dann', 'wenn', 'nicht', 'sehr',
    'mehr', 'immer', 'unser', 'ihre', 'seine', 'diese', 'dieser',
    'this', 'that', 'with', 'from', 'have', 'been', 'were', 'they',
    'their', 'your', 'will', 'just', 'more', 'when', 'what', 'than',
  ]);
  return [...counts.entries()]
    .filter(([w]) => !STOP.has(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([w]) => w);
}

function deriveVisualCues(branding: BrandingData): string[] {
  const cues: string[] = [];
  const primary = branding.colors?.find(c => c.role === 'primary');
  if (primary) {
    cues.push(`primary color ${primary.hex}`);
    // Luminanz-Hinweis
    const isDark = hexIsDark(primary.hex);
    cues.push(isDark ? 'dark primary palette' : 'light primary palette');
  }
  if (branding.typography?.primary) cues.push(`primary font: ${branding.typography.primary}`);
  const adj = branding.brandVoice?.adjectives?.slice(0, 3) ?? [];
  if (adj.length) cues.push(`tone: ${adj.join(', ')}`);
  return cues;
}

function hexIsDark(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length !== 3 && h.length !== 6) return false;
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}
