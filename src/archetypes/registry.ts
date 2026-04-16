/**
 * Archetype-Registry — Zentrales Verzeichnis aller verfügbaren Archetypes.
 *
 * Neue Archetypes hinzufügen:
 *   1. JSON-Datei unter src/archetypes/<domain>.<style>.json anlegen
 *   2. Hier importieren und in ARCHETYPES-Array einfügen
 *   3. Fertig — Classifier sieht den neuen Archetype automatisch
 */
import type { ArchetypeConfig } from './types';

import saasEnterprise from './saas.enterprise.json';
import ecommerceFashion from './ecommerce.fashion.json';
import healthcareTrust from './healthcare.trust.json';
import creativeAgency from './creative.agency.json';
import restaurantCasual from './restaurant.casual.json';
import legalCorporate from './legal.corporate.json';

/**
 * ACHTUNG bei TS-Cast: Die JSON-Struktur wird hier als ArchetypeConfig typisiert.
 * Bei Änderungen am Schema in types.ts müssen die JSONs konsistent aktualisiert werden
 * (TS-Compile warnt nicht, weil JSON-Imports per default als `any` kommen).
 */
export const ARCHETYPES: ArchetypeConfig[] = [
  saasEnterprise as ArchetypeConfig,
  ecommerceFashion as ArchetypeConfig,
  healthcareTrust as ArchetypeConfig,
  creativeAgency as ArchetypeConfig,
  restaurantCasual as ArchetypeConfig,
  legalCorporate as ArchetypeConfig,
];

/** Alle Archetypes als Liste für UI-Dropdowns etc. */
export function listArchetypes(): ArchetypeConfig[] {
  return ARCHETYPES;
}

/** Archetype per ID holen. Wirft bei unbekannter ID. */
export function getArchetype(id: string): ArchetypeConfig {
  const found = ARCHETYPES.find(a => a.id === id);
  if (!found) {
    throw new Error(`Unbekannter Archetype: "${id}". Verfügbar: ${ARCHETYPES.map(a => a.id).join(', ')}`);
  }
  return found;
}

/** Archetype-IDs als Array — für Classifier-Prompt */
export function archetypeIds(): string[] {
  return ARCHETYPES.map(a => a.id);
}

/**
 * Reduzierte Signal-Ansicht für den Classifier-Prompt.
 * Wir senden dem LLM NUR id/name/tagline/signals — nicht die kompletten Regeln,
 * damit der Prompt knapp bleibt und das LLM nur anhand der relevanten Merkmale entscheidet.
 */
export interface ArchetypeSignalSummary {
  id: string;
  name: string;
  tagline: string;
  signals: ArchetypeConfig['signals'];
}

export function archetypeSignalSummaries(): ArchetypeSignalSummary[] {
  return ARCHETYPES.map(a => ({
    id: a.id,
    name: a.name,
    tagline: a.tagline,
    signals: a.signals,
  }));
}
