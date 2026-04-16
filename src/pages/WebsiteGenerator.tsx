import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, CheckCircle2, Code2, Copy, Download, Eye, ExternalLink, FileImage, FileText, Globe, Layers3, Loader2, Monitor, Palette, RefreshCw, Smartphone, Sparkles, Tablet, Target, Type, Workflow } from 'lucide-react';
import { GeneratedWebsite, GeneratorStep, generateFromDomain, generateFromPdfFile, generateFromPdfText, downloadAsZip } from '../services/websiteGenerator';
import { getSettings } from '../services/storage';

type SourceType = 'domain' | 'pdf';
type ResultTab = 'preview' | 'system' | 'assets' | 'code';
type Viewport = 'desktop' | 'tablet' | 'mobile';

const VIEWPORT_WIDTH: Record<Viewport, string> = { desktop: '100%', tablet: '820px', mobile: '420px' };
const STEP_ORDER: Array<{ key: Exclude<GeneratorStep, 'idle' | 'done' | 'error'>; label: string }> = [
  { key: 'researching', label: 'Research' },
  { key: 'extracting', label: 'Extraction' },
  { key: 'planning', label: 'Page Plan' },
  { key: 'copywriting', label: 'Copy' },
  { key: 'assembling', label: 'Assembly' },
];

function getKeys() {
  const settings = getSettings();
  return { gemini: import.meta.env.VITE_GEMINI_API_KEY || '', tavily: settings.tavilyApiKey || import.meta.env.VITE_TAVILY_API_KEY || '' };
}

export function WebsiteGenerator() {
  const [sourceType, setSourceType] = useState<SourceType>('domain');
  const [domain, setDomain] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfText, setPdfText] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [step, setStep] = useState<GeneratorStep>('idle');
  const [stepLabel, setStepLabel] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<GeneratedWebsite | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('preview');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRunning = !['idle', 'done', 'error'].includes(step);

  const palette = useMemo(() => result ? [
    ['Primary', result.brand.colors.primary],
    ['Secondary', result.brand.colors.secondary],
    ['Accent', result.brand.colors.accent],
    ['Background', result.brand.colors.background],
    ['Surface', result.brand.colors.surface],
    ['Text', result.brand.colors.text],
  ] : [], [result]);

  const allCode = useMemo(() => result ? Object.entries(result.reactFiles).map(([file, content]) => `// ${file}\n${content}`).join('\n\n') : '', [result]);

  const onFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPdfFile(file);
    setPdfFileName(file.name);
    setPdfText('');
    if (file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => setPdfText((loadEvent.target?.result as string) || '');
      reader.readAsText(file);
    }
  }, []);

  const onGenerate = useCallback(async () => {
    const { gemini, tavily } = getKeys();
    if (!gemini) return setError('Kein Gemini API Key gefunden. Bitte die lokale Konfiguration pruefen.');
    setError(''); setResult(null); setCopied(false);
    try {
      const onStep = (next: GeneratorStep, label: string) => { setStep(next); setStepLabel(label); };
      const generated = sourceType === 'domain'
        ? await (() => {
            if (!domain.trim()) throw new Error('Bitte eine Domain eingeben.');
            if (!tavily) throw new Error('Kein Tavily API Key gefunden. Bitte in den Einstellungen hinterlegen.');
            return generateFromDomain(domain.trim(), tavily, gemini, onStep);
          })()
        : await (() => {
            if (!pdfFile) throw new Error('Bitte eine Brand Guide PDF oder TXT hochladen.');
            const isPdf = pdfFile.type === 'application/pdf' || pdfFile.name.toLowerCase().endsWith('.pdf');
            return isPdf ? generateFromPdfFile(pdfFile, gemini, onStep) : generateFromPdfText(pdfText, gemini, onStep);
          })();
      setResult(generated); setStep('done'); setStepLabel('Brand system and preview are ready.'); setActiveTab('preview');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error'); setStep('error');
    }
  }, [domain, pdfFile, pdfText, sourceType]);

  const onCopyCode = useCallback(async () => {
    if (!allCode) return;
    await navigator.clipboard.writeText(allCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }, [allCode]);

  return (
    <div className="fade-in">
      <div className="page-header" style={{ borderBottom: '1px solid var(--border-1)', paddingBottom: '1.25rem', marginBottom: '1rem' }}>
        <div>
          <p className="label-sm" style={{ marginBottom: '0.35rem' }}>Domain Research · Brand System · Website Output</p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}><Sparkles size={22} color="var(--accent-text)" />Website Generator</h1>
          <p style={{ marginTop: '0.7rem', maxWidth: 760, color: 'var(--text-2)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            Gleicher MasterOS-Look wie die anderen Tools, aber mit besserer Extraktion, Preview und Export.
          </p>
        </div>
      </div>

      <div className="page-content">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="glass-panel" style={{ padding: '1.15rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <Chip active={sourceType === 'domain'} icon={<Globe size={14} />} label="Domain" onClick={() => setSourceType('domain')} />
                <Chip active={sourceType === 'pdf'} icon={<FileText size={14} />} label="Brand Guide" onClick={() => setSourceType('pdf')} />
              </div>

              <AnimatePresence mode="wait">
                {sourceType === 'domain' ? (
                  <motion.div key="domain" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                    <div className="form-group">
                      <label className="form-label">Website URL</label>
                      <input className="form-input" type="url" value={domain} onChange={(event) => setDomain(event.target.value)} placeholder="https://example.com" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="pdf" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                    <button type="button" onClick={() => fileInputRef.current?.click()} style={{ width: '100%', borderRadius: 18, border: '1px dashed var(--border-2)', background: 'var(--bg-raised)', color: 'var(--text-1)', padding: '1rem', textAlign: 'left', cursor: 'pointer' }}>
                      <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-1)', color: 'var(--accent-text)', flexShrink: 0 }}><FileImage size={17} /></div>
                        <div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>{pdfFileName || 'PDF oder TXT Guideline hochladen'}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-3)', lineHeight: 1.5, marginTop: 4 }}>PDF ist besser, damit Farben, Typografie und visuelle Regeln sauber gelesen werden.</div>
                        </div>
                      </div>
                    </button>
                    <input ref={fileInputRef} type="file" accept=".pdf,.txt" className="hidden" onChange={onFileChange} />
                  </motion.div>
                )}
              </AnimatePresence>

              {error && <div style={{ marginTop: '1rem', padding: '0.85rem 0.95rem', borderRadius: 16, background: 'rgba(255,138,138,0.1)', border: '1px solid rgba(255,138,138,0.18)', color: 'var(--red)', fontSize: '0.82rem', display: 'flex', gap: '0.55rem' }}><AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} /><span>{error}</span></div>}

              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <button className="btn-primary" onClick={onGenerate} disabled={isRunning}>{isRunning ? <><Loader2 size={14} className="spin" /> Generiere...</> : <><Sparkles size={14} /> Premium Website erzeugen</>}</button>
                {result && <button className="btn-secondary" onClick={() => { setResult(null); setError(''); setStep('idle'); setStepLabel(''); setCopied(false); }}><RefreshCw size={14} /> Reset</button>}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.1rem' }}>
              <div className="result-section-title">Pipeline</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {STEP_ORDER.map((entry, index) => {
                  const active = step === entry.key;
                  const currentIndex = STEP_ORDER.findIndex((item) => item.key === step);
                  const done = step === 'done' || currentIndex > index;
                  return <div key={entry.key} style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 999, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${done ? 'rgba(105,213,160,0.24)' : active ? 'var(--border-accent)' : 'var(--border-1)'}`, background: done ? 'rgba(105,213,160,0.12)' : active ? 'var(--accent-dim)' : 'transparent', color: done ? 'var(--green)' : active ? 'var(--accent-text)' : 'var(--text-3)', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }}>{done ? <Check size={12} /> : index + 1}</div>
                    <span style={{ color: active || done ? 'var(--text-1)' : 'var(--text-3)', fontSize: '0.84rem', fontWeight: 600 }}>{entry.label}</span>
                  </div>;
                })}
              </div>
              <p style={{ marginTop: '0.9rem', color: 'var(--text-3)', fontSize: '0.76rem', lineHeight: 1.5 }}>{stepLabel || 'Bereit fuer den naechsten Lauf.'}</p>
            </div>

            {result && <div className="glass-panel" style={{ padding: '1.1rem' }}>
              <div className="label-sm" style={{ marginBottom: '0.7rem' }}>Detected Brand</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>{result.brand.companyName}</div>
              <div style={{ color: 'var(--text-3)', fontSize: '0.78rem', marginTop: '0.2rem' }}>{result.brand.industry} · {result.brand.niche}</div>
            </div>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0 }}>
            {!result ? (
              <div className="glass-panel" style={{ padding: '1.35rem', minHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ maxWidth: 620, textAlign: 'center' }}>
                  <div style={{ width: 62, height: 62, margin: '0 auto 1.2rem', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(145deg, rgba(255,255,255,0.14), var(--accent))', boxShadow: 'var(--shadow-accent)' }}><Workflow size={24} color="#fff" /></div>
                  <h2 className="heading-lg" style={{ marginBottom: '0.7rem' }}>MasterOS-konformer Generator</h2>
                  <p style={{ color: 'var(--text-2)', fontSize: '0.95rem', lineHeight: 1.7 }}>Besserer Kontrast, normales Scrollen und dieselben Panels, Tokens und Interaktionsmuster wie bei den anderen Tools.</p>
                </div>
              </div>
            ) : <>
              <div className="glass-panel" style={{ padding: '1rem 1.1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                  <div><div className="label-sm" style={{ marginBottom: '0.35rem' }}>Output</div><div className="heading-md" style={{ fontSize: '1.15rem' }}>{result.brand.tagline}</div><p style={{ marginTop: '0.55rem', color: 'var(--text-2)', fontSize: '0.88rem', lineHeight: 1.6, maxWidth: 760 }}>{result.brand.description}</p></div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}><button className="btn-secondary" onClick={() => downloadAsZip(result.reactFiles, result.brand.companyName)}><Download size={14} /> Export ZIP</button><button className="btn-secondary" onClick={onCopyCode}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Kopiert' : 'Code kopieren'}</button></div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  <Chip active={activeTab === 'preview'} icon={<Eye size={14} />} label="Preview" onClick={() => setActiveTab('preview')} />
                  <Chip active={activeTab === 'system'} icon={<Layers3 size={14} />} label="Brand System" onClick={() => setActiveTab('system')} />
                  <Chip active={activeTab === 'assets'} icon={<Palette size={14} />} label="Assets" onClick={() => setActiveTab('assets')} />
                  <Chip active={activeTab === 'code'} icon={<Code2 size={14} />} label="Code" onClick={() => setActiveTab('code')} />
                </div>
              </div>

              {activeTab === 'preview' && <div className="glass-panel" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.9rem', flexWrap: 'wrap' }}>
                  <div><div className="heading-md" style={{ marginBottom: 4 }}>Live Preview</div><div style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>{result.brand.strategy.visualDirection}</div></div>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <Chip active={viewport === 'desktop'} icon={<Monitor size={14} />} label="Desktop" onClick={() => setViewport('desktop')} />
                    <Chip active={viewport === 'tablet'} icon={<Tablet size={14} />} label="Tablet" onClick={() => setViewport('tablet')} />
                    <Chip active={viewport === 'mobile'} icon={<Smartphone size={14} />} label="Mobile" onClick={() => setViewport('mobile')} />
                  </div>
                </div>
                <div style={{ width: '100%', maxWidth: VIEWPORT_WIDTH[viewport], margin: '0 auto', borderRadius: 24, border: '1px solid var(--border-1)', overflow: 'hidden', background: 'rgba(0,0,0,0.2)' }}>
                  <div style={{ display: 'flex', gap: 6, padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-1)', background: 'rgba(255,255,255,0.03)' }}><span style={{ width: 10, height: 10, borderRadius: 999, background: '#ff8a8a' }} /><span style={{ width: 10, height: 10, borderRadius: 999, background: '#f4cc74' }} /><span style={{ width: 10, height: 10, borderRadius: 999, background: '#69d5a0' }} /></div>
                  <iframe srcDoc={result.htmlPreview} title="Generated website preview" sandbox="allow-scripts" style={{ width: '100%', height: '74vh', border: 'none', background: '#fff', display: 'block' }} />
                </div>
              </div>}

              {activeTab === 'system' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', alignItems: 'start' }}>
                <div className="glass-panel" style={{ padding: '1rem 1.1rem' }}>
                  <div className="result-section-title">Conversion Strategy</div>
                  <Info label="Primary bottleneck" value={result.brand.strategy.primaryBottleneck} />
                  <Info label="Trust layer" value={result.brand.strategy.trustLayer} />
                  <Info label="Education layer" value={result.brand.strategy.educationLayer} />
                  <Info label="Conversion moment" value={result.brand.strategy.conversionMoment} />
                  <div className="result-section-title" style={{ marginTop: '1rem' }}>Page Blueprint</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>{result.sections.map((section, index) => <div key={`${section.type}-${index}`} style={{ padding: '0.9rem 1rem', borderRadius: 16, border: '1px solid var(--border-1)', background: 'var(--bg-raised)' }}><div style={{ fontSize: '0.66rem', color: 'var(--text-4)', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Step {String(index + 1).padStart(2, '0')}</div><div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-1)', marginTop: 6 }}>{section.type.replace(/-/g, ' ')}</div><div style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: 4 }}>{section.headline || 'Supporting section'}</div></div>)}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="glass-panel" style={{ padding: '1rem' }}><div className="result-section-title">Color System</div>{palette.map(([label, value]) => <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem', borderRadius: 14, background: 'var(--bg-raised)', border: '1px solid var(--border-1)', marginBottom: '0.55rem' }}><div style={{ width: 34, height: 34, borderRadius: 12, background: value, border: '1px solid rgba(255,255,255,0.1)' }} /><div><div style={{ fontSize: '0.82rem', color: 'var(--text-1)', fontWeight: 600 }}>{label}</div><div style={{ fontSize: '0.76rem', color: 'var(--text-3)', fontFamily: 'ui-monospace, monospace' }}>{value}</div></div></div>)}</div>
                  <div className="glass-panel" style={{ padding: '1rem' }}><div className="result-section-title">Typography & Voice</div><Info label="Heading font" value={result.brand.typography.headingFont} /><Info label="Body font" value={result.brand.typography.bodyFont} /><Info label="Tone" value={result.brand.tone} /><Info label="Unique value" value={result.brand.uniqueValue} /></div>
                </div>
              </div>}

              {activeTab === 'assets' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', alignItems: 'start' }}>
                <div className="glass-panel" style={{ padding: '1rem 1.1rem' }}>
                  <div className="result-section-title">Visual Assets</div>
                  <div style={{ marginBottom: '0.9rem', padding: '0.9rem 1rem', borderRadius: 16, background: 'var(--bg-raised)', border: '1px solid var(--border-1)', color: 'var(--text-2)', fontSize: '0.82rem', lineHeight: 1.6 }}>{result.brand.strategy.imageDirection}</div>
                  {result.brand.extractedImages.length > 0 ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>{result.brand.extractedImages.map((image, index) => <a key={image} href={image} target="_blank" rel="noreferrer" style={{ display: 'block', borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border-1)', background: 'var(--bg-raised)', textDecoration: 'none' }}><div style={{ aspectRatio: '4 / 3', overflow: 'hidden', background: 'rgba(255,255,255,0.04)' }}><img src={image} alt={`${result.brand.companyName} asset ${index + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></div><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.85rem', color: 'var(--text-2)', fontSize: '0.76rem' }}><span>Asset {String(index + 1).padStart(2, '0')}</span><ExternalLink size={13} /></div></a>)}</div> : <div style={{ padding: '1rem', borderRadius: 16, border: '1px dashed var(--border-2)', color: 'var(--text-3)', fontSize: '0.82rem', background: 'rgba(255,255,255,0.02)' }}>In diesem Lauf wurden keine externen Bild-Assets gefunden.</div>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="glass-panel" style={{ padding: '1rem' }}><div className="result-section-title">Research Summary</div><Info label="Summary" value={result.research?.summary || 'Fuer PDF-Laeufe ist keine externe Research-Zusammenfassung vorhanden.'} /><Info label="Audience" value={result.brand.targetAudience} /></div>
                  <div className="glass-panel" style={{ padding: '1rem' }}><div className="result-section-title">Evidence</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>{result.brand.evidence.length > 0 ? result.brand.evidence.map((item) => <span key={item} className="badge badge-muted" style={{ textTransform: 'none', letterSpacing: 'normal' }}>{item}</span>) : <span style={{ color: 'var(--text-3)', fontSize: '0.82rem' }}>Keine expliziten Evidence-Punkte zurueckgegeben.</span>}</div></div>
                </div>
              </div>}

              {activeTab === 'code' && <div className="glass-panel" style={{ padding: '1rem 1.1rem' }}>
                <div className="result-section-title">React Export</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>{Object.entries(result.reactFiles).map(([filename, content]) => <div key={filename} style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid var(--border-1)' }}><div style={{ padding: '0.75rem 0.9rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-2)', fontSize: '0.78rem', fontWeight: 700, borderBottom: '1px solid var(--border-1)' }}>{filename}</div><pre style={{ margin: 0, padding: '1rem', background: '#0b0f16', color: '#d8e0f0', fontSize: '0.74rem', lineHeight: 1.7, overflowX: 'auto', maxHeight: 420 }}><code>{content}</code></pre></div>)}</div>
              </div>}
            </>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Chip({ active, icon, label, onClick }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void }) {
  return <button onClick={onClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.55rem 0.95rem', borderRadius: 999, background: active ? 'var(--accent-dim)' : 'transparent', border: `1px solid ${active ? 'var(--border-accent)' : 'var(--border-1)'}`, color: active ? 'var(--accent-text)' : 'var(--text-2)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}>{icon}{label}</button>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div style={{ padding: '0.85rem 0.95rem', borderRadius: 16, border: '1px solid var(--border-1)', background: 'var(--bg-raised)', marginBottom: '0.55rem' }}><div className="label-sm" style={{ marginBottom: '0.45rem', fontSize: '0.62rem' }}>{label}</div><div style={{ color: 'var(--text-2)', fontSize: '0.82rem', lineHeight: 1.6 }}>{value}</div></div>;
}
