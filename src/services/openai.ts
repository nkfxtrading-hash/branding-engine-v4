import { ClientInfo, BrandingData } from '../types/branding';
import { getSettings } from './storage';

export async function generateBrandingWithOpenAI(clientInfo: ClientInfo, apiKey: string, updateProgress?: (step: number) => void): Promise<BrandingData> {
  const toneDesc = clientInfo.tone < 50 ? 'sehr professionell und seriös' : 'verspielt, modern und nahbar';
  const luxuryDesc = clientInfo.luxury < 50 ? 'minimalistisch, zugänglich' : 'hochpreisig, luxuriös, exklusiv';

  const systemPrompt = `Du bist ein weltklasse Art Director und Markenstratege. 
Generiere ein Branding-Konzept für folgende Firma:
Name: ${clientInfo.name}
Branche: ${clientInfo.industry}
Zielgruppe: ${clientInfo.audience}
Beschreibung: ${clientInfo.description}
Stil-Vorgaben:
Farben sollen in Richtung: ${clientInfo.colorMood} gehen.
Der Stil ist auf einer Skala (0=Professionell bis 100=Verspielt): ${clientInfo.tone} (${toneDesc}).
Das Luxus-Level (0=Minimalistisch bis 100=Luxuriös): ${clientInfo.luxury} (${luxuryDesc}).

ANTWORTE NUR UND AUSSCHLIESSLICH IN REINEM JSON! 
Nutze haargenau folgendes Format (ohne Markdown-Backticks \`\`\`json):

{
  "colors": [
    { "name": "Primary Code", "hex": "#HEXCODE", "role": "primary" },
    { "name": "Secondary Code", "hex": "#HEXCODE", "role": "secondary" }
  ],
  "typography": {
    "primary": "Google-Font Name",
    "secondary": "Google-Font Name",
    "reasoning": "Warum diese Schriften passen"
  },
  "brandVoice": {
    "adjectives": ["Wort1", "Wort2", "Wort3"],
    "tone": "Details zur Tone of Voice...",
    "doList": ["Mach das..."],
    "dontList": ["Achte darauf nicht..."]
  },
  "taglines": ["Slogan 1", "Slogan 2", "Slogan 3"],
  "logoPrompt": "Ein extrem detaillierter englischer Prompt für einen KI-Bildgenerator um ein Logo zu generieren.",
  "brandPersonality": "Zusammenfassung der Markenpersönlichkeit"
}`;

  if (updateProgress) updateProgress(1);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API Fehler: ${response.status} ${err}`);
  }

  if (updateProgress) updateProgress(2);

  const data = await response.json();
  const content = data.choices[0].message.content;
  
  if (updateProgress) updateProgress(3);

  try {
    const rawData = JSON.parse(content);
    return rawData as BrandingData;
  } catch (e) {
    throw new Error('ChatGPT hat illegales JSON zurückgegeben. ' + content.substring(0, 50));
  }
}

export async function processAuditWithOpenAI(imageBase64: string, url: string, apiKey: string): Promise<{ pitch: string, flaws: string[] }> {
  const systemPrompt = `Du bist ein gnadenloser Conversion-Rate Optimierer und elitärer Kaltakquise-Copywriter.
Im Anhang ist ein Screenshot der Website: ${url}

Aufgabe 1: Finde 3-5 signifikante UX/UI oder Conversion-Schwachstellen in diesem Website-Design.
Aufgabe 2: Schreibe eine kurze, charmant-provokante C-Level Kaltakquise-E-Mail auf Deutsch, die diese Schwachstellen elegant anspricht und unsere Agenturdienstleistung ("Medientrupp") anbietet.

ANTWORTE NUR IN DIESEM REINEN JSON FORMAT:
{
  "flaws": [
    "Schwachstelle 1 gefunden...",
    "Schwachstelle 2..."
  ],
  "pitch": "Hallo [Name],\n\Nich war gerade auf eurer Website..."
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [
        { 
          role: 'user', 
          content: [
            { type: 'text', text: systemPrompt },
            { type: 'image_url', image_url: { url: imageBase64 } }
          ]
        }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
      max_tokens: 1500
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API Fehler: ${response.status} ${err}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  try {
    const rawData = JSON.parse(content);
    return rawData;
  } catch (e) {
    throw new Error('ChatGPT hat kein gültiges Audit-JSON zurückgegeben.');
  }
}
