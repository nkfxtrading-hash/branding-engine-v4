import type { RawBrandExtraction } from '../types';

export const agencyLikeFixture: RawBrandExtraction = {
  sourceType: 'fixture',
  sourceLabel: 'Studio Kollektiv (Brand & Motion)',
  extractionConfidence: 0.83,
  extractedAt: '2026-04-17T00:00:00.000Z',
  branding: {
    colors: [
      { name: 'Jet Black', hex: '#0B0B0B', role: 'primary' },
      { name: 'Signal Orange', hex: '#FF5722', role: 'secondary' },
      { name: 'Electric Violet', hex: '#7F3FFF', role: 'accent' },
      { name: 'Bone', hex: '#E8E3D9', role: 'neutral' },
      { name: 'Paper', hex: '#FAFAF8', role: 'background' },
    ],
    typography: {
      primary: 'PP Neue Machina',
      secondary: 'GT Sectra',
      reasoning: 'Machina für eigenwillige Headlines, Sectra als editorialer Kontrast',
    },
    brandVoice: {
      adjectives: ['opinionated', 'crafted', 'direct'],
      tone: 'Pointiert, manchmal provokant. Keine Agency-Floskeln. Case-Studies reden für uns.',
      doList: [
        'Haltung zeigen',
        'Arbeit zuerst, Text danach',
        'Konkrete Rolle pro Case',
      ],
      dontList: [
        'Kein "wir sind leidenschaftlich"',
        'Keine generischen Service-Listen',
        'Kein Marketing-Sprech',
      ],
    },
    taglines: [
      'Wir bauen Brands, die bleiben',
      'Design first. Noise last.',
      'Studio für unangenehme Fragen',
    ],
    logoPrompt: 'Bold display wordmark, tight kerning, high contrast, no ornament, can be animated',
    brandPersonality: 'Haltungsgetrieben, handwerksstolz, nicht immer bequem. Kuratiert statt volumenorientiert. Kunden wählen das Studio wegen Perspektive, nicht wegen Preis.',
  },
  signals: {
    keywords: ['studio', 'brand-identity', 'case-study', 'portfolio', 'campaign', 'editorial', 'motion', 'craft'],
    inferredIndustry: 'Creative Agency / Design Studio',
    inferredAudience: 'CMO, Brand Manager, Founder',
    visualCues: ['oversized display typography', 'black + signal color', 'portfolio grid', 'case-study films', 'editorial spacing'],
  },
};
