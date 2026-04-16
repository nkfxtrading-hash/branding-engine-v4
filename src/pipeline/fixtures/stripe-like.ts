import type { RawBrandExtraction } from '../types';

export const stripeLikeFixture: RawBrandExtraction = {
  sourceType: 'fixture',
  sourceLabel: 'Stripe-like (Dev-Platform)',
  extractionConfidence: 0.92,
  extractedAt: '2026-04-17T00:00:00.000Z',
  branding: {
    colors: [
      { name: 'Electric Indigo', hex: '#635BFF', role: 'primary' },
      { name: 'Deep Space', hex: '#0A2540', role: 'secondary' },
      { name: 'Signal Cyan', hex: '#00D4FF', role: 'accent' },
      { name: 'Slate 600', hex: '#425466', role: 'neutral' },
      { name: 'Paper', hex: '#FFFFFF', role: 'background' },
    ],
    typography: {
      primary: 'Inter',
      secondary: 'IBM Plex Mono',
      reasoning: 'Inter für klare UI-Lesbarkeit, Mono für Code-Snippets in Docs',
    },
    brandVoice: {
      adjectives: ['precise', 'technical', 'confident'],
      tone: 'Direkt, technisch präzise, outcome-fokussiert. Wir versprechen nichts, was wir nicht messen können.',
      doList: [
        'Lead mit Outcome, nicht Feature',
        'Zeig Code-Samples wenn relevant',
        'Messbare Claims mit Benchmark',
      ],
      dontList: [
        'Keine Superlative ohne Beleg',
        'Keine Emojis in Headlines',
      ],
    },
    taglines: [
      'Payments infrastructure for the internet',
      'Build, scale, and manage your entire payments stack',
      'From first dollar to IPO',
    ],
    logoPrompt: 'Minimalist wordmark, deep indigo, geometric sans-serif, optical corrections, tech-feel',
    brandPersonality: 'Developer-first, sachlich, vertrauensvoll. Keine Marketing-Fanfare, sondern Fokus auf technische Exzellenz und API-Qualität. Die Brand funktioniert, weil sie weniger verspricht als sie liefert.',
  },
  signals: {
    keywords: ['API', 'platform', 'integration', 'webhooks', 'SDK', 'documentation', 'scale', 'developer', 'payments', 'infrastructure'],
    inferredIndustry: 'SaaS / DevTool / Payments',
    inferredAudience: 'Engineers, CTOs, Platform Teams',
    visualCues: ['dark navy background', 'indigo gradients', 'sans-serif typography', 'code snippets', 'API documentation style'],
  },
};
