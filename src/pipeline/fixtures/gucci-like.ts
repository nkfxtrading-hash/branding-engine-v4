import type { RawBrandExtraction } from '../types';

export const gucciLikeFixture: RawBrandExtraction = {
  sourceType: 'fixture',
  sourceLabel: 'Gucci-like (Fashion Luxury)',
  extractionConfidence: 0.88,
  extractedAt: '2026-04-17T00:00:00.000Z',
  branding: {
    colors: [
      { name: 'Noir', hex: '#0A0A0A', role: 'primary' },
      { name: 'Warm Ivory', hex: '#F5F1EA', role: 'secondary' },
      { name: 'Heritage Gold', hex: '#B88746', role: 'accent' },
      { name: 'Stone', hex: '#8A8278', role: 'neutral' },
      { name: 'Paper', hex: '#FFFFFF', role: 'background' },
    ],
    typography: {
      primary: 'Playfair Display',
      secondary: 'Source Sans 3',
      reasoning: 'Serif für editorial Headlines, serifenloser Body für Lesbarkeit auf Produktseiten',
    },
    brandVoice: {
      adjectives: ['restrained', 'evocative', 'heritage'],
      tone: 'Sensorisch, zurückhaltend, niemals laut. Die Produkte sprechen, nicht die Seite.',
      doList: [
        'Knappe Überschriften',
        'Großzügige Fotografie',
        'Herkunft und Handwerk erwähnen',
      ],
      dontList: [
        'Keine Rabatt-Ankündigungen',
        'Keine Ausrufezeichen',
        'Keine Urgency-Copy',
      ],
    },
    taglines: [
      'Crafted in Florence since 1921',
      'An atelier, not a storefront',
      'Heritage, continued',
    ],
    logoPrompt: 'Classic serif wordmark, all caps, tight letter spacing, black on ivory, no embellishment',
    brandPersonality: 'Leise, wertig, kuratiert. Die Brand glaubt nicht an Marketing, sondern an Ware. Jeder Auftritt ist editorial komponiert — nichts ist zufällig.',
  },
  signals: {
    keywords: ['collection', 'atelier', 'craftsmanship', 'heritage', 'Florence', 'silhouette', 'season', 'bespoke'],
    inferredIndustry: 'Fashion / Luxury Apparel',
    inferredAudience: 'Luxus-Konsument, Fashion-Enthusiast, wertbewusst',
    visualCues: ['black-and-ivory dominance', 'serif wordmark', 'full-bleed product photography', 'generous whitespace', 'minimal UI chrome'],
  },
};
