/**
 * Pipeline-Orchestrator — führt Stages 1→2→3 sequentiell aus.
 *
 * Fluss:
 *   1. Stage 1 (Input-Normalization)
 *   2. Stage 2 (Classification) → Review-Gate erforderlich
 *   3. Nach User-Bestätigung: Stage 3 (Constraints + Compatibility)
 *
 * State wird in sessionStorage persistiert, damit ein Page-Reload
 * mitten in der Pipeline nicht alles wegwirft (PoC-freundlich).
 *
 * API:
 *   const runner = createPipelineRunner(apiKey, onEvent);
 *   await runner.start(input);           // läuft Stage 1+2, dann pausiert
 *   runner.confirmClassification();      // fährt mit Stage 3 fort
 *   runner.overrideArchetype(id);        // ändert Archetype + fährt mit Stage 3 fort
 */
import type {
  PipelineInput,
  PipelineState,
  PipelineEvent,
  PipelineStage,
  ClassificationResult,
} from './types';
import { runStage1 } from './stage1-input';
import { classifyBrand, buildManualOverride } from './stage2-classify';
import { loadConstraints, validateCompatibility } from './stage3-constraints';
import { uid, now } from '../services/storage';

const STORAGE_KEY = 'mt_pipeline_poc_state_v1';

export type PipelineEventHandler = (event: PipelineEvent) => void;

export interface PipelineRunner {
  getState(): PipelineState;
  start(input: PipelineInput): Promise<void>;
  confirmClassification(): Promise<void>;
  overrideArchetype(archetypeId: string): Promise<void>;
  reset(): void;
}

export function createPipelineRunner(
  apiKey: string,
  onEvent?: PipelineEventHandler,
): PipelineRunner {
  let state: PipelineState = loadFromSession() ?? createEmptyState();

  function emit(event: PipelineEvent) {
    onEvent?.(event);
  }

  function persist() {
    state = { ...state, updatedAt: now() };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // sessionStorage voll oder nicht verfügbar — in PoC ignorierbar
    }
  }

  function setStage(stage: PipelineStage) {
    state = { ...state, stage };
    persist();
  }

  async function start(input: PipelineInput): Promise<void> {
    // Reset bei neuem Run
    state = createEmptyState();
    persist();

    try {
      // ── Stage 1 ───────────────────────────────────────────
      setStage('input');
      emit({ type: 'stage-start', stage: 'input', message: 'Input wird verarbeitet…' });

      const raw = await runStage1(input, {
        apiKey,
        onProgress: msg => emit({ type: 'stage-progress', stage: 'input', message: msg }),
      });

      state = { ...state, raw };
      persist();
      emit({ type: 'stage-complete', stage: 'input', state });

      // ── Stage 2 ───────────────────────────────────────────
      setStage('classify');
      emit({ type: 'stage-start', stage: 'classify', message: 'Archetype wird bestimmt…' });

      const classification = await classifyBrand(raw, {
        apiKey,
        onProgress: msg => emit({ type: 'stage-progress', stage: 'classify', message: msg }),
      });

      state = { ...state, classification };
      persist();
      emit({ type: 'stage-complete', stage: 'classify', state });

      // ── Pause für Review-Gate ─────────────────────────────
      setStage('review');
      emit({ type: 'awaiting-review', state });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      state = { ...state, stage: 'failed', error: message };
      persist();
      emit({ type: 'stage-failed', stage: state.stage, error: message });
    }
  }

  async function runStage3(finalClassification: ClassificationResult) {
    try {
      setStage('constraints');
      emit({ type: 'stage-start', stage: 'constraints', message: 'Lade Design-Constraints…' });

      const loaded = loadConstraints(finalClassification.archetypeId);
      state = { ...state, constraints: loaded, classification: finalClassification };
      persist();

      if (!state.raw) throw new Error('Interner Fehler: raw extraction fehlt');

      emit({ type: 'stage-progress', stage: 'constraints', message: 'Prüfe Kompatibilität…' });
      const compatibility = validateCompatibility(state.raw, loaded.archetype);
      state = { ...state, compatibility };
      persist();

      setStage('done');
      emit({ type: 'stage-complete', stage: 'done', state });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      state = { ...state, stage: 'failed', error: message };
      persist();
      emit({ type: 'stage-failed', stage: state.stage, error: message });
    }
  }

  async function confirmClassification(): Promise<void> {
    if (!state.classification) throw new Error('Keine Klassifikation zum Bestätigen');
    if (state.stage !== 'review') throw new Error('Pipeline ist nicht im Review-Zustand');
    await runStage3(state.classification);
  }

  async function overrideArchetype(archetypeId: string): Promise<void> {
    if (state.stage !== 'review') throw new Error('Override nur im Review-Zustand möglich');
    const newClassification = buildManualOverride(archetypeId, state.classification);
    await runStage3(newClassification);
  }

  function reset() {
    state = createEmptyState();
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
  }

  return {
    getState: () => state,
    start,
    confirmClassification,
    overrideArchetype,
    reset,
  };
}

// ── Helpers ────────────────────────────────────────────────────────
function createEmptyState(): PipelineState {
  const t = now();
  return {
    id: uid(),
    stage: 'idle',
    raw: null,
    classification: null,
    constraints: null,
    compatibility: null,
    error: null,
    createdAt: t,
    updatedAt: t,
  };
}

function loadFromSession(): PipelineState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PipelineState;
    // Sanity check — wenn State failed oder done ist, frisch starten
    if (parsed.stage === 'done' || parsed.stage === 'failed') return null;
    return parsed;
  } catch {
    return null;
  }
}
