import { BrandingData, ClientInfo } from '../types/branding';

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent';

export async function generateBrandingData(
  clientInfo: ClientInfo,
  apiKey: string,
  onStep?: (step: number) => void
): Promise<BrandingData> {
  onStep?.(0);

  const toneLabel = clientInfo.tone < 33
    ? 'sehr professionell und seriös'
    : clientInfo.tone < 66
    ? 'ausgewogen zwischen professionell und zugänglich'
    : 'verspielt, modern und nahbar';

  const luxLabel = clientInfo.luxury < 33
    ? 'minimalistisch und clean'
    : clientInfo.luxury < 66
    ? 'modern und ausgewogen'
    : 'luxuriös, premium und hochwertig';

  const prompt = `You are an elite branding expert. Create a complete branding concept for this company:

Company Name: ${clientInfo.name}
Industry: ${clientInfo.industry}
Target Audience: ${clientInfo.audience}
Description: ${clientInfo.description}
Tone: ${toneLabel}
Style: ${luxLabel}
Color Mood: ${clientInfo.colorMood}
Logo Style Preference: ${clientInfo.logoStyle}
Brand Inspirations: ${clientInfo.references || 'none given'}

Respond ONLY with valid JSON (no markdown, no explanation), exactly this structure:
{
  "colors": [
    {"name": "Color Name", "hex": "#RRGGBB", "role": "primary"},
    {"name": "Color Name", "hex": "#RRGGBB", "role": "secondary"},
    {"name": "Color Name", "hex": "#RRGGBB", "role": "accent"},
    {"name": "Color Name", "hex": "#RRGGBB", "role": "neutral"},
    {"name": "Color Name", "hex": "#RRGGBB", "role": "background"}
  ],
  "typography": {
    "primary": "Google Font Name",
    "secondary": "Google Font Name",
    "reasoning": "Why these fonts fit the brand"
  },
  "brandVoice": {
    "adjectives": ["adj1", "adj2", "adj3"],
    "tone": "Detailed tone of voice description (2-3 sentences)",
    "doList": ["Do this", "Do that", "Do this too"],
    "dontList": ["Don't do this", "Don't do that"]
  },
  "taglines": ["Tagline option 1", "Tagline option 2", "Tagline option 3"],
  "logoPrompt": "Detailed, creative English prompt for AI logo image generation. Describe the visual style, symbols, colors, typography feeling, and mood. Be specific and evocative. No people in the logo. Style: ${clientInfo.logoStyle}.",
  "brandPersonality": "2-3 sentence brand personality description"
}`;

  onStep?.(1);

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 2048 },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || `Gemini API Error: ${response.status}`);
  }

  onStep?.(2);

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

  // Strip markdown fences if present
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

  try {
    const parsed = JSON.parse(cleaned);
    onStep?.(3);
    return parsed as BrandingData;
  } catch {
    throw new Error('KI-Antwort konnte nicht verarbeitet werden. Bitte erneut versuchen.');
  }
}

export async function generateLogoWithImagen(
  prompt: string,
  apiKey: string,
  onStep?: (step: number) => void
): Promise<string[]> {
  onStep?.(4);

  const IMAGEN_URL = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`;

  const response = await fetch(IMAGEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      instances: [{ prompt: `${prompt} White background. Clean, professional logo design. High quality vector-style illustration.` }],
      parameters: { sampleCount: 4, aspectRatio: '1:1' },
    }),
  });

  if (!response.ok) {
    // Imagen not accessible — return placeholders
    console.warn('Imagen API not available, using placeholder logos');
    return [];
  }

  onStep?.(5);

  const data = await response.json();
  const images: string[] = [];

  for (const prediction of data.predictions ?? []) {
    if (prediction.bytesBase64Encoded) {
      images.push(`data:image/png;base64,${prediction.bytesBase64Encoded}`);
    }
  }

  return images;
}

export async function processAuditWithGemini(
  imageBase64: string,
  url: string,
  apiKey: string
): Promise<{ pitch: string; flaws: string[] }> {
  // Strip off the "data:image/jpeg;base64," part
  const base64Data = imageBase64.split(',')[1] || imageBase64;
  const mimeType = imageBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/jpeg';

  const systemPrompt = `Du bist ein gnadenloser Conversion-Rate Optimierer und elitärer Kaltakquise-Copywriter.
Im Anhang ist ein Screenshot der Website: ${url}

Aufgabe 1: Finde 3-5 signifikante UX/UI oder Conversion-Schwachstellen in diesem Website-Design.
Aufgabe 2: Schreibe eine kurze, charmant-provokante C-Level Kaltakquise-E-Mail auf Deutsch, die diese Schwachstellen elegant anspricht und unsere Agenturdienstleistung ("Medientrupp") anbietet.

ANTWORTE NUR IN DIESEM REINEN JSON FORMAT (ohne Markdown, nur pures JSON):
{
  "flaws": [
    "Schwachstelle 1 gefunden...",
    "Schwachstelle 2..."
  ],
  "pitch": "Hallo [Name],\n\nich war gerade auf eurer Website..."
}`;

  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: systemPrompt },
            { inlineData: { mimeType, data: base64Data } }
          ]
        }
      ],
      generationConfig: { temperature: 0.7, maxOutputTokens: 2000 },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || `Gemini API Error: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

  try {
    const parsed = JSON.parse(cleaned);
    return parsed;
  } catch {
    throw new Error('Gemini KI hat kein gültiges Audit-JSON zurückgegeben.');
  }
}

