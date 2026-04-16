/**
 * Pipeline-Typen für den Constraint-First Branding PoC.
 *
 * Stages:
 *   1 Input → RawBrandExtraction
 *   2 Classify → ClassificationResult
 *   3 Constraints → LoadedConstraints (+ CompatibilityReport)
 */
import type { BrandingData } from '../types/branding';
import type { ArchetypeConfig } from '../archetypes/types';

// ── Stage 1 Output ─────────────────────────────────────────────────
/**
 * Industrie-Signale die beim Input-Parsing erkannt wurden.
 * Werden dem Classifier zusätzlich zur BrandingData übergeben,
 * um die Entscheidung informierter zu machen.
 */
export interface IndustrySignals {
  /** Freitext-Keywords die im Content gefunden wurden (niedrig priorisiert im Classifier) */
  keywords: string[];
  /** Vom Extractor abgeleitete Branche (z.B. "Medical", "E-Commerce", "SaaS") */
  inferredIndustry: string;
  /** Zielgruppen-Vermutung (z.B. "B2B Decision-Maker", "lokaler Konsument") */
  inferredAudience: string;
  /** Detektierte visuelle Hinweise (z.B. "dark color palette", "lots of whitespace") */
  visualCues: string[];
}

export type PipelineSourceType = 'pdf' | 'url' | 'fixture';

export interface RawBrandExtraction {
  /** Woher kamen die Daten? */
  sourceType: PipelineSourceType;
  /** Filename oder URL oder Fixture-Name */
  sourceLabel: string;
  /** Extrahierte Brand-Daten (gleiches Schema wie bestehende BrandingData) */
  branding: BrandingData;
  /** Zusätzliche Signals fürs Matching */
  signals: IndustrySignals;
  /** Wie sicher war der Extractor (0-1) */
  extractionConfidence: number;
  /** ISO-Timestamp */
  extractedAt: string;
}

// ── Stage 2 Output ─────────────────────────────────────────────────
export interface ClassificationAlternative {
  archetypeId: string;
  archetypeName: string;
  confidence: number;
  reasoning: string;
}

export interface ClassificationResult {
  /** Gewählter Archetype (höchste Konfidenz) */
  archetypeId: string;
  archetypeName: string;
  /** 0-1 — wie sicher ist das LLM */
  confidence: number;
  /** Freitext-Begründung vom LLM */
  reasoning: string;
  /** Top-3 Alternativen (falls manuelle Korrektur nötig) */
  alternatives: ClassificationAlternative[];
  /** Hinweis: wurde automatisch gewählt oder manuell überschrieben */
  source: 'auto' | 'manual-override';
}

// ── Stage 3 Output ─────────────────────────────────────────────────
export type CompatibilitySeverity = 'info' | 'warning' | 'error';

export interface CompatibilityWarning {
  severity: CompatibilitySeverity;
  /** Welche Regel wurde verletzt */
  rule: string;
  /** Was im Brand-Input wurde gefunden */
  found: string;
  /** Menschenlesbare Erklärung */
  message: string;
  /** Empfehlung zur Auflösung (optional) */
  suggestion?: string;
}

export interface CompatibilityReport {
  /** Gibt es Blocker (error-severity)? */
  hasBlockers: boolean;
  /** Score 0-1 — wie gut passt die Brand zum Archetype? */
  overallFit: number;
  warnings: CompatibilityWarning[];
}

export interface LoadedConstraints {
  /** Vollständiger Archetype (das geladene Regelset) */
  archetype: ArchetypeConfig;
  /** Zeitpunkt des Ladens */
  loadedAt: string;
}

// ── Pipeline-State ─────────────────────────────────────────────────
export type PipelineStage = 'idle' | 'input' | 'classify' | 'constraints' | 'review' | 'done' | 'failed';

export interface PipelineState {
  id: string;
  stage: PipelineStage;
  /** Stage 1 Output (null solange nicht gelaufen) */
  raw: RawBrandExtraction | null;
  /** Stage 2 Output */
  classification: ClassificationResult | null;
  /** Stage 3 Output */
  constraints: LoadedConstraints | null;
  /** Stage 3 Compatibility-Check */
  compatibility: CompatibilityReport | null;
  /** Fehler (falls stage = 'failed') */
  error: string | null;
  /** ISO */
  createdAt: string;
  updatedAt: string;
}

// ── Events fürs UI ─────────────────────────────────────────────────
export type PipelineEvent =
  | { type: 'stage-start'; stage: PipelineStage; message: string }
  | { type: 'stage-progress'; stage: PipelineStage; message: string }
  | { type: 'stage-complete'; stage: PipelineStage; state: PipelineState }
  | { type: 'stage-failed'; stage: PipelineStage; error: string }
  | { type: 'awaiting-review'; state: PipelineState };

// ── Pipeline-Input-Varianten ───────────────────────────────────────
export type PipelineInput =
  | { kind: 'pdf'; file: File }
  | { kind: 'url'; url: string }
  | { kind: 'fixture'; fixtureId: string };
