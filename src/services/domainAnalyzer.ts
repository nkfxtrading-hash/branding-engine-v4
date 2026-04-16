/**
 * Domain-Analyzer — Holt HTML einer öffentlichen Website via CORS-Proxy,
 * extrahiert strukturelle Brand-Signale und lässt Gemini daraus eine
 * BrandingData + IndustrySignals-Struktur ableiten.
 *
 * Zero-Setup-Ansatz: corsproxy.io (public, kein Key, rate-limited).
 * Bei Fetch-Fehler: Fehler wird propagiert — die UI bietet dann einen
 * "HTML manuell einfügen"-Fallback an.
 */
import type { BrandingData } from '../types/branding';
import type { RawBrandExtraction, IndustrySignals } from '../pipeline/types';
import { now } from './storage';

const CORS_PROXY = 'https://corsproxy.io/?';
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

// ── HTML-Fetch ─────────────────────────────────────────────────────
export async function fetchDomainHtml(url: string): Promise<string> {
  const normalized = normalizeUrl(url);
  const proxied = `${CORS_PROXY}${encodeURIComponent(normalized)}`;

  const res = await fetch(proxied, {
    method: 'GET',
    headers: { Accept: 'text/html' },
  });

  if (!res.ok) {
    throw new Error(`CORS-Proxy antwortete mit ${res.status} — URL evtl. nicht erreichbar oder Rate-Limit erreicht`);
  }

  const html = await res.text();
  if (!html || html.length < 200) {
    throw new Error('Leere oder zu kurze Antwort — prüfe die URL manuell');
  }
  return html;
}

export function normalizeUrl(url: string): string {
  let u = url.trim();
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  return u;
}

// ── HTML-Parsing (strukturell, keine KI) ───────────────────────────
export interface ParsedDomain {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  headings: string[];
  visibleText: string;
  /** Inline-Farbwerte (Hex) die im HTML gefunden wurden */
  detectedColors: string[];
  /** Tag-Namen mit <link rel="stylesheet" ...> href-Hinweise */
  stylesheetHrefs: string[];
}

/**
 * Parsed strukturell per DOMParser im Browser. Keine externen Libs,
 * keine schwere Dependency. Ausgabe wird an Gemini als Kontext gegeben.
 */
export function parseDomainHtml(html: string): ParsedDomain {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  const getMeta = (selector: string): string =>
    doc.querySelector(selector)?.getAttribute('content')?.trim() ?? '';

  const title = doc.querySelector('title')?.textContent?.trim() ?? '';
  const description = getMeta('meta[name="description"]');
  const ogTitle = getMeta('meta[property="og:title"]');
  const ogDescription = getMeta('meta[property="og:description"]');
  const ogImage = getMeta('meta[property="og:image"]');

  const headings: string[] = [];
  doc.querySelectorAll('h1, h2, h3').forEach(h => {
    const t = h.textContent?.trim();
    if (t && t.length > 0 && t.length < 200) headings.push(t);
  });

  // Sichtbarer Text — Scripts + Styles raus, dann ersten Ausschnitt
  doc.querySelectorAll('script, style, noscript, svg').forEach(el => el.remove());
  const rawText = doc.body?.innerText ?? doc.body?.textContent ?? '';
  const visibleText = rawText.replace(/\s+/g, ' ').trim().slice(0, 3000);

  // Farben via Regex aus Inline-Styles + allen Style-Tag-Texten
  // (Style-Tags wurden oben entfernt; wir greifen hier also nur inline an — akzeptabler Trade-off)
  const hexMatches = html.matchAll(/#(?:[0-9a-fA-F]{3}){1,2}\b/g);
  const detectedColors = Array.from(new Set(Array.from(hexMatches, m => m[0].toLowerCase()))).slice(0, 20);

  const stylesheetHrefs: string[] = [];
  doc.querySelectorAll('link[rel="stylesheet"]').forEach(l => {
    const href = l.getAttribute('href');
    if (href) stylesheetHrefs.push(href);
  });

  return {
    title,
    description,
    ogTitle,
    ogDescription,
    ogImage,
    headings: headings.slice(0, 15),
    visibleText,
    detectedColors,
    stylesheetHrefs: stylesheetHrefs.slice(0, 5),
  };
}

// ── Gemini-Extraction aus Domain-Daten ─────────────────────────────
const DOMAIN_EXTRACTION_PROMPT = `Du bist Brand-Analyst. Dir werden Auszüge aus einer öffentlichen Website gegeben (Titel, Meta-Tags, Headings, Freitext, detektierte Farben). Leite daraus die Brand-Daten + Industrie-Signale ab.

Regeln:
- Wenn Brand-Informationen fehlen, leite PLAUSIBEL aus dem Kontext ab (keine "TBD"-Platzhalter).
- Farben: nutze die detectedColors, aber wähle die strukturell wichtigsten (Primary, Secondary, Accent, Neutral, Background).
- Wenn keine Farben detektiert wurden: leite aus Branche/Tonalität ab.
- Typografie: schätze basierend auf Gesamt-Eindruck (formal → Serif, Tech → Sans-Serif, etc.).
- Industrie-Signals sind WICHTIG für die spätere Klassifikation — sei hier präzise.

ANTWORTE AUSSCHLIESSLICH IN REINEM JSON (kein Markdown, keine Prosa), exakt in dieser Struktur:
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
      "primary": "Google-Font-Name",
      "secondary": "Google-Font-Name",
      "reasoning": "Warum diese Wahl zur Brand passt"
    },
    "brandVoice": {
      "adjectives": ["adj1","adj2","adj3"],
      "tone": "2-3 Sätze",
      "doList": ["...","...","..."],
      "dontList": ["...","..."]
    },
    "taglines": ["Tagline 1","Tagline 2","Tagline 3"],
    "logoPrompt": "English prompt for logo generation",
    "brandPersonality": "2-3 Sätze"
  },
  "signals": {
    "keywords": ["5-10 spezifische Wörter aus der Seite, keine generischen"],
    "inferredIndustry": "Branche in 2-4 Wörtern",
    "inferredAudience": "Zielgruppe in 3-6 Wörtern",
    "visualCues": ["3-6 visuelle Beobachtungen, z.B. 'dark navy background', 'editorial serif'"]
  }
}`;

export async function extractBrandFromDomain(
  url: string,
  apiKey: string,
  onProgress?: (msg: string) => void,
): Promise<RawBrandExtraction> {
  if (!apiKey) throw new Error('Gemini API Key fehlt');

  onProgress?.('🌐 Lade Website-Inhalt…');
  const html = await fetchDomainHtml(url);

  onProgress?.('🧩 Analysiere HTML-Struktur…');
  const parsed = parseDomainHtml(html);

  onProgress?.('🧠 Lasse Brand-Daten extrahieren (Gemini)…');
  const result = await callGeminiForDomain(parsed, url, apiKey);

  onProgress?.('✅ Extraktion abgeschlossen');

  return {
    sourceType: 'url',
    sourceLabel: url,
    branding: result.branding,
    signals: result.signals,
    extractionConfidence: result.confidence,
    extractedAt: now(),
  };
}

interface GeminiDomainResponse {
  confidence: number;
  branding: BrandingData;
  signals: IndustrySignals;
}

async function callGeminiForDomain(
  parsed: ParsedDomain,
  url: string,
  apiKey: string,
): Promise<GeminiDomainResponse> {
  const contextBlock = buildContextBlock(parsed, url);

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        { parts: [{ text: `${DOMAIN_EXTRACTION_PROMPT}\n\n--- WEBSITE-KONTEXT ---\n${contextBlock}` }] },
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

  let parsedJson: GeminiDomainResponse;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new Error('Gemini-Antwort konnte nicht als JSON gelesen werden');
  }

  if (!parsedJson.branding?.colors?.length) {
    throw new Error('Keine Brand-Daten aus der Domain ableitbar');
  }

  return {
    confidence: typeof parsedJson.confidence === 'number' ? parsedJson.confidence : 0.6,
    branding: parsedJson.branding,
    signals: parsedJson.signals ?? { keywords: [], inferredIndustry: 'unbekannt', inferredAudience: 'unbekannt', visualCues: [] },
  };
}

function buildContextBlock(parsed: ParsedDomain, url: string): string {
  return [
    `URL: ${url}`,
    `Title: ${parsed.title}`,
    `Meta Description: ${parsed.description}`,
    `OG Title: ${parsed.ogTitle}`,
    `OG Description: ${parsed.ogDescription}`,
    `OG Image: ${parsed.ogImage}`,
    `Headings (H1-H3): ${parsed.headings.join(' | ')}`,
    `Detected Colors (Hex): ${parsed.detectedColors.join(', ')}`,
    `Stylesheets: ${parsed.stylesheetHrefs.join(', ')}`,
    `Visible Text (Auszug): ${parsed.visibleText}`,
  ].join('\n');
}

/**
 * Fallback-Pfad: User pastet HTML selbst ein (z.B. wenn CORS-Proxy blockt).
 * Überspringt fetchDomainHtml — nutzt direkt parseDomainHtml + Gemini.
 */
export async function extractBrandFromPastedHtml(
  html: string,
  label: string,
  apiKey: string,
  onProgress?: (msg: string) => void,
): Promise<RawBrandExtraction> {
  if (!apiKey) throw new Error('Gemini API Key fehlt');
  if (!html || html.length < 200) throw new Error('HTML ist zu kurz');

  onProgress?.('🧩 Analysiere HTML-Struktur…');
  const parsed = parseDomainHtml(html);

  onProgress?.('🧠 Lasse Brand-Daten extrahieren (Gemini)…');
  const result = await callGeminiForDomain(parsed, label || '(manuell eingefügt)', apiKey);

  onProgress?.('✅ Extraktion abgeschlossen');

  return {
    sourceType: 'url',
    sourceLabel: label || '(manuell eingefügt)',
    branding: result.branding,
    signals: result.signals,
    extractionConfidence: result.confidence,
    extractedAt: now(),
  };
}
