/**
 * Branding Engine — MVP Workflow
 *
 *  Source (PDF or existing Client)
 *    ↓ (Gemini Vision extracts BrandingData if PDF)
 *  Figma Template URL + Output Format
 *    ↓ (Make.com webhook — or local fallback)
 *  Live job polling
 *    ↓
 *  Preview + Code snippets + One-click WebsiteBuilder handoff
 */
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, FileUp, Link2, Wand2, CheckCircle2, XCircle, Loader2,
  Copy, ExternalLink, History, Rocket, Palette, Cloud, HardDrive,
} from 'lucide-react';
import type { BrandingData, Client, Page } from '../types/branding';
import type { FigmaJob, FigmaOutputFormat, BrandPdfImport } from '../types/figmaEngine';
import {
  getClients,
  saveBrandingEngineHandoff,
  upsertImportedClient,
} from '../services/storage';
import {
  triggerFigmaJob, pollJob, listJobs, isValidFigmaUrl, isWebhookConfigured,
} from '../services/figmaEngine';
import { extractBrandingFromPdf } from '../services/brandImport';

type SourceMode = 'client' | 'pdf';

interface Props {
  onNavigate: (p: Page) => void;
}

const GEMINI_KEY =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.VITE_GOOGLE_GEMINI_KEY ||
  '';

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export const BrandingEngine: React.FC<Props> = ({ onNavigate }) => {
  // Source
  const clients = useMemo(() => getClients().filter((client: Client) => client.brandingData), []);
  const [sourceMode, setSourceMode] = useState<SourceMode>(clients.length ? 'client' : 'pdf');
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id ?? '');
  const [pdfImport, setPdfImport] = useState<BrandPdfImport | null>(null);
  const [pdfProgress, setPdfProgress] = useState<string>('');
  const [pdfError, setPdfError] = useState<string>('');
  const [pdfBusy, setPdfBusy] = useState(false);

  // Figma target
  const [figmaUrl, setFigmaUrl] = useState('');
  const [format, setFormat] = useState<FigmaOutputFormat>('react');

  // Job state
  const [activeJob, setActiveJob] = useState<FigmaJob | null>(null);
  const [triggering, setTriggering] = useState(false);
  const [history, setHistory] = useState<FigmaJob[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Resolve current branding source
  const currentBranding: BrandingData | null = useMemo(() => {
    if (sourceMode === 'pdf') return pdfImport?.extracted ?? null;
    const c = clients.find(x => x.id === selectedClientId);
    return c?.brandingData ?? null;
  }, [sourceMode, pdfImport, selectedClientId, clients]);

  const currentClientName = sourceMode === 'pdf'
    ? (pdfImport?.filename?.replace(/\.pdf$/i, '') || 'PDF-Import')
    : clients.find(x => x.id === selectedClientId)?.clientInfo.name || '—';

  const currentClientId = sourceMode === 'pdf'
    ? (pdfImport?.id || 'pdf-import')
    : selectedClientId;

  // Load history
  useEffect(() => { listJobs().then(setHistory); }, [activeJob?.status]);

  // ── Handlers ────────────────────────────────────────────────────────
  const onPdfSelected = async (file: File) => {
    setPdfBusy(true); setPdfError(''); setPdfProgress('');
    try {
      const result = await extractBrandingFromPdf(file, {
        apiKey: GEMINI_KEY,
        onProgress: setPdfProgress,
      });
      setPdfImport(result);
    } catch (error: unknown) {
      setPdfError(getErrorMessage(error, 'PDF-Import fehlgeschlagen'));
    } finally {
      setPdfBusy(false);
    }
  };

  const canTrigger =
    !!currentBranding &&
    isValidFigmaUrl(figmaUrl) &&
    !triggering &&
    !(activeJob && (activeJob.status === 'queued' || activeJob.status === 'running'));

  const onTrigger = async () => {
    if (!currentBranding) return;
    setTriggering(true);
    try {
      const job = await triggerFigmaJob({
        clientId: currentClientId,
        clientName: currentClientName,
        figmaUrl,
        format,
        branding: currentBranding,
      });
      setActiveJob(job);
      const final = await pollJob(job.id, setActiveJob);
      setActiveJob(final);
    } catch (error: unknown) {
      setActiveJob(prev => prev ? { ...prev, status: 'failed', error: getErrorMessage(error, 'Figma-Job fehlgeschlagen') } : prev);
    } finally {
      setTriggering(false);
    }
  };

  const handoffToBuilder = () => {
    if (currentBranding && sourceMode === 'pdf' && pdfImport) {
      upsertImportedClient({
        id: pdfImport.id,
        createdAt: pdfImport.createdAt,
        status: 'done',
        clientInfo: { name: currentClientName, industry: 'PDF-Import', audience: '', description: '', tone: 50, luxury: 50, colorMood: '', logoStyle: '', references: '' },
        brandingData: pdfImport.extracted,
      });
    }

    saveBrandingEngineHandoff({
      clientId: pdfImport?.id || currentClientId,
      clientName: currentClientName,
      reactSnippet: activeJob?.result?.reactSnippet,
      htmlSnippet: activeJob?.result?.htmlSnippet,
      previewUrl: activeJob?.result?.previewUrl,
      format,
      timestamp: Date.now(),
    });

    onNavigate('website-builder');
  };

  // ── Render ──────────────────────────────────────────────────────────
  return (
    <div className="fade-in" style={{ padding: '0 1rem', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header" style={{
        marginBottom: '1.5rem',
        borderBottom: '1px solid var(--border-1)',
        paddingBottom: '1.5rem',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap',
      }}>
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem', color: 'var(--text-3)' }}>
            Figma Automation · Code Export
          </p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.6rem' }}>
            <Sparkles size={22} color="var(--accent-text)" />
            Branding Engine
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <StatusBadge />
          <button className="btn-ghost" onClick={() => setShowHistory(v => !v)} style={{ fontSize: '0.8rem' }}>
            <History size={14} /> Verlauf ({history.length})
          </button>
        </div>
      </div>

      {/* Source Mode Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <ModeTab active={sourceMode === 'client'} onClick={() => setSourceMode('client')} icon={<Palette size={14} />} label="Bestehender Kunde" count={clients.length} />
        <ModeTab active={sourceMode === 'pdf'} onClick={() => setSourceMode('pdf')} icon={<FileUp size={14} />} label="PDF-Guideline importieren" />
      </div>

      {/* ── Step 1: Source ─────────────────────────────── */}
      <Card title="1. Brand-Quelle" step={1}>
        {sourceMode === 'client' ? (
          clients.length === 0 ? (
            <EmptyState text="Noch keine Kunden mit Branding. Lege zuerst einen im Branding-Wizard an — oder importiere eine PDF-Guideline." />
          ) : (
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <select className="form-select" value={selectedClientId}
                onChange={e => setSelectedClientId(e.target.value)}
                style={{ minWidth: 280 }}>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.clientInfo.name}</option>
                ))}
              </select>
              {currentBranding && <ColorDots branding={currentBranding} />}
            </div>
          )
        ) : (
          <PdfDropzone
            busy={pdfBusy}
            progress={pdfProgress}
            error={pdfError}
            imported={pdfImport}
            onFile={onPdfSelected}
            onReset={() => { setPdfImport(null); setPdfError(''); }}
          />
        )}
      </Card>

      {/* ── Step 2: Figma target ─────────────────────────── */}
      <Card title="2. Figma-Template" step={2} disabled={!currentBranding}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '0.75rem' }}>
          <div style={{ position: 'relative' }}>
            <Link2 size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input
              className="form-input"
              style={{ paddingLeft: 38 }}
              placeholder="https://www.figma.com/design/ABCxyz/Template"
              value={figmaUrl}
              onChange={e => setFigmaUrl(e.target.value)}
              disabled={!currentBranding}
            />
            {figmaUrl && !isValidFigmaUrl(figmaUrl) && (
              <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: 6 }}>Keine gültige Figma-URL</p>
            )}
          </div>
          <select className="form-select" value={format} onChange={e => setFormat(e.target.value as FigmaOutputFormat)} disabled={!currentBranding}>
            <option value="react">React (TSX)</option>
            <option value="html">HTML</option>
            <option value="svg">SVG</option>
            <option value="png">PNG</option>
          </select>
        </div>
      </Card>

      {/* ── Step 3: Trigger ──────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '1rem 0' }}>
        <button
          className="btn-primary"
          onClick={onTrigger}
          disabled={!canTrigger}
          style={{ fontSize: '0.9rem', padding: '0.8rem 1.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          {triggering || (activeJob?.status === 'queued' || activeJob?.status === 'running')
            ? <><Loader2 size={14} className="spin" /> Verarbeite…</>
            : <><Wand2 size={14} /> Branding anwenden</>
          }
        </button>
      </div>

      {/* ── Live Job Status ────────────────────────────── */}
      <AnimatePresence>
        {activeJob && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}>
            <JobStatusCard job={activeJob} onOpenBuilder={handoffToBuilder} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── History Drawer ───────────────────────────────── */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', marginTop: '1.5rem' }}>
            <HistoryList jobs={history} onSelect={setActiveJob} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════
// Subcomponents
// ══════════════════════════════════════════════════════════════════════

const StatusBadge: React.FC = () => {
  const configured = isWebhookConfigured();
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '0.35rem 0.7rem', borderRadius: 999,
      background: configured ? 'rgba(34,197,94,0.1)' : 'rgba(138,79,255,0.1)',
      color: configured ? '#86efac' : 'var(--accent-text)',
      border: `1px solid ${configured ? 'rgba(34,197,94,0.3)' : 'var(--accent-dim)'}`,
      fontSize: '0.7rem', fontWeight: 600,
    }}>
      {configured ? <Cloud size={12} /> : <HardDrive size={12} />}
      {configured ? 'Make.com verbunden' : 'Lokal-Modus'}
    </span>
  );
};

const ModeTab: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; count?: number }> =
  ({ active, onClick, icon, label, count }) => (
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
    {typeof count === 'number' && (
      <span style={{ opacity: .6, fontSize: '0.7rem' }}>· {count}</span>
    )}
  </button>
);

const Card: React.FC<{ title: string; step: number; disabled?: boolean; children: React.ReactNode }> =
  ({ title, step, disabled, children }) => (
  <div style={{
    background: 'var(--bg-card)',
    border: '1px solid var(--border-1)',
    borderRadius: 14,
    padding: '1.25rem',
    marginBottom: '1rem',
    opacity: disabled ? 0.55 : 1,
    pointerEvents: disabled ? 'none' : 'auto',
    transition: 'opacity .2s',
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

const EmptyState: React.FC<{ text: string }> = ({ text }) => (
  <div style={{
    padding: '1.5rem', borderRadius: 10, background: 'var(--bg-raised)',
    color: 'var(--text-3)', fontSize: '0.85rem', textAlign: 'center',
  }}>{text}</div>
);

const ColorDots: React.FC<{ branding: BrandingData }> = ({ branding }) => (
  <div style={{ display: 'flex', gap: 6 }}>
    {branding.colors.slice(0, 5).map((c, i) => (
      <div key={i} title={`${c.name} · ${c.hex}`} style={{
        width: 22, height: 22, borderRadius: 6, background: c.hex,
        border: '1px solid var(--border-1)',
      }} />
    ))}
  </div>
);

// ── PDF Dropzone ────────────────────────────────────────────────────────
const PdfDropzone: React.FC<{
  busy: boolean; progress: string; error: string;
  imported: BrandPdfImport | null;
  onFile: (f: File) => void; onReset: () => void;
}> = ({ busy, progress, error, imported, onFile, onReset }) => {
  const [dragOver, setDragOver] = useState(false);

  if (imported) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1rem', borderRadius: 10, background: 'var(--bg-raised)',
        border: '1px solid rgba(34,197,94,0.3)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CheckCircle2 size={18} color="#86efac" />
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-1)' }}>{imported.filename}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>
              Konfidenz: {Math.round(imported.confidence * 100)}% · {imported.extracted.colors.length} Farben
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ColorDots branding={imported.extracted} />
          <button className="btn-ghost" onClick={onReset} style={{ fontSize: '0.75rem' }}>Anderes PDF</button>
        </div>
      </div>
    );
  }

  return (
    <label
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => {
        e.preventDefault(); setDragOver(false);
        const f = e.dataTransfer.files?.[0]; if (f) onFile(f);
      }}
      style={{
        display: 'block', cursor: busy ? 'wait' : 'pointer',
        border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border-1)'}`,
        background: dragOver ? 'var(--accent-dim)' : 'var(--bg-raised)',
        borderRadius: 12, padding: '2rem', textAlign: 'center',
        transition: 'all .15s',
      }}>
      <input type="file" accept="application/pdf,.pdf" style={{ display: 'none' }}
        disabled={busy}
        onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      {busy ? (
        <>
          <Loader2 size={28} className="spin" style={{ color: 'var(--accent-text)', marginBottom: 8 }} />
          <div style={{ fontSize: '0.85rem', color: 'var(--text-1)' }}>{progress || 'Verarbeite…'}</div>
        </>
      ) : (
        <>
          <FileUp size={28} style={{ color: 'var(--text-3)', marginBottom: 8 }} />
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>
            Brand-Guideline-PDF hier ablegen
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
            Gemini Vision extrahiert Farben, Typografie und Tonalität
          </div>
        </>
      )}
      {error && (
        <div style={{
          marginTop: 12, padding: '0.6rem', borderRadius: 8,
          background: 'rgba(220,38,38,0.1)', color: '#fca5a5',
          fontSize: '0.75rem', border: '1px solid rgba(220,38,38,0.3)',
        }}>⚠ {error}</div>
      )}
    </label>
  );
};

// ── Job Status ─────────────────────────────────────────────────────────
const JobStatusCard: React.FC<{ job: FigmaJob; onOpenBuilder: () => void }> = ({ job, onOpenBuilder }) => {
  const isDone = job.status === 'done';
  const isFailed = job.status === 'failed';
  const isRunning = job.status === 'queued' || job.status === 'running';

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: `1px solid ${isFailed ? 'rgba(220,38,38,0.3)' : isDone ? 'rgba(34,197,94,0.3)' : 'var(--accent-dim)'}`,
      borderRadius: 14, padding: '1.25rem', marginTop: '1rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        {isRunning && <Loader2 size={18} className="spin" color="var(--accent-text)" />}
        {isDone && <CheckCircle2 size={18} color="#86efac" />}
        {isFailed && <XCircle size={18} color="#fca5a5" />}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)' }}>
            {isRunning && 'Wende Branding auf Figma-Template an…'}
            {isDone && 'Export bereit'}
            {isFailed && 'Fehler beim Verarbeiten'}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>
            Job {job.id} · {job.clientName} · {job.format.toUpperCase()}
          </div>
        </div>
      </div>

      {isFailed && job.error && (
        <div style={{
          padding: '0.75rem', borderRadius: 8, background: 'rgba(220,38,38,0.08)',
          color: '#fca5a5', fontSize: '0.8rem', marginBottom: '0.75rem',
        }}>{job.error}</div>
      )}

      {isDone && job.result && (
        <>
          {job.result.previewUrl && (
            <img src={job.result.previewUrl} alt="Figma Export"
              style={{ width: '100%', maxHeight: 380, objectFit: 'contain', borderRadius: 10, background: '#000', marginBottom: '0.75rem' }} />
          )}
          {job.result.reactSnippet && (
            <CodeBlock label="React Component" code={job.result.reactSnippet} />
          )}
          {job.result.htmlSnippet && !job.result.reactSnippet && (
            <CodeBlock label="HTML" code={job.result.htmlSnippet} />
          )}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={onOpenBuilder} style={{ fontSize: '0.8rem' }}>
              <Rocket size={14} /> Im Website Builder öffnen
            </button>
            {job.result.previewUrl && (
              <a className="btn-secondary" href={job.result.previewUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem' }}>
                <ExternalLink size={14} /> Preview öffnen
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const CodeBlock: React.FC<{ label: string; code: string }> = ({ label, code }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ marginTop: '0.5rem' }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '0.5rem 0.75rem', background: 'var(--bg-overlay)',
        borderRadius: '10px 10px 0 0', fontSize: '0.7rem', color: 'var(--text-3)',
      }}>
        <span style={{ fontWeight: 600, letterSpacing: '0.04em' }}>{label}</span>
        <button onClick={async () => {
          await navigator.clipboard.writeText(code);
          setCopied(true); setTimeout(() => setCopied(false), 1500);
        }} className="btn-ghost" style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}>
          <Copy size={12} /> {copied ? 'Kopiert' : 'Kopieren'}
        </button>
      </div>
      <pre style={{
        margin: 0, padding: '0.85rem', background: '#0a0910',
        borderRadius: '0 0 10px 10px', fontSize: '0.72rem',
        color: '#d4d4d8', overflow: 'auto', maxHeight: 320,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        border: '1px solid var(--border-1)', borderTop: 'none',
      }}>{code}</pre>
    </div>
  );
};

const HistoryList: React.FC<{ jobs: FigmaJob[]; onSelect: (j: FigmaJob) => void }> = ({ jobs, onSelect }) => (
  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-1)', borderRadius: 14, padding: '1rem' }}>
    <h3 style={{ fontSize: '0.85rem', fontWeight: 600, margin: '0 0 0.75rem', color: 'var(--text-2)' }}>Letzte Jobs</h3>
    {jobs.length === 0 ? (
      <EmptyState text="Noch keine Jobs." />
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {jobs.slice(0, 20).map(j => (
          <button key={j.id} onClick={() => onSelect(j)} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.6rem 0.8rem', background: 'var(--bg-raised)',
            border: '1px solid var(--border-1)', borderRadius: 8,
            color: 'var(--text-1)', textAlign: 'left', cursor: 'pointer', fontSize: '0.8rem',
          }}>
            <span>
              {j.status === 'done' && <CheckCircle2 size={12} color="#86efac" style={{ marginRight: 8 }} />}
              {j.status === 'failed' && <XCircle size={12} color="#fca5a5" style={{ marginRight: 8 }} />}
              {(j.status === 'queued' || j.status === 'running') && <Loader2 size={12} className="spin" color="var(--accent-text)" style={{ marginRight: 8 }} />}
              {j.clientName}
              <span style={{ color: 'var(--text-3)', marginLeft: 8, fontSize: '0.7rem' }}>{j.format.toUpperCase()}</span>
            </span>
            <span style={{ color: 'var(--text-3)', fontSize: '0.7rem' }}>
              {new Date(j.createdAt).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
            </span>
          </button>
        ))}
      </div>
    )}
  </div>
);
