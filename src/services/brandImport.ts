/**
 * Branding Engine — PDF Brand Guideline Extraction
 *
 * Uses Gemini 2.0 Flash's multimodal capability to ingest PDF directly
 * (inlineData with application/pdf) — no pdfjs dep required.
 *
 * Outputs BrandingData compatible with the existing WebsiteBuilder renderers.
 */
import type { BrandingData } from '../types/branding';
import type { BrandPdfImport } from '../types/figmaEngine';
import { uid, now } from './storage';

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const EXTRACTION_PROMPT = `Du bist ein Brand-Designer. Im Anhang ist ein Brand-Guideline-PDF.

Extrahiere daraus das komplette Branding als strukturierte Daten.
Wenn etwas fehlt, leite es plausibel aus dem Kontext ab (keine Platzhalter wie "TBD").

ANTWORTE AUSSCHLIESSLICH IN REINEM JSON (kein Markdown, kein Prosa-Text), exakt in dieser Struktur:
{
  "confidence": 0.0-1.0,
  "branding": {
    "colors": [
      {"name": "Primary", "hex": "#RRGGBB", "role": "primary"},
      {"name": "Secondary", "hex": "#RRGGBB", "role": "secondary"},
      {"name": "Accent", "hex": "#RRGGBB", "role": "accent"},
      {"name": "Neutral", "hex": "#RRGGBB", "role": "neutral"},
      {"name": "Background", "hex": "#RRGGBB", "role": "background"}
    ],
    "typography": {
      "primary": "Google Font Name (exakt wie bei Google Fonts)",
      "secondary": "Google Font Name",
      "reasoning": "Warum diese Fonts zum Brand passen"
    },
    "brandVoice": {
      "adjectives": ["adj1", "adj2", "adj3"],
      "tone": "Tonfall-Beschreibung (2-3 Sätze)",
      "doList": ["...", "...", "..."],
      "dontList": ["...", "..."]
    },
    "taglines": ["Claim 1", "Claim 2", "Claim 3"],
    "logoPrompt": "Englischer Prompt für Logo-KI-Generierung basierend auf dem Guideline-Stil",
    "brandPersonality": "2-3 Sätze Brand-Persönlichkeit"
  }
}`;

/** Reads a File as base64 (no data URL prefix). */
async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = '';
  // chunked to avoid call-stack limits on large PDFs
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

export interface ExtractOptions {
  apiKey: string;
  onProgress?: (msg: string) => void;
}

export async function extractBrandingFromPdf(
  file: File,
  opts: ExtractOptions,
): Promise<BrandPdfImport> {
  const { apiKey, onProgress } = opts;

  if (!apiKey) throw new Error('Gemini API Key fehlt (in Einstellungen hinterlegen)');
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Nur PDF-Dateien werden unterstützt');
  }

  onProgress?.('📄 Lese PDF…');
  const base64 = await fileToBase64(file);

  onProgress?.('🧠 Analysiere Brand-Guideline mit Gemini Vision…');
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: EXTRACTION_PROMPT },
            { inlineData: { mimeType: 'application/pdf', data: base64 } },
          ],
        },
      ],
      generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Gemini API Fehler: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

  let parsed: { confidence: number; branding: BrandingData };
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('KI-Antwort konnte nicht verarbeitet werden. PDF erneut prüfen.');
  }

  if (!parsed.branding?.colors?.length) {
    throw new Error('Keine Farben im PDF gefunden — evtl. nur Text-PDF?');
  }

  onProgress?.('✅ Branding extrahiert');

  return {
    id: uid(),
    filename: file.name,
    extracted: parsed.branding,
    confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.75,
    createdAt: now(),
  };
}
