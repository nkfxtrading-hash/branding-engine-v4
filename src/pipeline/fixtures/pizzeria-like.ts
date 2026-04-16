import type { RawBrandExtraction } from '../types';

export const pizzeriaLikeFixture: RawBrandExtraction = {
  sourceType: 'fixture',
  sourceLabel: 'Trattoria Famiglia Rossi',
  extractionConfidence: 0.81,
  extractedAt: '2026-04-17T00:00:00.000Z',
  branding: {
    colors: [
      { name: 'Terracotta', hex: '#C1572B', role: 'primary' },
      { name: 'Basilico', hex: '#3F6B3F', role: 'secondary' },
      { name: 'Butter', hex: '#F4D88A', role: 'accent' },
      { name: 'Warm Stone', hex: '#8C7355', role: 'neutral' },
      { name: 'Cream', hex: '#FBF6EC', role: 'background' },
    ],
    typography: {
      primary: 'DM Serif Display',
      secondary: 'Nunito',
      reasoning: 'Serif für Hauptcharakter, gemütlicher Sans für Menü und Body',
    },
    brandVoice: {
      adjectives: ['warm', 'regional', 'familiär'],
      tone: 'Herzlich, direkt, ohne Agency-Schliff. Wir kochen, wie wir es gelernt haben — von der Nonna.',
      doList: [
        'Tagesgerichte nennen',
        'Regionalität betonen',
        'Kontakt einfach halten',
      ],
      dontList: [
        'Keine englischen Headlines',
        'Keine Marketing-Floskeln',
        'Kein "gourmet-crafted" für einfache Gerichte',
      ],
    },
    taglines: [
      'Italienische Küche, wie sie sein soll',
      'Seit 2004 in Charlottenburg',
      'Tisch reservieren oder einfach vorbeikommen',
    ],
    logoPrompt: 'Warm serif wordmark with subtle tomato accent, hand-drawn feel but clean, terracotta on cream',
    brandPersonality: 'Eine Familie, die seit zwei Jahrzehnten in einem Berliner Kiez kocht. Stammgäste kennen den Chef beim Vornamen. Keine Ambition, global zu werden — dafür echt.',
  },
  signals: {
    keywords: ['Trattoria', 'Reservierung', 'Mittagstisch', 'Antipasti', 'Pizza', 'saisonal', 'regional', 'Öffnungszeiten'],
    inferredIndustry: 'Restaurant / Italian Cuisine',
    inferredAudience: 'lokaler Gast, Familie, Pärchen-Dinner, Stammkunde',
    visualCues: ['warm earth palette', 'serif wordmark', 'food photography overhead', 'menu cards', 'location map', 'reservation widget'],
  },
};
