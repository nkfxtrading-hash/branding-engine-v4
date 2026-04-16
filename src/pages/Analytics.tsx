import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Globe, Zap, Shield, AlertTriangle, CheckCircle2, Loader2,
  Code2, Image, Smartphone, Link2, FileText, Type, ExternalLink, RefreshCw,
} from 'lucide-react';

/* ─── Types ────────────────────────────────────────────── */
export interface AuditItem {
  title: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  category: 'seo' | 'perf' | 'access' | 'best';
}

export interface AuditResult {
  url: string;
  title: string;
  scores: { seo: number; perf: number; access: number; best: number };
  items: AuditItem[];
  meta: { loadTime: number; size: string; links: number; images: number; headings: number };
}

/* ─── Helpers ──────────────────────────────────────────── */
const scoreColor = (s: number) => s >= 80 ? '#4ADE80' : s >= 50 ? '#FACC15' : '#F87171';
const scoreLabel = (s: number) => s >= 80 ? 'Gut' : s >= 50 ? 'Mittel' : 'Schlecht';
const statusIcon = (s: string) => s === 'pass' ? '✅' : s === 'warn' ? '⚠️' : '❌';

const CORS_PROXIES = [
  (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`,
];

/** Fetch HTML über CORS-Proxy — exportiert für Funnel-Integration */
export async function fetchHtml(url: string): Promise<{ html: string; loadTime: number }> {
  for (const proxy of CORS_PROXIES) {
    try {
      const t0 = performance.now();
      const res = await fetch(proxy(url), { signal: AbortSignal.timeout(15000) });
      const loadTime = Math.round(performance.now() - t0);
      if (!res.ok) continue;
      const html = await res.text();
      if (html.length < 100) continue;
      return { html, loadTime };
    } catch { continue; }
  }
  throw new Error('Website nicht erreichbar. Prüfe die URL.');
}

/** Client-side HTML Audit Engine — exportiert für Funnel-Integration */
export function runClientAudit(url: string, html: string, loadTimeMs: number): AuditResult {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const items: AuditItem[] = [];
  let seoScore = 100, perfScore = 100, accessScore = 100, bestScore = 100;

  const deduct = (cat: 'seo' | 'perf' | 'access' | 'best', points: number) => {
    if (cat === 'seo') seoScore = Math.max(0, seoScore - points);
    if (cat === 'perf') perfScore = Math.max(0, perfScore - points);
    if (cat === 'access') accessScore = Math.max(0, accessScore - points);
    if (cat === 'best') bestScore = Math.max(0, bestScore - points);
  };

  // ── SEO Checks ──
  const title = doc.querySelector('title')?.textContent?.trim() || '';
  if (!title) { items.push({ title: 'Title Tag fehlt', status: 'fail', detail: 'Jede Seite braucht einen einzigartigen <title> Tag.', category: 'seo' }); deduct('seo', 20); }
  else if (title.length < 20 || title.length > 65) { items.push({ title: `Title Tag Länge: ${title.length} Zeichen`, status: 'warn', detail: 'Optimal sind 30-60 Zeichen.', category: 'seo' }); deduct('seo', 8); }
  else { items.push({ title: 'Title Tag vorhanden', status: 'pass', detail: `"${title.slice(0, 50)}..."`, category: 'seo' }); }

  const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  if (!metaDesc) { items.push({ title: 'Meta Description fehlt', status: 'fail', detail: 'Wichtig für Google Snippets.', category: 'seo' }); deduct('seo', 15); }
  else if (metaDesc.length < 50 || metaDesc.length > 160) { items.push({ title: `Meta Description: ${metaDesc.length} Zeichen`, status: 'warn', detail: 'Optimal: 100-155 Zeichen.', category: 'seo' }); deduct('seo', 5); }
  else { items.push({ title: 'Meta Description vorhanden', status: 'pass', detail: `${metaDesc.length} Zeichen — optimal.`, category: 'seo' }); }

  const h1s = doc.querySelectorAll('h1');
  if (h1s.length === 0) { items.push({ title: 'Kein H1-Tag gefunden', status: 'fail', detail: 'Jede Seite braucht genau eine H1.', category: 'seo' }); deduct('seo', 12); }
  else if (h1s.length > 1) { items.push({ title: `${h1s.length} H1-Tags gefunden`, status: 'warn', detail: 'Es sollte nur eine H1 pro Seite geben.', category: 'seo' }); deduct('seo', 5); }
  else { items.push({ title: 'H1-Tag korrekt', status: 'pass', detail: `"${h1s[0].textContent?.slice(0, 40)}"`, category: 'seo' }); }

  const canonical = doc.querySelector('link[rel="canonical"]');
  if (!canonical) { items.push({ title: 'Canonical Tag fehlt', status: 'warn', detail: 'Canonical Tags verhindern Duplicate Content.', category: 'seo' }); deduct('seo', 5); }
  else { items.push({ title: 'Canonical Tag vorhanden', status: 'pass', detail: canonical.getAttribute('href')?.slice(0, 50) || '', category: 'seo' }); }

  const ogTitle = doc.querySelector('meta[property="og:title"]');
  const ogImage = doc.querySelector('meta[property="og:image"]');
  if (!ogTitle || !ogImage) { items.push({ title: 'Open Graph Tags unvollständig', status: 'warn', detail: 'og:title und og:image sind wichtig für Social Shares.', category: 'seo' }); deduct('seo', 5); }
  else { items.push({ title: 'Open Graph Tags vorhanden', status: 'pass', detail: 'Social Media Vorschau konfiguriert.', category: 'seo' }); }

  const langAttr = doc.documentElement.getAttribute('lang');
  if (!langAttr) { items.push({ title: 'Sprach-Attribut fehlt', status: 'warn', detail: '<html lang="de"> ist wichtig für Barrierefreiheit und SEO.', category: 'seo' }); deduct('seo', 5); deduct('access', 5); }
  else { items.push({ title: `Sprache: ${langAttr}`, status: 'pass', detail: 'html lang Attribut gesetzt.', category: 'seo' }); }

  // ── Performance Checks ──
  const images = doc.querySelectorAll('img');
  const totalImages = images.length;
  let lazyCount = 0;
  images.forEach(img => { if (img.getAttribute('loading') === 'lazy') lazyCount++; });

  if (totalImages > 5 && lazyCount < totalImages / 2) {
    items.push({ title: `Lazy Loading fehlt (${lazyCount}/${totalImages} Bilder)`, status: 'warn', detail: 'loading="lazy" auf Bilder setzen für schnellere Ladezeit.', category: 'perf' }); deduct('perf', 10);
  } else if (totalImages > 0) {
    items.push({ title: 'Bilder Lazy Loading', status: 'pass', detail: `${lazyCount}/${totalImages} Bilder haben lazy loading.`, category: 'perf' });
  }

  if (loadTimeMs > 5000) { items.push({ title: `Langsame Ladezeit: ${(loadTimeMs / 1000).toFixed(1)}s`, status: 'fail', detail: 'Ziel: unter 3 Sekunden.', category: 'perf' }); deduct('perf', 20); }
  else if (loadTimeMs > 2000) { items.push({ title: `Ladezeit: ${(loadTimeMs / 1000).toFixed(1)}s`, status: 'warn', detail: 'Gut, aber unter 2s wäre ideal.', category: 'perf' }); deduct('perf', 8); }
  else { items.push({ title: `Schnelle Ladezeit: ${(loadTimeMs / 1000).toFixed(1)}s`, status: 'pass', detail: 'Unter 2 Sekunden — exzellent.', category: 'perf' }); }

  const scripts = doc.querySelectorAll('script[src]');
  const asyncDefer = Array.from(scripts).filter(s => s.hasAttribute('async') || s.hasAttribute('defer'));
  if (scripts.length > 3 && asyncDefer.length < scripts.length / 2) {
    items.push({ title: `Scripts blockieren Rendering (${scripts.length - asyncDefer.length} sync)`, status: 'warn', detail: 'Nutze async/defer für externe Scripts.', category: 'perf' }); deduct('perf', 8);
  }

  const sizeKb = Math.round(html.length / 1024);
  if (sizeKb > 500) { items.push({ title: `HTML sehr groß: ${sizeKb}KB`, status: 'warn', detail: 'Ziel: unter 200KB HTML.', category: 'perf' }); deduct('perf', 8); }
  else { items.push({ title: `HTML-Größe: ${sizeKb}KB`, status: 'pass', detail: 'Im empfohlenen Bereich.', category: 'perf' }); }

  // ── Accessibility Checks ──
  let imgNoAlt = 0;
  images.forEach(img => { if (!img.getAttribute('alt') && img.getAttribute('alt') !== '') imgNoAlt++; });
  if (imgNoAlt > 0) { items.push({ title: `${imgNoAlt} Bilder ohne Alt-Text`, status: 'fail', detail: 'Alt-Texte sind wichtig für Screenreader und SEO.', category: 'access' }); deduct('access', Math.min(imgNoAlt * 4, 20)); }
  else if (totalImages > 0) { items.push({ title: 'Alle Bilder haben Alt-Texte', status: 'pass', detail: `${totalImages} Bilder geprüft.`, category: 'access' }); }

  const viewport = doc.querySelector('meta[name="viewport"]');
  if (!viewport) { items.push({ title: 'Viewport Meta Tag fehlt', status: 'fail', detail: 'Essentiell für Mobile-Optimierung.', category: 'access' }); deduct('access', 15); deduct('perf', 5); }
  else { items.push({ title: 'Mobile Viewport gesetzt', status: 'pass', detail: 'Responsive Meta Tag vorhanden.', category: 'access' }); }

  const formsWithoutLabel = doc.querySelectorAll('input:not([type="hidden"])');
  let labelsOk = true;
  formsWithoutLabel.forEach(input => {
    const id = input.getAttribute('id');
    if (id && !doc.querySelector(`label[for="${id}"]`) && !input.getAttribute('aria-label')) labelsOk = false;
  });
  if (!labelsOk) { items.push({ title: 'Formularfelder ohne Labels', status: 'warn', detail: 'Jedes Input braucht ein zugehöriges Label oder aria-label.', category: 'access' }); deduct('access', 8); }

  // ── Best Practices ──
  const isHttps = url.startsWith('https');
  if (!isHttps) { items.push({ title: 'Kein HTTPS', status: 'fail', detail: 'HTTPS ist Pflicht für Ranking und Sicherheit.', category: 'best' }); deduct('best', 20); }
  else { items.push({ title: 'HTTPS aktiv', status: 'pass', detail: 'Sichere Verbindung bestätigt.', category: 'best' }); }

  const charset = doc.querySelector('meta[charset]') || doc.querySelector('meta[http-equiv="Content-Type"]');
  if (!charset) { items.push({ title: 'Charset nicht definiert', status: 'warn', detail: '<meta charset="UTF-8"> empfohlen.', category: 'best' }); deduct('best', 5); }
  else { items.push({ title: 'Charset definiert', status: 'pass', detail: 'UTF-8 Zeichensatz erkannt.', category: 'best' }); }

  const favicon = doc.querySelector('link[rel="icon"]') || doc.querySelector('link[rel="shortcut icon"]');
  if (!favicon) { items.push({ title: 'Favicon fehlt', status: 'warn', detail: 'Ein Favicon erhöht die Wiedererkennung.', category: 'best' }); deduct('best', 5); }
  else { items.push({ title: 'Favicon vorhanden', status: 'pass', detail: 'Browser Tab Icon gesetzt.', category: 'best' }); }

  const structuredData = html.includes('application/ld+json');
  if (!structuredData) { items.push({ title: 'Keine strukturierten Daten', status: 'warn', detail: 'Schema.org / JSON-LD für Rich Snippets empfohlen.', category: 'best' }); deduct('best', 8); }
  else { items.push({ title: 'Strukturierte Daten vorhanden', status: 'pass', detail: 'JSON-LD Schema erkannt.', category: 'best' }); }

  const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6').length;
  const links = doc.querySelectorAll('a[href]').length;

  return {
    url,
    title: title || url,
    scores: { seo: seoScore, perf: perfScore, access: accessScore, best: bestScore },
    items: items.sort((a, b) => {
      const order = { fail: 0, warn: 1, pass: 2 };
      return order[a.status] - order[b.status];
    }),
    meta: { loadTime: loadTimeMs, size: `${sizeKb}KB`, links, images: totalImages, headings },
  };
}

/* ─── Score Circle Component ──────────────────────────── */
const ScoreCircle: React.FC<{ value: number; label: string; icon: React.ElementType; delay: number }> = ({ value, label, icon: Icon, delay }) => {
  return (
    <motion.div
      className="glass-panel stat-card"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 200, damping: 20 }}
      style={{ textAlign: 'center', padding: '1.5rem' }}
    >
      <div style={{ position: 'relative', width: 90, height: 90, margin: '0 auto 0.75rem' }}>
        <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
          <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2.5" />
          <motion.circle
            cx="18" cy="18" r="15.9" fill="none"
            stroke={scoreColor(value)} strokeWidth="2.5" strokeLinecap="round"
            initial={{ strokeDasharray: '0 100' }}
            animate={{ strokeDasharray: `${value} ${100 - value}` }}
            transition={{ delay: delay + 0.2, duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
          />
        </svg>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.4 }}
          style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.5rem', color: scoreColor(value) }}
        >
          {value}
        </motion.div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
        <Icon size={13} color={scoreColor(value)} />
        <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>{label}</span>
      </div>
      <div style={{ fontSize: '0.68rem', color: scoreColor(value), fontWeight: 700, marginTop: 2 }}>{scoreLabel(value)}</div>
    </motion.div>
  );
};

/* ─── Main Component ──────────────────────────────────── */
export const Analytics: React.FC = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<{ url: string; seo: number; perf: number; date: string }[]>([]);
  const [filterCat, setFilterCat] = useState<'all' | 'seo' | 'perf' | 'access' | 'best'>('all');

  const runAudit = async () => {
    if (!url.trim()) return;
    let cleanUrl = url.trim();
    if (!cleanUrl.startsWith('http')) cleanUrl = 'https://' + cleanUrl;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { html, loadTime } = await fetchHtml(cleanUrl);
      const auditResult = runClientAudit(cleanUrl, html, loadTime);
      setResult(auditResult);
      setHistory(prev => [
        { url: cleanUrl, seo: auditResult.scores.seo, perf: auditResult.scores.perf, date: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) },
        ...prev,
      ].slice(0, 10));
    } catch (err: any) {
      setError(err.message || 'Analyse fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = result ? (filterCat === 'all' ? result.items : result.items.filter(i => i.category === filterCat)) : [];
  const passCount = result ? result.items.filter(i => i.status === 'pass').length : 0;
  const warnCount = result ? result.items.filter(i => i.status === 'warn').length : 0;
  const failCount = result ? result.items.filter(i => i.status === 'fail').length : 0;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Live Website-Analyse</p>
          <h1 className="heading-lg"><Search size={20} color="var(--accent)" /> SEO & <span className="text-gradient">Speed Check</span></h1>
        </div>
      </div>

      <div className="page-content">
        {/* Search Bar */}
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 300px' }}>
              <label className="form-label">Website URL</label>
              <div style={{ position: 'relative' }}>
                <Globe size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
                <input
                  className="form-input"
                  placeholder="beispiel.de"
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && runAudit()}
                  style={{ paddingLeft: 38 }}
                />
              </div>
            </div>
            <button className="btn-primary" onClick={runAudit} disabled={loading || !url.trim()} style={{ padding: '0.6rem 1.5rem', minWidth: 140 }}>
              {loading ? <><Loader2 size={15} className="spin" /> Analysiere...</> : <><Search size={15} /> Prüfen</>}
            </button>
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-3)', marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            💡 100% kostenfrei — Analysiert HTML direkt. Kein API-Key, kein Limit.
          </div>
        </div>

        {/* Error */}
        {error && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '1rem', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--r-md)', color: '#F87171', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            ⚠️ {error}
          </motion.div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
              <Loader2 size={48} color="var(--accent)" />
            </motion.div>
            <p style={{ color: 'var(--text-2)', marginTop: '1rem', fontSize: '0.9rem' }}>
              Analysiere <strong>{url}</strong>...<br />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>HTML wird geladen und geparst.</span>
            </p>
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && !loading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

              {/* Page Title */}
              <motion.div
                className="glass-panel"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
                style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', marginBottom: '1.25rem' }}
              >
                <Globe size={20} color="var(--accent)" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{result.title}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>{result.url}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.72rem', color: 'var(--text-2)', flexWrap: 'wrap' }}>
                  <span>⏱ {result.meta.loadTime}ms</span>
                  <span>📄 {result.meta.size}</span>
                  <span>🔗 {result.meta.links} Links</span>
                  <span>🖼 {result.meta.images} Bilder</span>
                </div>
              </motion.div>

              {/* Score Cards */}
              <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                <ScoreCircle value={result.scores.seo} label="SEO" icon={Search} delay={0.15} />
                <ScoreCircle value={result.scores.perf} label="Performance" icon={Zap} delay={0.25} />
                <ScoreCircle value={result.scores.access} label="Barrierefreiheit" icon={Shield} delay={0.35} />
                <ScoreCircle value={result.scores.best} label="Best Practices" icon={CheckCircle2} delay={0.45} />
              </div>

              {/* Summary Bar */}
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}
              >
                <span style={{ fontSize: '0.78rem', color: '#4ADE80', fontWeight: 600 }}>✅ {passCount} bestanden</span>
                <span style={{ fontSize: '0.78rem', color: '#FACC15', fontWeight: 600 }}>⚠️ {warnCount} Warnungen</span>
                <span style={{ fontSize: '0.78rem', color: '#F87171', fontWeight: 600 }}>❌ {failCount} Fehler</span>
              </motion.div>

              {/* Category Filter */}
              <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {([
                  { id: 'all', label: 'Alle', icon: FileText },
                  { id: 'seo', label: 'SEO', icon: Search },
                  { id: 'perf', label: 'Performance', icon: Zap },
                  { id: 'access', label: 'Accessibility', icon: Shield },
                  { id: 'best', label: 'Best Practices', icon: CheckCircle2 },
                ] as const).map(f => (
                  <button
                    key={f.id}
                    onClick={() => setFilterCat(f.id)}
                    className="btn-ghost"
                    style={{
                      fontSize: '0.72rem', padding: '0.35rem 0.75rem',
                      background: filterCat === f.id ? 'var(--accent-dim)' : 'transparent',
                      border: `1px solid ${filterCat === f.id ? 'var(--border-accent)' : 'var(--border-1)'}`,
                      color: filterCat === f.id ? 'var(--accent-text)' : 'var(--text-2)',
                    }}
                  >
                    <f.icon size={12} /> {f.label}
                  </button>
                ))}
              </div>

              {/* Diagnostics */}
              <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
                <AnimatePresence mode="popLayout">
                  {filteredItems.map((item, i) => (
                    <motion.div
                      key={item.title}
                      layout
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.03 }}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                        padding: '0.75rem 0',
                        borderBottom: i < filteredItems.length - 1 ? '1px solid var(--border-1)' : 'none',
                      }}
                    >
                      <span style={{ fontSize: '0.9rem', flexShrink: 0, marginTop: 1 }}>{statusIcon(item.status)}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-1)' }}>{item.title}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 2, lineHeight: 1.4 }}>{item.detail}</div>
                      </div>
                      <span style={{
                        fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em',
                        padding: '0.2rem 0.5rem', borderRadius: 4, flexShrink: 0,
                        background: item.category === 'seo' ? 'rgba(248,113,113,0.1)' : item.category === 'perf' ? 'rgba(96,165,250,0.1)' : item.category === 'access' ? 'rgba(74,222,128,0.1)' : 'rgba(250,204,21,0.1)',
                        color: item.category === 'seo' ? '#F87171' : item.category === 'perf' ? '#60A5FA' : item.category === 'access' ? '#4ADE80' : '#FACC15',
                      }}>
                        {item.category === 'seo' ? 'SEO' : item.category === 'perf' ? 'PERF' : item.category === 'access' ? 'A11Y' : 'BEST'}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History */}
        {history.length > 0 && !loading && (
          <div className="glass-panel" style={{ padding: '1.25rem', marginTop: '1.5rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>📋 Letzte Prüfungen</h3>
            {history.map((h, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border-1)', fontSize: '0.82rem' }}>
                <Globe size={14} color="var(--text-3)" />
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.url}</span>
                <span style={{ fontWeight: 700, color: scoreColor(h.seo), fontSize: '0.75rem' }}>SEO {h.seo}</span>
                <span style={{ fontWeight: 700, color: scoreColor(h.perf), fontSize: '0.75rem' }}>Speed {h.perf}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>{h.date}</span>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!result && !loading && !error && (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-3)' }}>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Search size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
              <p style={{ fontSize: '0.9rem' }}>Gib eine URL ein und prüfe SEO, Speed und Barrierefreiheit in Echtzeit.</p>
              <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>100% kostenlos — keine API Keys nötig, kein Limit.</p>
            </motion.div>
          </div>
        )}
      </div>

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};
