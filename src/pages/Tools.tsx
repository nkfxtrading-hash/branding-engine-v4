import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { QrCode, Palette, Code2, Layers, Download, Copy, Check, RefreshCw, Smartphone, Monitor, Info } from 'lucide-react';

type Tool = 'qr' | 'color' | 'json' | 'presets';

export const Tools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<Tool>('qr');

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Utilities</p>
          <h1 className="heading-lg">Agentur <span className="text-gradient">Werkzeuge</span></h1>
        </div>
      </div>

      <div className="page-content" style={{ maxWidth: 900 }}>
        {/* Nav */}
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: 'var(--gap-md)', flexWrap: 'wrap' }}>
          {[
            { id: 'qr', label: 'QR Generator', icon: QrCode },
            { id: 'color', label: 'Kontrast Check', icon: Palette },
            { id: 'json', label: 'JSON Formatter', icon: Code2 },
            { id: 'presets', label: 'Bildformate', icon: Layers },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id as Tool)}
              className="btn-ghost"
              style={{
                background: activeTool === t.id ? 'var(--accent-dim)' : 'transparent',
                color: activeTool === t.id ? 'var(--accent-text)' : 'var(--text-2)',
                border: `1px solid ${activeTool === t.id ? 'var(--border-accent)' : 'var(--border-1)'}`,
                padding: '0.5rem 1rem',
                fontSize: '0.75rem'
              }}
            >
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        <motion.div
          key={activeTool}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTool === 'qr' && <QRGenerator />}
          {activeTool === 'color' && <ContrastChecker />}
          {activeTool === 'json' && <JSONFormatter />}
          {activeTool === 'presets' && <ImagePresets />}
        </motion.div>
      </div>
    </div>
  );
};

const QRGenerator = () => {
  const [url, setUrl] = useState('https://medientrupp.de');
  const [copied, setCopied] = useState(false);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}&bgcolor=ffffff&color=000000&margin=20`;

  return (
    <div className="glass-panel" style={{ padding: 'var(--p-panel)', display: 'flex', gap: 'var(--gap-md)', flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>Link teilen</h3>
        <p style={{ color: 'var(--text-2)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Einfach URL eingeben und den QR-Code für Kunden oder Printprodukte herunterladen.</p>

        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label className="form-label">URL / Text</label>
          <input className="form-input" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <a href={qrUrl} download="qr-code.png" target="_blank" rel="noreferrer" className="btn-primary">
            <Download size={16} /> Download .PNG
          </a>
          <button className="btn-secondary" onClick={() => { navigator.clipboard.writeText(qrUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
            {copied ? <Check size={16} color="var(--green)" /> : <Copy size={16} />} Link kopieren
          </button>
        </div>
      </div>

      <div style={{ width: 220, height: 220, background: '#fff', borderRadius: 16, padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <img src={qrUrl} alt="QR Code" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
    </div>
  );
};

const ContrastChecker = () => {
  const [fg, setFg] = useState('#8A4FFF');
  const [bg, setBg] = useState('#0A0910');

  // Simple contrast ratio calc (relative luminance)
  const getLuminance = (hex: string) => {
    const rgb = hex.replace('#', '').match(/.{2}/g)?.map(x => {
      const v = parseInt(x, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }) || [0,0,0];
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };

  const l1 = getLuminance(fg);
  const l2 = getLuminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  return (
    <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
      <h3 className="heading-md" style={{ marginBottom: '1.5rem' }}>WCAG Kontrast-Check</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
        <div className="form-group">
          <label className="form-label">Textfarbe</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="color" className="form-input" style={{ width: 50, padding: 2, height: 42 }} value={fg} onChange={e => setFg(e.target.value)} />
            <input type="text" className="form-input" value={fg} onChange={e => setFg(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Hintergrundfarbe</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="color" className="form-input" style={{ width: 50, padding: 2, height: 42 }} value={bg} onChange={e => setBg(e.target.value)} />
            <input type="text" className="form-input" value={bg} onChange={e => setBg(e.target.value)} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 280, background: bg, color: fg, padding: '2.5rem', borderRadius: 12, border: '1px solid var(--border-1)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>Vorschau Text</div>
          <p style={{ opacity: 0.8, fontSize: '0.9rem', lineHeight: 1.5 }}>
            Dies ist ein Beispiel-Text, um den Kontrast zwischen der gewählten Textfarbe und dem Hintergrund zu prüfen. Ein guter Kontrast verbessert die Barrierefreiheit deiner Web-Projekte.
          </p>
        </div>

        <div style={{ width: 180, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, color: ratio >= 4.5 ? 'var(--green)' : 'var(--red)' }}>{ratio.toFixed(2)}:1</div>
          <div style={{ padding: '0.5rem 0.75rem', borderRadius: 8, background: ratio >= 4.5 ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)', color: ratio >= 4.5 ? 'var(--green)' : 'var(--red)', fontSize: '0.75rem', fontWeight: 700, textAlign: 'center' }}>
            {ratio >= 4.5 ? 'BESTANDEN' : 'ZU GERING'}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', lineHeight: 1.4 }}>
            Ziel: 4.5:1 für normalen Text, 3.0:1 für Überschriften (AA Standard).
          </div>
        </div>
      </div>
    </div>
  );
};

const JSONFormatter = () => {
  const [json, setJson] = useState('{"name":"Medientrupp","version":"5.0","enterprise":true,"features":["CRM","Analytics","Chat"]}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const format = () => {
    try {
      const parsed = JSON.parse(json);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch (e: any) {
      setError(e.message);
      setOutput('');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
      <h3 className="heading-md" style={{ marginBottom: '1.5rem' }}>JSON Formatter</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div className="form-group">
          <label className="form-label">Input (Roher JSON)</label>
          <textarea className="form-textarea" style={{ height: 300, fontFamily: 'monospace', fontSize: '0.8rem' }} value={json} onChange={e => setJson(e.target.value)} />
          <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={format}>Formatieren <RefreshCw size={14} /></button>
        </div>
        <div className="form-group">
          <label className="form-label">Output</label>
          <pre style={{ height: 300, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-2)', borderRadius: 10, padding: '1rem', overflow: 'auto', fontSize: '0.8rem', color: error ? 'var(--red)' : 'var(--accent-text)', whiteSpace: 'pre-wrap' }}>
            {error ? `Fehler: ${error}` : output || 'Klicke auf Formatieren...'}
          </pre>
          <button className="btn-secondary" style={{ marginTop: '1rem' }} onClick={() => navigator.clipboard.writeText(output)} disabled={!output}>Kopieren</button>
        </div>
      </div>
    </div>
  );
};

const ImagePresets = () => {
  const PRESETS = [
    { cat: 'Instagram', items: [{ n: 'Post (Quadrat)', s: '1080 x 1080' }, { n: 'Story / Reel', s: '1080 x 1920' }, { n: 'Portrait', s: '1080 x 1350' }] },
    { cat: 'LinkedIn', items: [{ n: 'Profile Cover', s: '1584 x 396' }, { n: 'Company Logo', s: '300 x 300' }, { n: 'Post Image', s: '1200 x 1200' }] },
    { cat: 'Web/Dev', items: [{ n: 'Favicon', s: '32 x 32' }, { n: 'OG Image (Social Share)', s: '1200 x 630' }, { n: 'Thumbnail', s: '1280 x 720' }] },
  ];

  return (
    <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
      <h3 className="heading-md" style={{ marginBottom: '1.5rem' }}>Pixel-Referenzen</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.5rem' }}>
        {PRESETS.map(p => (
          <div key={p.cat}>
            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>{p.cat}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {p.items.map(i => (
                <div key={i.n} className="card-elevated" style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{i.n}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>{i.s} px</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--accent-dim)', border: '1px solid var(--border-accent)', borderRadius: 10, display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <Info size={16} color="var(--accent-text)" />
        <span style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>Tipp: Exportiere Bilder für Web immer als WebP, um die Ladezeit der Kundenprojekte zu optimieren. Das SEO-Tool wird es dir danken.</span>
      </div>
    </div>
  );
};
