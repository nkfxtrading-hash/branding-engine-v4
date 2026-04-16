/**
 * Stage 2 — Industry Archetype Classifier
 *
 * Kern der PoC. Nimmt RawBrandExtraction + Archetype-Signals-Liste
 * und lässt das LLM EINEN Archetype aus der Liste wählen.
 *
 * Design-Entscheidungen:
 * - LLM darf NUR aus vorgegebenen IDs wählen — keine neuen erfinden (harter Constraint im Prompt + Post-Validation)
 * - Temperatur niedrig (0.15) → deterministischer
 * - Antwort-Schema rigide — bei Parse-Fehler: Fehler statt Silent-Fallback (wir WOLLEN in PoC sehen wann's nicht klappt)
 * - Alternativen werden angefragt, nicht nur Top-Pick → Review-Gate braucht das
 */
import type {
  RawBrandExtraction,
  ClassificationResult,
  ClassificationAlternative,
} from './types';
import {
  archetypeSignalSummaries,
  archetypeIds,
  getArchetype,
  type ArchetypeSignalSummary,
} from '../archetypes/registry';

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export interface Stage2Options {
  apiKey: string;
  onProgress?: (msg: string) => void;
}

export async function classifyBrand(
  raw: RawBrandExtraction,
  opts: Stage2Options,
): Promise<ClassificationResult> {
  if (!opts.apiKey) throw new Error('Gemini API Key fehlt');

  opts.onProgress?.('🏷️  Ordne Brand einem Industrie-Archetype zu…');

  const prompt = buildClassifierPrompt(raw);

  const response = await fetch(`${GEMINI_URL}?key=${opts.apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        // niedrige Temperatur → reproduzierbare Klassifikation
        temperature: 0.15,
        maxOutputTokens: 1024,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gemini API Fehler: ${response.status}`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

  let parsed: LlmClassifierResponse;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Classifier-Antwort ist kein gültiges JSON. Raw: ${rawText.slice(0, 200)}`);
  }

  return validateAndNormalize(parsed);
}

// ── Prompt-Builder ─────────────────────────────────────────────────
function buildClassifierPrompt(raw: RawBrandExtraction): string {
  const summaries = archetypeSignalSummaries();
  const validIds = archetypeIds();

  const brandBlock = summarizeBrandInput(raw);
  const archetypeBlock = formatArchetypesForPrompt(summaries);

  return `Du bist Brand-Strategieanalyst. Aufgabe: Ordne die beschriebene Brand GENAU EINEM der vorgegebenen Industrie-Archetypes zu.

HARTE REGELN:
- Du darfst NUR aus den unten gelisteten Archetype-IDs wählen. KEINE neuen IDs erfinden.
- Wenn keine Option gut passt, wähle die AM WENIGSTEN schlechte und gib niedrige Konfidenz an (<0.5).
- Confidence 0.85+ bedeutet: klarer Fit über mehrere Signal-Dimensionen.
- Confidence 0.6-0.84 bedeutet: passt grob, aber einzelne Signale sind ambivalent.
- Confidence <0.6 bedeutet: unsicher — manueller Review nötig.
- Gib ECHTE Alternativen (Top 2-3 nach Confidence, ohne den Top-Pick).
- KEIN Markdown, KEIN Prosa außerhalb des JSON.

VERFÜGBARE ARCHETYPES (nur diese IDs sind erlaubt: ${validIds.join(', ')}):

${archetypeBlock}

--- BRAND-INPUT ---
${brandBlock}

--- ANTWORT-FORMAT ---
Reines JSON exakt so:
{
  "archetypeId": "<eine-der-erlaubten-ids>",
  "confidence": 0.0-1.0,
  "reasoning": "2-3 Sätze: welche Signale matchen, welche nicht. Referenziere konkret.",
  "alternatives": [
    {"archetypeId": "<andere-id>", "confidence": 0.0-1.0, "reasoning": "1 Satz"},
    {"archetypeId": "<andere-id>", "confidence": 0.0-1.0, "reasoning": "1 Satz"}
  ]
}`;
}

function summarizeBrandInput(raw: RawBrandExtraction): string {
  const b = raw.branding;
  const colors = b.colors?.map(c => `${c.role}: ${c.hex} (${c.name})`).join(', ') ?? '(keine)';
  const adj = b.brandVoice?.adjectives?.join(', ') ?? '';
  const taglines = (b.taglines ?? []).slice(0, 3).join(' | ');

  return [
    `Source: ${raw.sourceType} (${raw.sourceLabel})`,
    `Extraction Confidence: ${raw.extractionConfidence}`,
    `Colors: ${colors}`,
    `Typography: primary=${b.typography?.primary ?? '?'} secondary=${b.typography?.secondary ?? '?'}`,
    `Brand Voice Adjectives: ${adj}`,
    `Brand Voice Tone: ${b.brandVoice?.tone ?? ''}`,
    `Brand Personality: ${b.brandPersonality ?? ''}`,
    `Taglines: ${taglines}`,
    `Inferred Industry: ${raw.signals.inferredIndustry}`,
    `Inferred Audience: ${raw.signals.inferredAudience}`,
    `Content Keywords: ${raw.signals.keywords.slice(0, 15).join(', ')}`,
    `Visual Cues: ${raw.signals.visualCues.join(', ')}`,
  ].join('\n');
}

function formatArchetypesForPrompt(summaries: ArchetypeSignalSummary[]): string {
  return summaries.map(s => {
    return `### ${s.id}
- Name: ${s.name}
- Profile: ${s.tagline}
- Keywords: ${s.signals.keywords.slice(0, 10).join(', ')}
- Industries: ${s.signals.industryKeywords.join(', ')}
- Audience: ${s.signals.audienceIndicators.join(', ')}
- Visual Cues: ${s.signals.visualCues.join(', ')}`;
  }).join('\n\n');
}

// ── Response-Validierung ───────────────────────────────────────────
interface LlmClassifierResponse {
  archetypeId: string;
  confidence: number;
  reasoning: string;
  alternatives?: Array<{
    archetypeId: string;
    confidence: number;
    reasoning: string;
  }>;
}

function validateAndNormalize(resp: LlmClassifierResponse): ClassificationResult {
  const validIds = archetypeIds();

  if (!resp.archetypeId || !validIds.includes(resp.archetypeId)) {
    throw new Error(
      `Classifier hat ungültige archetypeId zurückgegeben: "${resp.archetypeId}". Erlaubt: ${validIds.join(', ')}`,
    );
  }

  const confidence = clamp01(resp.confidence ?? 0);
  const primary = getArchetype(resp.archetypeId);

  const alternatives: ClassificationAlternative[] = (resp.alternatives ?? [])
    .filter(a => validIds.includes(a.archetypeId) && a.archetypeId !== resp.archetypeId)
    .slice(0, 3)
    .map(a => ({
      archetypeId: a.archetypeId,
      archetypeName: getArchetype(a.archetypeId).name,
      confidence: clamp01(a.confidence ?? 0),
      reasoning: (a.reasoning ?? '').trim(),
    }));

  return {
    archetypeId: primary.id,
    archetypeName: primary.name,
    confidence,
    reasoning: (resp.reasoning ?? '').trim(),
    alternatives,
    source: 'auto',
  };
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

/**
 * Manual override — baut ClassificationResult wenn User im Review-Gate
 * einen anderen Archetype wählt als der Classifier empfohlen hat.
 */
export function buildManualOverride(
  archetypeId: string,
  previousClassification: ClassificationResult | null,
): ClassificationResult {
  const archetype = getArchetype(archetypeId);
  return {
    archetypeId: archetype.id,
    archetypeName: archetype.name,
    confidence: 1.0,
    reasoning: `Manuell vom Team ausgewählt${previousClassification ? ` (vorher: ${previousClassification.archetypeId} @ ${previousClassification.confidence.toFixed(2)})` : ''}.`,
    alternatives: previousClassification?.alternatives ?? [],
    source: 'manual-override',
  };
}
