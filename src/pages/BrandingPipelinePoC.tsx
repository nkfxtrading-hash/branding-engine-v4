/**
 * Branding Pipeline PoC — isolierte Seite zum Verifizieren des
 * Constraint-First-Designs (Stages 1-3 + Review-Gate #1).
 *
 * Zweck:
 *   Bevor Token-Komposition, Blueprint & Codegen gebaut werden, muss
 *   sichergestellt sein, dass der Classifier verlässlich die richtige
 *   Industry-Archetype findet. Diese Seite erlaubt Team-Tests mit:
 *     - PDF-Upload (gleich wie BrandingEngine-Seite)
 *     - Domain-URL (via CORS-Proxy)
 *     - Fixtures (handgeschriebene realistische Test-Brands)
 *
 * Alles läuft sessionStorage-basiert, greift NICHT in den bestehenden
 * BrandingEngine-Flow ein und ist trivial entfernbar, sobald die PoC
 * validiert ist.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FlaskConical, FileUp, Link2, Database, Loader2, CheckCircle2, XCircle,
  RefreshCw, ShieldCheck, Download, AlertTriangle, Sparkles, PlayCircle,
} from 'lucide-react';
import type { Page } from '../types/branding';
import type {
  PipelineInput, PipelineState, PipelineEvent, PipelineStage,
  CompatibilityReport, CompatibilityWarning, ClassificationResult,
  LoadedConstraints, RawBrandExtraction,
} from '../pipeline/types';
import { createPipelineRunner, type PipelineRunner } from '../pipeline/orchestrator';
import { listFixtures } from '../pipeline/fixtures';
import { ArchetypeReviewGate } from '../components/branding/ArchetypeReviewGate';

type InputMode = 'pdf' | 'url' | 'fixture';

interface Props {
  onNavigate: (p: Page) => void;
}

const GEMINI_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.VITE_GOOGLE_GEMINI_KEY ||
  '';

export const BrandingPipelinePoC: React.FC<Props> = ({ onNavigate: _onNavigate }) => {
  const [mode, setMode] = useState<InputMode>('fixture');
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [fixtureId, setFixtureId] = useState<string>(listFixtures()[0]?.id ?? '');

  const [state, setState] = useState<PipelineState | null>(null);
  const [progressMsg, setProgressMsg] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string>('');
  const [gateOpen, setGateOpen] = useState(false);

  const runnerRef = useRef<PipelineRunner | null>(null);

  // ── Runner (lazy) ──────────────────────────────────────────────────
  useEffect(() => {
    if (runnerRef.current) return;
    runnerRef.current = createPipelineRunner(GEMINI_KEY, handleEvent);
    // Re-hydrate aus sessionStorage (falls Page-Reload mitten drin)
    setState(runnerRef.current.getState());
  }, []);

  const handleEvent = (event: PipelineEvent) => {
    switch (event.type) {
      case 'stage-start':
      case 'stage-progress':
        setProgressMsg(event.message);
        break;
      case 'stage-complete':
        setState(event.state);
        if (event.stage === 'done') {
          setRunning(false);
          setProgressMsg('');
        }
        break;
      case 'awaiting-review':
        setState(event.state);
        setRunning(false);
        setProgressMsg('');
        setGateOpen(true);
        break;
      case 'stage-failed':
        setError(event.error);
        setRunning(false);
        setProgressMsg('');
        break;
    }
  };

  // ── Start ──────────────────────────────────────────────────────────
  const start = async () => {
    if (!runnerRef.current) return;
    setError('');
    setRunning(true);
    setGateOpen(false);

    const input = buildInput(mode, { file, url, fixtureId });
    if (!input) {
      setError('Bitte Input wählen: PDF, URL oder Fixture.');
      setRunning(false);
      return;
    }

    if (mode !== 'fixture' && !GEMINI_KEY) {
      setError('Kein Gemini-API-Key gesetzt (VITE_GEMINI_API_KEY). Fixtures funktionieren trotzdem.');
      setRunning(false);
      return;
    }

    try {
      await runnerRef.current.start(input);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setRunning(false);
    }
  };

  // ── Review-Gate-Handler ────────────────────────────────────────────
  const onConfirmClassification = async () => {
    if (!runnerRef.current) return;
    setGateOpen(false);
    setRunning(true);
    try { await runnerRef.current.confirmClassification(); }
    catch (err) { setError(err instanceof Error ? err.message : String(err)); setRunning(false); }
  };

  const onOverrideArchetype = async (archetypeId: string) => {
    if (!runnerRef.current) return;
    setGateOpen(false);
    setRunning(true);
    try { await runnerRef.current.overrideArchetype(archetypeId); }
    catch (err) { setError(err instanceof Error ? err.message : String(err)); setRunning(false); }
  };

  const onReset = () => {
    runnerRef.current?.reset();
    setState(runnerRef.current?.getState() ?? null);
    setError('');
    setProgressMsg('');
    setGateOpen(false);
    setRunning(false);
  };

  // Re-open Gate, falls Pipeline im review-Zustand persistiert ist
  const canReopenGate = state?.stage === 'review' && state.classification && !gateOpen;

  const stage: PipelineStage = state?.stage ?? 'idle';

  return (
    <div className="fade-in" style={{ padding: '0 1rem', maxWidth: 1200, margin: '0 auto' }}>
      {/* ── Header ────────────────────────────────────────── */}
      <div className="page-header" style={{
        marginBottom: '1.5rem', borderBottom: '1px solid var(--border-1)',
        paddingBottom: '1.5rem', display: 'flex', alignItems: 'flex-end',
        justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap',
      }}>
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem', color: 'var(--text-3)' }}>
            PoC · Constraint-First Classifier
          </p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.6rem' }}>
            <FlaskConical size={22} color="var(--accent-text)" />
            Branding Pipeline PoC
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-3)', marginTop: '0.5rem', maxWidth: 720, lineHeight: 1.55 }}>
            Verifiziert die Zuverlässigkeit des Archetype-Classifiers (Stages 1-3 + Review-Gate).
            Keine Codegen, keine Token-Komposition — nur Input → Klassifikation → Constraints.
            Ergebnis dient der Entscheidung, ob die Gesamtarchitektur trägt.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button className="btn-ghost" onClick={onReset} style={{ fontSize: '0.8rem' }}>
            <RefreshCw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* ── Input-Mode-Tabs ─────────────────────────────── */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <ModeTab active={mode === 'fixture'} onClick={() => setMode('fixture')} icon={<Database size={14} />} label="Fixture (Testdaten)" hint="empfohlen" />
        <ModeTab active={mode === 'pdf'} onClick={() => setMode('pdf')} icon={<FileUp size={14} />} label="PDF-Guideline" />
        <ModeTab active={mode === 'url'} onClick={() => setMode('url')} icon={<Link2 size={14} />} label="Domain-URL" />
      </div>

      {/* ── Step 1 Input ────────────────────────────────── */}
      <Card title="1. Brand-Quelle wählen" step={1}>
        {mode === 'fixture' && (
          <FixturePicker fixtureId={fixtureId} onChange={setFixtureId} />
        )}
        {mode === 'pdf' && (
          <PdfInput file={file} onFile={setFile} />
        )}
        {mode === 'url' && (
          <UrlInput url={url} onChange={setUrl} />
        )}
      </Card>

      {/* ── Step 2 Run ──────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1rem 0', flexWrap: 'wrap', gap: '0.75rem' }}>
        <ProgressIndicator stage={stage} progressMsg={progressMsg} running={running} />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {canReopenGate && (
            <button
              className="btn-secondary"
              onClick={() => setGateOpen(true)}
              style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <ShieldCheck size={14} /> Review-Gate öffnen
            </button>
          )}
          <button
            className="btn-primary"
            disabled={running || !canStart(mode, { file, url, fixtureId })}
            onClick={start}
            style={{ fontSize: '0.9rem', padding: '0.7rem 1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            {running
              ? <><Loader2 size={14} className="spin" /> Läuft…</>
              : <><PlayCircle size={14} /> Pipeline starten</>}
          </button>
        </div>
      </div>

      {/* ── Fehlermeldung ───────────────────────────────── */}
      {error && (
        <div style={{
          padding: '0.9rem 1rem', borderRadius: 10, marginBottom: '1rem',
          background: 'rgba(220,38,38,0.08)', color: '#fca5a5',
          border: '1px solid rgba(220,38,38,0.3)', fontSize: '0.85rem',
          display: 'flex', gap: '0.6rem', alignItems: 'flex-start',
        }}>
          <XCircle size={16} style={{ marginTop: 2, flexShrink: 0 }} />
          <div>{error}</div>
        </div>
      )}

      {/* ── Final View ───────────────────────────────────── */}
      <AnimatePresence>
        {state?.stage === 'done' && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <FinalView state={state} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Review-Gate-Modal ────────────────────────────── */}
      <ArchetypeReviewGate
        isOpen={gateOpen}
        classification={state?.classification ?? null}
        onConfirm={onConfirmClassification}
        onOverride={onOverrideArchetype}
        onClose={() => setGateOpen(false)}
      />
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════
// Helpers
// ══════════════════════════════════════════════════════════════════════

function buildInput(
  mode: InputMode,
  { file, url, fixtureId }: { file: File | null; url: string; fixtureId: string },
): PipelineInput | null {
  if (mode === 'pdf' && file) return { kind: 'pdf', file };
  if (mode === 'url' && url.trim()) return { kind: 'url', url: url.trim() };
  if (mode === 'fixture' && fixtureId) return { kind: 'fixture', fixtureId };
  return null;
}

function canStart(
  mode: InputMode,
  { file, url, fixtureId }: { file: File | null; url: string; fixtureId: string },
): boolean {
  if (mode === 'pdf') return !!file;
  if (mode === 'url') return /^https?:\/\//i.test(url.trim());
  return !!fixtureId;
}

// ══════════════════════════════════════════════════════════════════════
// Subcomponents
// ══════════════════════════════════════════════════════════════════════

const ModeTab: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; hint?: string }> =
  ({ active, onClick, icon, label, hint }) => (
  <button onClick={onClick} style={{
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '0.6rem 1rem', borderRadius: 10,
    background: active ? 'var(--accent-dim)' : 'transparent',
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border-1)'}`,
    color: active ? 'var(--accent-text)' : 'var(--text-2)',
    fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
    transition: 'all .15s',
  }}>
    {icon}{label}
    {hint && <span style={{ opacity: .6, fontSize: '0.7rem' }}>· {hint}</span>}
  </button>
);

const Card: React.FC<{ title: string; step: number; children: React.ReactNode }> =
  ({ title, step, children }) => (
  <div style={{
    background: 'var(--bg-card)', border: '1px solid var(--border-1)',
    borderRadius: 14, padding: '1.25rem', marginBottom: '1rem',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem' }}>
      <span style={{
        width: 24, height: 24, borderRadius: '50%',
        background: 'var(--accent-dim)', color: 'var(--accent-text)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.75rem', fontWeight: 700,
      }}>{step}</span>
      <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-1)', margin: 0 }}>{title}</h3>
    </div>
    {children}
  </div>
);

// ── Fixture-Picker ──────────────────────────────────────────────────
const FixturePicker: React.FC<{ fixtureId: string; onChange: (id: string) => void }> = ({ fixtureId, onChange }) => {
  const fixtures = listFixtures();
  const selected = fixtures.find(f => f.id === fixtureId);
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '0.75rem', alignItems: 'center' }}>
        <select className="form-select" value={fixtureId} onChange={e => onChange(e.target.value)}>
          {fixtures.map(f => (
            <option key={f.id} value={f.id}>{f.label} → {f.expectedArchetype}</option>
          ))}
        </select>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
          {fixtures.length} Fixtures verfügbar
        </div>
      </div>
      {selected && (
        <div style={{
          marginTop: '0.75rem', padding: '0.75rem 0.9rem', borderRadius: 10,
          background: 'var(--bg-raised)', border: '1px solid var(--border-1)',
          fontSize: '0.78rem', color: 'var(--text-2)', lineHeight: 1.55,
        }}>
          <div style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>
            Erwartet: <span style={{ fontFamily: 'monospace', color: 'var(--accent-text)' }}>{selected.expectedArchetype}</span>
          </div>
          <div style={{ color: 'var(--text-3)' }}>{selected.testNotes}</div>
        </div>
      )}
    </div>
  );
};

// ── PDF Input ──────────────────────────────────────────────────────
const PdfInput: React.FC<{ file: File | null; onFile: (f: File | null) => void }> = ({ file, onFile }) => {
  const [dragOver, setDragOver] = useState(false);
  if (file) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.9rem 1rem', borderRadius: 10, background: 'var(--bg-raised)',
        border: '1px solid rgba(34,197,94,0.3)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CheckCircle2 size={18} color="#86efac" />
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-1)' }}>{file.name}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{(file.size / 1024).toFixed(1)} KB</div>
          </div>
        </div>
        <button className="btn-ghost" onClick={() => onFile(null)} style={{ fontSize: '0.75rem' }}>Anderes PDF</button>
      </div>
    );
  }
  return (
    <label
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => {
        e.preventDefault(); setDragOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f && f.type === 'application/pdf') onFile(f);
      }}
      style={{
        display: 'block', cursor: 'pointer',
        border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border-1)'}`,
        background: dragOver ? 'var(--accent-dim)' : 'var(--bg-raised)',
        borderRadius: 12, padding: '1.75rem', textAlign: 'center',
        transition: 'all .15s',
      }}>
      <input type="file" accept="application/pdf,.pdf" style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      <FileUp size={26} style={{ color: 'var(--text-3)', marginBottom: 8 }} />
      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>
        Brand-Guideline-PDF ablegen
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
        Benutzt denselben Extractor wie die BrandingEngine-Seite (Gemini Vision)
      </div>
    </label>
  );
};

// ── URL Input ─────────────────────────────────────────────────────
const UrlInput: React.FC<{ url: string; onChange: (v: string) => void }> = ({ url, onChange }) => (
  <div>
    <div style={{ position: 'relative' }}>
      <Link2 size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
      <input
        className="form-input"
        style={{ paddingLeft: 38 }}
        placeholder="https://beispiel.de"
        value={url}
        onChange={e => onChange(e.target.value)}
      />
    </div>
    <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 6, lineHeight: 1.5 }}>
      HTML wird über <code>corsproxy.io</code> geholt und an Gemini übergeben.
      Bei Rate-Limits oder geschützten Seiten schlägt der Fetch fehl — Fallback folgt in V2.
    </div>
  </div>
);

// ── Progress Indicator ──────────────────────────────────────────
const ProgressIndicator: React.FC<{ stage: PipelineStage; progressMsg: string; running: boolean }> = ({ stage, progressMsg, running }) => {
  const steps: Array<{ id: PipelineStage[]; label: string }> = [
    { id: ['input'], label: 'Input' },
    { id: ['classify', 'review'], label: 'Classify' },
    { id: ['constraints', 'done'], label: 'Constraints' },
  ];
  const indexOf = (s: PipelineStage): number => {
    if (s === 'input') return 0;
    if (s === 'classify' || s === 'review') return 1;
    if (s === 'constraints' || s === 'done') return 2;
    return -1;
  };
  const current = indexOf(stage);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {steps.map((step, i) => {
          const active = current === i && stage !== 'done';
          const done = current > i || stage === 'done';
          const pending = current < i;
          return (
            <React.Fragment key={step.label}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.3rem 0.65rem', borderRadius: 999,
                background: done ? 'rgba(34,197,94,0.12)' : active ? 'var(--accent-dim)' : 'var(--bg-raised)',
                border: `1px solid ${done ? 'rgba(34,197,94,0.35)' : active ? 'var(--accent)' : 'var(--border-1)'}`,
                fontSize: '0.72rem', fontWeight: 600,
                color: done ? '#86efac' : active ? 'var(--accent-text)' : 'var(--text-3)',
              }}>
                {done ? <CheckCircle2 size={10} /> : active ? <Loader2 size={10} className="spin" /> : <span style={{ opacity: 0.5 }}>{i + 1}</span>}
                {step.label}
              </div>
              {i < steps.length - 1 && (
                <div style={{ width: 18, height: 1, background: pending ? 'var(--border-1)' : 'rgba(34,197,94,0.35)' }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      {running && progressMsg && (
        <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>
          {progressMsg}
        </div>
      )}
      {stage === 'review' && !running && (
        <div style={{ fontSize: '0.75rem', color: 'var(--accent-text)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <ShieldCheck size={12} /> Review-Gate aktiv — bitte bestätigen
        </div>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════
// Final View
// ══════════════════════════════════════════════════════════════════════

const FinalView: React.FC<{ state: PipelineState }> = ({ state }) => {
  if (!state.raw || !state.classification || !state.constraints) return null;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipeline-poc-${state.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
      {/* Summary */}
      <div style={{
        background: 'var(--bg-card)', border: '1px solid rgba(34,197,94,0.3)',
        borderRadius: 14, padding: '1.25rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CheckCircle2 size={22} color="#86efac" />
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-1)' }}>Pipeline abgeschlossen</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                Archetype: <span style={{ fontFamily: 'monospace', color: 'var(--accent-text)' }}>{state.classification.archetypeId}</span>
                {' · '}
                Quelle: {state.raw.sourceType} · {state.raw.sourceLabel}
              </div>
            </div>
          </div>
          <button className="btn-secondary" onClick={exportJson} style={{ fontSize: '0.8rem' }}>
            <Download size={14} /> JSON exportieren
          </button>
        </div>
      </div>

      {/* Sections */}
      <Section title="Stage 1 — Raw Brand Extraction">
        <RawSection raw={state.raw} />
      </Section>

      <Section title="Stage 2 — Classification">
        <ClassificationSection classification={state.classification} />
      </Section>

      <Section title="Stage 3 — Loaded Constraints">
        <ConstraintsSection constraints={state.constraints} />
      </Section>

      {state.compatibility && (
        <Section title="Stage 3 — Compatibility Report">
          <CompatibilitySection report={state.compatibility} />
        </Section>
      )}

      <Section title="Vollständiger Pipeline-State (JSON)" collapsed>
        <pre style={{
          margin: 0, padding: '0.85rem', background: '#0a0910',
          borderRadius: 10, fontSize: '0.7rem', color: '#d4d4d8',
          overflow: 'auto', maxHeight: 420,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          border: '1px solid var(--border-1)',
        }}>{JSON.stringify(state, null, 2)}</pre>
      </Section>
    </div>
  );
};

const Section: React.FC<{ title: string; collapsed?: boolean; children: React.ReactNode }> = ({ title, collapsed, children }) => {
  const [open, setOpen] = useState(!collapsed);
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-1)', borderRadius: 14, overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(v => !v)}
        className="btn-ghost"
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '0.9rem 1.1rem', fontSize: '0.88rem', fontWeight: 600, borderRadius: 0,
        }}>
        <span style={{ color: 'var(--text-1)' }}>{title}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div style={{ padding: '0 1.1rem 1.1rem' }}>{children}</div>
      )}
    </div>
  );
};

const RawSection: React.FC<{ raw: RawBrandExtraction }> = ({ raw }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
    <div>
      <Label>Quelle</Label><Value>{raw.sourceType} — {raw.sourceLabel}</Value>
      <Label>Extraktions-Confidence</Label><Value>{Math.round(raw.extractionConfidence * 100)}%</Value>
      <Label>Inferred Industry</Label><Value>{raw.signals.inferredIndustry}</Value>
      <Label>Inferred Audience</Label><Value>{raw.signals.inferredAudience}</Value>
      <Label>Keywords</Label><Value>{raw.signals.keywords.slice(0, 8).join(', ') || '—'}</Value>
      <Label>Visual Cues</Label><Value>{raw.signals.visualCues.join(' · ') || '—'}</Value>
    </div>
    <div>
      <Label>Farben</Label>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '0.6rem' }}>
        {raw.branding.colors.map((c, i) => (
          <div key={i} title={`${c.name} · ${c.hex} · ${c.role}`} style={{
            width: 28, height: 28, borderRadius: 6, background: c.hex,
            border: '1px solid var(--border-1)',
          }} />
        ))}
      </div>
      <Label>Typografie</Label>
      <Value>{raw.branding.typography.primary} / {raw.branding.typography.secondary}</Value>
      <Label>Ton</Label><Value>{raw.branding.brandVoice.adjectives.join(', ')}</Value>
      <Label>Tagline</Label><Value>{raw.branding.taglines[0] ?? '—'}</Value>
    </div>
  </div>
);

const ClassificationSection: React.FC<{ classification: ClassificationResult }> = ({ classification }) => {
  const pct = Math.round(classification.confidence * 100);
  const color = classification.confidence >= 0.8 ? '#22c55e' : classification.confidence >= 0.6 ? '#f59e0b' : '#ef4444';
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.75rem' }}>
        <Sparkles size={20} color="var(--accent-text)" />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>{classification.archetypeName}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>{classification.archetypeId}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{pct}%</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>
            {classification.source === 'manual-override' ? 'manuell' : 'auto'}
          </div>
        </div>
      </div>
      <Label>Begründung</Label>
      <Value>{classification.reasoning}</Value>
      {classification.alternatives.length > 0 && (
        <>
          <Label>Alternativen</Label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {classification.alternatives.map(alt => (
              <div key={alt.archetypeId} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '0.4rem 0.6rem', borderRadius: 6,
                background: 'var(--bg-raised)', fontSize: '0.78rem',
              }}>
                <span>
                  <span style={{ color: 'var(--text-1)', fontWeight: 600 }}>{alt.archetypeName}</span>
                  <span style={{ color: 'var(--text-3)', fontFamily: 'monospace', marginLeft: 8 }}>{alt.archetypeId}</span>
                </span>
                <span style={{ color: 'var(--text-3)', fontFamily: 'monospace' }}>
                  {Math.round(alt.confidence * 100)}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const ConstraintsSection: React.FC<{ constraints: LoadedConstraints }> = ({ constraints }) => {
  const a = constraints.archetype;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
      <div>
        <Label>Archetype</Label>
        <Value>{a.name} <span style={{ color: 'var(--text-3)', fontFamily: 'monospace' }}>— {a.id}</span></Value>
        <Label>Tagline</Label><Value>{a.tagline}</Value>
        <Label>Palette-Strategie</Label><Value>{a.visualRules.colorPalette.paletteStrategy}</Value>
        <Label>Primary-Hues</Label><Value>{a.visualRules.colorPalette.primaryHueRange.join(', ')}</Value>
        <Label>Verbotene Hues</Label><Value>{a.visualRules.colorPalette.forbiddenHues.join(', ') || '—'}</Value>
        <Label>Hero</Label><Value>{a.layoutRules.heroVariant}</Value>
        <Label>Pricing</Label><Value>{a.layoutRules.pricingVariant}</Value>
      </div>
      <div>
        <Label>Pflicht-Sections</Label><Value>{a.layoutRules.requiredSections.join(', ')}</Value>
        <Label>Optional</Label><Value>{a.layoutRules.optionalSections.join(', ') || '—'}</Value>
        <Label>Component-Whitelist</Label><Value>{a.componentWhitelist.slice(0, 8).join(', ')}</Value>
        <Label>Strictness</Label>
        <Value>
          Colors: <code>{a.strictness.colors}</code> · Typo: <code>{a.strictness.typography}</code> · Layout: <code>{a.strictness.layout}</code>
        </Value>
        <Label>Quality Bar</Label>
        <Value>A11y ≥ {a.qualityBar.accessibilityMin} · Lesbarkeit ≥ {a.qualityBar.copyReadabilityTarget}</Value>
      </div>
    </div>
  );
};

const CompatibilitySection: React.FC<{ report: CompatibilityReport }> = ({ report }) => {
  const pct = Math.round(report.overallFit * 100);
  const color = report.hasBlockers ? '#ef4444' : pct >= 80 ? '#22c55e' : '#f59e0b';
  return (
    <div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '0.75rem',
      }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-3)' }}>Overall-Fit</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{pct}%</div>
        </div>
        {report.hasBlockers && (
          <div style={{
            padding: '0.3rem 0.6rem', borderRadius: 8,
            background: 'rgba(220,38,38,0.12)', color: '#fca5a5',
            border: '1px solid rgba(220,38,38,0.3)',
            fontSize: '0.72rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4,
          }}>
            <AlertTriangle size={12} /> Blocker vorhanden
          </div>
        )}
      </div>
      {report.warnings.length === 0 ? (
        <div style={{
          padding: '0.75rem', borderRadius: 8, background: 'rgba(34,197,94,0.1)',
          color: '#86efac', fontSize: '0.8rem',
        }}>
          Keine Konflikte gefunden — Brand passt sauber in den Archetype.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {report.warnings.map((w, i) => <WarningRow key={i} warning={w} />)}
        </div>
      )}
    </div>
  );
};

const WarningRow: React.FC<{ warning: CompatibilityWarning }> = ({ warning }) => {
  const palette = {
    error: { bg: 'rgba(220,38,38,0.1)', border: 'rgba(220,38,38,0.35)', fg: '#fca5a5' },
    warning: { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.35)', fg: '#fcd34d' },
    info: { bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.35)', fg: '#a5b4fc' },
  }[warning.severity];
  return (
    <div style={{
      padding: '0.7rem 0.85rem', borderRadius: 10,
      background: palette.bg, border: `1px solid ${palette.border}`,
      fontSize: '0.8rem', color: 'var(--text-2)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <AlertTriangle size={14} color={palette.fg} style={{ marginTop: 2 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.72rem', color: palette.fg, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 2 }}>
            {warning.severity} · {warning.rule}
          </div>
          <div style={{ color: 'var(--text-1)', marginBottom: 3 }}>{warning.message}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
            Gefunden: <code>{warning.found}</code>
          </div>
          {warning.suggestion && (
            <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 3 }}>
              → {warning.suggestion}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Inline Helpers ─────────────────────────────────────────────────
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: '0.6rem', marginBottom: 3 }}>
    {children}
  </div>
);

const Value: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: '0.82rem', color: 'var(--text-1)', lineHeight: 1.5 }}>
    {children}
  </div>
);
