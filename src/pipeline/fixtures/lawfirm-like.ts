import type { RawBrandExtraction } from '../types';

export const lawfirmLikeFixture: RawBrandExtraction = {
  sourceType: 'fixture',
  sourceLabel: 'Hartmann Krüger Rechtsanwälte Partnerschaft',
  extractionConfidence: 0.89,
  extractedAt: '2026-04-17T00:00:00.000Z',
  branding: {
    colors: [
      { name: 'Deep Navy', hex: '#0E1B36', role: 'primary' },
      { name: 'Parchment', hex: '#F2EEE4', role: 'secondary' },
      { name: 'Muted Gold', hex: '#9A7D2F', role: 'accent' },
      { name: 'Slate 700', hex: '#2E3A4B', role: 'neutral' },
      { name: 'Bone White', hex: '#F8F6F0', role: 'background' },
    ],
    typography: {
      primary: 'Canela',
      secondary: 'Source Serif 4',
      reasoning: 'Canela für Partner-Auftritte, Source Serif als lesbare Body-Variante in Publikationen',
    },
    brandVoice: {
      adjectives: ['formal', 'präzise', 'diskret'],
      tone: 'Zurückhaltend, sachlich, ohne Werbe-Ton. Wir zitieren Rankings, nicht uns selbst.',
      doList: [
        'Sie-Form konsequent',
        'Rechtsgebiete klar benennen',
        'Partner-Qualifikationen zeigen',
      ],
      dontList: [
        'Keine Du-Form',
        'Keine Preise auf der Website',
        'Keine "Erfolgsquoten"-Claims',
      ],
    },
    taglines: [
      'Wirtschaftsrecht für den gehobenen Mittelstand',
      'Seit 1978 am Standort Frankfurt',
      'Partnerschaft mit Tiefe',
    ],
    logoPrompt: 'Classical serif wordmark, navy on parchment, no embellishment, stable and formal',
    brandPersonality: 'Konservativ, inhaberorientiert, langfristig denkend. Keine Digital-First-Kanzlei, sondern eine, die Mandanten über Jahrzehnte begleitet. Mandate werden empfohlen, nicht gegoogelt.',
  },
  signals: {
    keywords: ['Kanzlei', 'Partner', 'Sozietät', 'Wirtschaftsrecht', 'M&A', 'Beratung', 'Standort', 'Rechtsgebiete', 'Mandant'],
    inferredIndustry: 'Rechtsanwälte / Wirtschaftsrecht',
    inferredAudience: 'Unternehmer, Mittelstand, C-Level, Family Office',
    visualCues: ['deep navy palette', 'serif typography', 'formal partner portraits', 'centered layouts', 'minimal navigation'],
  },
};
