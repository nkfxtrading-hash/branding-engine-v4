/**
 * ═══════════════════════════════════════════════════════════════
 *  DELIVERABLES — Fertige Kundenpakete
 *  HTML Preview · React Code · Branding JSON · SEO Report · Tutorial
 *  Alles was man dem Kunden übergibt — an einem Ort.
 * ═══════════════════════════════════════════════════════════════
 */
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Download, Code2, Palette, Search, Trash2,
  FileText, Globe, Copy, Check, ChevronRight, Eye,
  X, FileCode, BookOpen, Zap, ExternalLink,
} from 'lucide-react';
import { useDeliverableStore, Deliverable } from '../store/useDeliverableStore';
import { downloadFile } from '../services/exportService';

const scoreColor = (s: number) => s >= 80 ? '#4ADE80' : s >= 50 ? '#FACC15' : '#F87171';

/* ── Tutorial Generator ── */
function generateTutorial(d: Deliverable): string {
  return `# 🚀 Website Deployment Guide — ${d.name}
Erstellt am: ${new Date(d.createdAt).toLocaleDateString('de-DE')}

## 📦 Was im Paket enthalten ist

| Datei | Beschreibung |
|---|---|
| \`${d.name.toLowerCase().replace(/\\s+/g, '-')}.html\` | Fertige Website — einfach im Browser öffnen |
| \`GeneratedPage.tsx\` | React-Komponente für Entwickler-Integration |
| \`branding.json\` | Komplettes Branding (Farben, Fonts, Tonalität) |
${d.seoReport ? `| \`seo-report.json\` | SEO-Analyse der bestehenden Website |` : ''}

---

## 🌐 Option 1: Statischer HTML-Deploy (Einfachste Methode)

### Netlify (Empfohlen — kostenlos)
1. Gehe zu [netlify.com](https://netlify.com) → Registrieren
2. Drag & Drop die \`.html\` Datei in den Deploy-Bereich
3. Domain verbinden → Fertig!

### Vercel
1. \`npm i -g vercel\`
2. Erstelle einen Ordner, lege die \`.html\` als \`index.html\` rein
3. \`vercel --prod\` → Live!

---

## ⚛️ Option 2: React-Integration (Für Entwickler)

### Schritt 1: Neues Projekt erstellen
\`\`\`bash
npx create-vite@latest ${d.name.toLowerCase().replace(/\\s+/g, '-')} --template react-ts
cd ${d.name.toLowerCase().replace(/\\s+/g, '-')}
npm install
\`\`\`

### Schritt 2: Komponente einfügen
Kopiere \`GeneratedPage.tsx\` nach \`src/GeneratedPage.tsx\`

### Schritt 3: In App.tsx einbinden
\`\`\`tsx
import GeneratedPage from './GeneratedPage';

function App() {
  return <GeneratedPage />;
}

export default App;
\`\`\`

### Schritt 4: Starten
\`\`\`bash
npm run dev    # → Öffnet auf localhost:5173
npm run build  # → Erstellt Production-Build in /dist
\`\`\`

---

## 🎨 Branding Übersicht
${d.brandingJson.colors.map(c => `- **${c.name}** (${c.role}): \`${c.hex}\``).join('\\n')}
- **Primärfont**: ${d.brandingJson.typography.primary}
- **Sekundärfont**: ${d.brandingJson.typography.secondary}

${d.brandingJson.taglines?.length ? `### Taglines\\n${d.brandingJson.taglines.map(t => `- "${t}"`).join('\\n')}` : ''}

${d.seoReport ? `---

## 📊 SEO-Report
- **SEO Score**: ${d.seoReport.scores.seo}/100
- **Performance**: ${d.seoReport.scores.perf}/100
- **Accessibility**: ${d.seoReport.scores.access}/100
- **Best Practices**: ${d.seoReport.scores.best}/100
- **Ladezeit**: ${d.seoReport.meta.loadTime}ms
` : ''}
---
*Generiert von Creation God — Medientrupp Agency OS*
`;
}

/* ═══════════════════════════════════════════════════════════════ */
export const Deliverables: React.FC = () => {
  const { deliverables, removeDeliverable, updateNotes } = useDeliverableStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewTab, setViewTab] = useState<'preview' | 'react' | 'branding' | 'seo' | 'tutorial'>('preview');
  const [copied, setCopied] = useState('');
  const [searchQ, setSearchQ] = useState('');

  const filtered = useMemo(() => {
    if (!searchQ.trim()) return deliverables;
    const q = searchQ.toLowerCase();
    return deliverables.filter(d => d.name.toLowerCase().includes(q));
  }, [deliverables, searchQ]);

  const selected = deliverables.find(d => d.id === selectedId) || null;

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const downloadAsset = (content: string, filename: string, mime = 'text/plain') => {
    downloadFile(content, filename, mime);
  };

  if (deliverables.length === 0) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center', fontFamily: "'Inter', system-ui, sans-serif" }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Package size={56} color="#1a1a1a" style={{ margin: '0 auto 1.5rem' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#404040', marginBottom: '0.5rem' }}>Noch keine Deliverables</h2>
          <p style={{ fontSize: '0.9rem', color: '#333', maxWidth: 400, margin: '0 auto' }}>
            Erstelle eine Website in <strong>Creation God</strong> und klicke auf <strong>Paket exportieren</strong> — alles landet dann hier.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100%', fontFamily: "'Inter', system-ui, sans-serif", background: '#050505', color: '#e5e5e5' }}>

      {/* ── List Panel ── */}
      <div style={{ width: 300, flexShrink: 0, borderRight: '1px solid #151515', background: '#080808', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1rem 0.75rem 0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.75rem' }}>
            <Package size={16} color="#8B5CF6" />
            <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#e5e5e5' }}>Fertig ({deliverables.length})</span>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#333' }} />
            <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Suchen..."
              style={{ width: '100%', padding: '6px 8px 6px 26px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none' }} />
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 0.5rem' }}>
          {filtered.map(d => (
            <motion.div key={d.id} layout onClick={() => { setSelectedId(d.id); setViewTab('preview'); }}
              style={{ padding: '0.6rem', marginBottom: 4, borderRadius: 8, cursor: 'pointer', background: selectedId === d.id ? '#151515' : 'transparent', border: selectedId === d.id ? '1px solid #222' : '1px solid transparent', transition: 'all 0.1s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'linear-gradient(135deg, ' + (d.brandingJson.colors[0]?.hex || '#8B5CF6') + ', ' + (d.brandingJson.colors[1]?.hex || '#6366f1') + ')', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: '#fff', fontWeight: 800 }}>{d.sectionCount}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e5e5e5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
                  <div style={{ fontSize: '0.58rem', color: '#404040' }}>{new Date(d.createdAt).toLocaleDateString('de-DE')}</div>
                </div>
                {d.seoReport && <span style={{ fontSize: '0.55rem', fontWeight: 700, color: scoreColor(d.seoReport.scores.seo), background: `${scoreColor(d.seoReport.scores.seo)}10`, padding: '1px 4px', borderRadius: 3 }}>{d.seoReport.scores.seo}</span>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Detail Panel ── */}
      {selected ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {/* Header */}
          <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #151515', display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#080808', flexShrink: 0 }}>
            <h2 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, flex: 1 }}>{selected.name}</h2>

            {/* Tab Buttons */}
            {([['preview', '👁️', 'Preview'], ['react', '⚛️', 'React'], ['branding', '🎨', 'CI'], ['seo', '🔍', 'SEO'], ['tutorial', '📖', 'Guide']] as const).map(([tab, icon, label]) => (
              <button key={tab} onClick={() => setViewTab(tab)} style={{ padding: '3px 8px', borderRadius: 4, background: viewTab === tab ? '#222' : 'transparent', border: viewTab === tab ? '1px solid #333' : '1px solid transparent', color: viewTab === tab ? '#e5e5e5' : '#525252', fontSize: '0.62rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 3 }}>
                {icon} {label}
              </button>
            ))}

            <div style={{ width: 1, height: 18, background: '#1a1a1a', margin: '0 4px' }} />

            {/* Download All */}
            <button onClick={() => {
              downloadAsset(selected.htmlCode, `${selected.name.toLowerCase().replace(/\s+/g, '-')}.html`, 'text/html');
              downloadAsset(selected.reactCode, 'GeneratedPage.tsx', 'text/typescript');
              downloadAsset(JSON.stringify(selected.brandingJson, null, 2), 'branding.json', 'application/json');
              downloadAsset(generateTutorial(selected), 'DEPLOYMENT-GUIDE.md', 'text/markdown');
              if (selected.seoReport) downloadAsset(JSON.stringify(selected.seoReport, null, 2), 'seo-report.json', 'application/json');
            }} style={{ background: 'linear-gradient(135deg, #8B5CF6, #6366f1)', border: 'none', borderRadius: 6, color: '#fff', padding: '4px 10px', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Download size={11} /> Alle Dateien
            </button>
            <button onClick={() => { removeDeliverable(selected.id); setSelectedId(null); }} style={{ background: 'transparent', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 6, color: '#ef4444', padding: '4px 8px', cursor: 'pointer', display: 'flex' }}><Trash2 size={12} /></button>
          </div>

          {/* Content */}
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
            {/* Preview */}
            {viewTab === 'preview' && (
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '100%', maxWidth: 1200, borderRadius: 12, overflow: 'hidden', border: '1px solid #1a1a1a', boxShadow: '0 16px 60px rgba(0,0,0,0.4)' }}>
                  <iframe title="Preview" srcDoc={selected.htmlCode} style={{ width: '100%', height: '80vh', border: 'none' }} sandbox="allow-same-origin" />
                </div>
                <div style={{ marginTop: '1rem', display: 'flex', gap: 8 }}>
                  <button onClick={() => downloadAsset(selected.htmlCode, `${selected.name.toLowerCase().replace(/\s+/g, '-')}.html`, 'text/html')} style={{ padding: '6px 14px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#a3a3a3', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}><Download size={11} /> HTML Download</button>
                  <button onClick={() => copyText(selected.htmlCode, 'html')} style={{ padding: '6px 14px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#a3a3a3', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>{copied === 'html' ? <><Check size={11} /> Kopiert!</> : <><Copy size={11} /> HTML Copy</>}</button>
                </div>
              </div>
            )}

            {/* React Code */}
            {viewTab === 'react' && (
              <div style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: '0.75rem' }}>
                  <button onClick={() => copyText(selected.reactCode, 'react')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#06B6D4', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>{copied === 'react' ? <><Check size={11} /> Kopiert!</> : <><Copy size={11} /> Copy Code</>}</button>
                  <button onClick={() => downloadAsset(selected.reactCode, 'GeneratedPage.tsx', 'text/typescript')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#a3a3a3', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}><Download size={11} /> .tsx</button>
                </div>
                <pre style={{ background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 10, padding: '1rem', overflow: 'auto', fontSize: '0.72rem', color: '#a3a3a3', lineHeight: 1.7, fontFamily: "'JetBrains Mono', 'Fira Code', monospace", maxHeight: '75vh' }}>{selected.reactCode}</pre>
              </div>
            )}

            {/* Branding */}
            {viewTab === 'branding' && (
              <div style={{ padding: '1.5rem', maxWidth: 600 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
                  <button onClick={() => copyText(JSON.stringify(selected.brandingJson, null, 2), 'brand')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#F59E0B', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>{copied === 'brand' ? <><Check size={11} /> Kopiert!</> : <><Copy size={11} /> JSON Copy</>}</button>
                  <button onClick={() => downloadAsset(JSON.stringify(selected.brandingJson, null, 2), 'branding.json', 'application/json')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#a3a3a3', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}><Download size={11} /> .json</button>
                </div>
                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', marginBottom: '0.75rem' }}>Farbpalette</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                  {selected.brandingJson.colors.map(c => (
                    <div key={c.hex} style={{ textAlign: 'center' }}>
                      <div style={{ width: 56, height: 56, borderRadius: 12, background: c.hex, border: '1px solid #222', marginBottom: 4 }} />
                      <div style={{ fontSize: '0.62rem', fontWeight: 600, color: '#737373' }}>{c.name}</div>
                      <div style={{ fontSize: '0.55rem', color: '#333', fontFamily: 'monospace' }}>{c.hex}</div>
                    </div>
                  ))}
                </div>
                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Typografie</h3>
                <div style={{ background: '#0e0e0e', padding: '1rem', borderRadius: 8, border: '1px solid #1a1a1a', marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#e5e5e5', marginBottom: 4 }}>{selected.brandingJson.typography.primary}</div>
                  <div style={{ fontSize: '1rem', color: '#737373' }}>{selected.brandingJson.typography.secondary}</div>
                </div>
                {selected.brandingJson.taglines?.length > 0 && (
                  <>
                    <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Taglines</h3>
                    {selected.brandingJson.taglines.map((t, i) => (
                      <div key={i} style={{ fontSize: '0.85rem', color: '#a3a3a3', fontStyle: 'italic', padding: '4px 0', borderBottom: '1px solid #111' }}>„{t}"</div>
                    ))}
                  </>
                )}
              </div>
            )}

            {/* SEO */}
            {viewTab === 'seo' && (
              <div style={{ padding: '1.5rem', maxWidth: 600 }}>
                {selected.seoReport ? (
                  <>
                    <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                      <button onClick={() => downloadAsset(JSON.stringify(selected.seoReport, null, 2), 'seo-report.json', 'application/json')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#a3a3a3', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}><Download size={11} /> Report .json</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: '1.5rem' }}>
                      {([['SEO', selected.seoReport.scores.seo], ['Speed', selected.seoReport.scores.perf], ['A11Y', selected.seoReport.scores.access], ['Best', selected.seoReport.scores.best]] as [string, number][]).map(([label, score]) => (
                        <div key={label} style={{ textAlign: 'center', background: '#0e0e0e', padding: '1rem', borderRadius: 10, border: '1px solid #1a1a1a' }}>
                          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: scoreColor(score) }}>{score}</div>
                          <div style={{ fontSize: '0.62rem', color: '#525252', fontWeight: 600, textTransform: 'uppercase' }}>{label}</div>
                        </div>
                      ))}
                    </div>
                    <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Issues</h3>
                    {selected.seoReport.items.filter(i => i.status !== 'pass').map((item, i) => (
                      <div key={i} style={{ display: 'flex', gap: 6, padding: '6px 0', borderBottom: '1px solid #111', fontSize: '0.75rem', color: '#a3a3a3' }}>
                        <span>{item.status === 'fail' ? '❌' : '⚠️'}</span>
                        <span style={{ flex: 1 }}>{item.title}</span>
                      </div>
                    ))}
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '3rem', color: '#333' }}>
                    <Search size={32} style={{ opacity: 0.2, margin: '0 auto 12px' }} />
                    <p style={{ fontSize: '0.85rem' }}>Kein SEO-Report für dieses Paket vorhanden.</p>
                  </div>
                )}
              </div>
            )}

            {/* Tutorial */}
            {viewTab === 'tutorial' && (
              <div style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                  <button onClick={() => copyText(generateTutorial(selected), 'tutorial')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#4ADE80', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>{copied === 'tutorial' ? <><Check size={11} /> Kopiert!</> : <><Copy size={11} /> Copy Guide</>}</button>
                  <button onClick={() => downloadAsset(generateTutorial(selected), 'DEPLOYMENT-GUIDE.md', 'text/markdown')} style={{ padding: '5px 12px', background: '#111', border: '1px solid #222', borderRadius: 6, color: '#a3a3a3', fontSize: '0.72rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}><Download size={11} /> .md</button>
                </div>
                <pre style={{ background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 10, padding: '1.5rem', overflow: 'auto', fontSize: '0.75rem', color: '#a3a3a3', lineHeight: 1.8, fontFamily: "'JetBrains Mono', monospace", maxHeight: '75vh', whiteSpace: 'pre-wrap' }}>{generateTutorial(selected)}</pre>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#262626' }}>
          <div style={{ textAlign: 'center' }}>
            <Package size={40} style={{ opacity: 0.2, margin: '0 auto 12px' }} />
            <p style={{ fontSize: '0.85rem', color: '#333' }}>Wähle ein Paket aus der Liste.</p>
          </div>
        </div>
      )}
    </div>
  );
};
