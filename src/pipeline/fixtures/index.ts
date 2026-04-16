/**
 * Fixture-Registry — realistische Test-Brands pro Archetype.
 *
 * Diese Fixtures repräsentieren typische (nicht perfekte) Inputs wie sie
 * Stage 1 produzieren würde. Zweck:
 *   - Classifier-Reliability testen OHNE echte PDFs / URLs
 *   - Review-Gate UX testen (Confidence-Werte, Overrides)
 *   - Compatibility-Validator testen (mit absichtlich leicht schiefen Daten)
 *
 * Jeder Fixture sollte von Stage 2 korrekt klassifiziert werden — wenn NICHT,
 * sind entweder die Archetype-Signals zu schwach oder der Prompt muss iteriert werden.
 */
import type { RawBrandExtraction } from '../types';

import { stripeLikeFixture } from './stripe-like';
import { gucciLikeFixture } from './gucci-like';
import { dentistLikeFixture } from './dentist-like';
import { agencyLikeFixture } from './agency-like';
import { pizzeriaLikeFixture } from './pizzeria-like';
import { lawfirmLikeFixture } from './lawfirm-like';

export interface FixtureEntry {
  id: string;
  label: string;
  expectedArchetype: string;
  fixture: RawBrandExtraction;
  /** Notizen für Reviewer: warum dieser Fixture den Archetype trifft */
  testNotes: string;
}

export const FIXTURES: FixtureEntry[] = [
  {
    id: 'stripe-like',
    label: 'Stripe-like (Dev-Platform)',
    expectedArchetype: 'saas.enterprise',
    fixture: stripeLikeFixture,
    testNotes: 'API-fokussierte Sprache, indigo/blue Palette, Inter als Font, CTO-Zielgruppe',
  },
  {
    id: 'gucci-like',
    label: 'Gucci-like (Fashion Luxury)',
    expectedArchetype: 'ecommerce.fashion',
    fixture: gucciLikeFixture,
    testNotes: 'Serif wordmark, monochrome Palette, editorial Tonalität',
  },
  {
    id: 'dentist-like',
    label: 'Dentist-like (Zahnarztpraxis)',
    expectedArchetype: 'healthcare.trust',
    fixture: dentistLikeFixture,
    testNotes: 'Ruhige blau-grüne Palette, "Patient"-fokussiert, Zertifizierungen',
  },
  {
    id: 'agency-like',
    label: 'Creative Studio',
    expectedArchetype: 'creative.agency',
    fixture: agencyLikeFixture,
    testNotes: 'Bold statement, Portfolio-zentriert, eigenwillige Typographie',
  },
  {
    id: 'pizzeria-like',
    label: 'Familienpizzeria',
    expectedArchetype: 'restaurant.casual',
    fixture: pizzeriaLikeFixture,
    testNotes: 'Warm-erdige Farben, Reservierungs-Fokus, lokaler Bezug',
  },
  {
    id: 'lawfirm-like',
    label: 'Kanzlei (Wirtschaftsrecht)',
    expectedArchetype: 'legal.corporate',
    fixture: lawfirmLikeFixture,
    testNotes: 'Navy/Schwarz, Serif, Sie-Form, keine Preise',
  },
];

export function listFixtures(): FixtureEntry[] {
  return FIXTURES;
}

export function getFixture(id: string): RawBrandExtraction {
  const entry = FIXTURES.find(f => f.id === id);
  if (!entry) throw new Error(`Unbekannter Fixture: "${id}"`);
  return entry.fixture;
}
