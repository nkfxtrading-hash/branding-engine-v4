import type { RawBrandExtraction } from '../types';

export const dentistLikeFixture: RawBrandExtraction = {
  sourceType: 'fixture',
  sourceLabel: 'Zahnarztpraxis Dr. Berger',
  extractionConfidence: 0.85,
  extractedAt: '2026-04-17T00:00:00.000Z',
  branding: {
    colors: [
      { name: 'Clinic Teal', hex: '#2B8A8A', role: 'primary' },
      { name: 'Clean White', hex: '#FAFBFC', role: 'secondary' },
      { name: 'Soft Mint', hex: '#B7E4DE', role: 'accent' },
      { name: 'Slate 500', hex: '#546776', role: 'neutral' },
      { name: 'Warm Off-White', hex: '#F5F9F9', role: 'background' },
    ],
    typography: {
      primary: 'Source Sans 3',
      secondary: 'Lora',
      reasoning: 'Source Sans 3 für klare Lesbarkeit auf mobilen Geräten, Lora für Patient-Zitate',
    },
    brandVoice: {
      adjectives: ['empathetic', 'calm', 'professional'],
      tone: 'Ruhig, patientenzentriert, ohne Fachjargon. Wir erklären, bevor wir behandeln.',
      doList: [
        'Patient zuerst ansprechen',
        'Konkrete Behandlungsschritte erklären',
        'Zertifizierungen nennen',
      ],
      dontList: [
        'Keine Heilversprechen',
        'Keine Angstbilder',
        'Keine Rabattaktionen',
      ],
    },
    taglines: [
      'Zahnmedizin mit Ruhe und Zeit',
      'Von der Routine bis zum Implantat',
      'Kassen- und Privatpatienten willkommen',
    ],
    logoPrompt: 'Simple geometric mark, rounded edges, teal on white, calm and trustworthy',
    brandPersonality: 'Ruhig, kompetent, zugänglich. Die Praxis versteht sich als Begleiter — nicht als Dienstleister, der schnell durchschleust. Viele ältere Stammpatienten, aber auch junge Familien.',
  },
  signals: {
    keywords: ['Patient', 'Behandlung', 'Prophylaxe', 'Implantat', 'Termin', 'Sprechstunde', 'Zertifizierung', 'Hygienestandard'],
    inferredIndustry: 'Healthcare / Zahnmedizin',
    inferredAudience: 'Patient, Familie, Senior',
    visualCues: ['teal-green palette', 'humanist sans-serif', 'clear appointment CTAs', 'lots of white', 'photos of team not stock'],
  },
};
