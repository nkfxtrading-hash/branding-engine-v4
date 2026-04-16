import React from 'react';
import { motion } from 'framer-motion';
import { Wand2, Search, Zap, ArrowRight } from 'lucide-react';

interface MockupPageProps {
  type: 'branding' | 'audit';
  onBack?: () => void;
}

// Fake demo branding data
const DEMO_BRANDING = {
  clientName: 'Musterfirma GmbH',
  colors: [
    { name: 'Thunder Violet', hex: '#6C3D8A', role: 'primary' },
    { name: 'Electric Mint', hex: '#3ECCAA', role: 'secondary' },
    { name: 'Midnight Slate', hex: '#1A1B2E', role: 'background' },
    { name: 'Soft Gold', hex: '#F2C94C', role: 'accent' },
  ],
  font1: 'Syne', font2: 'DM Sans',
  taglines: ['Schneller. Smarter. Unaufhaltsam.', 'Die Zukunft beginnt hier.', 'Wo Visionen Realität werden.'],
  voice: ['Selbstbewusst', 'Innovativ', 'Nahbar', 'Direkt'],
};

// Fake demo audit data
const DEMO_AUDIT = {
  url: 'www.kunde-beispiel.de',
  screenshot: null,
  flaws: [
    'CTA-Button ist kaum sichtbar — falsche Farbe & zu klein (Conversion-Killer #1)',
    'Mobile Navigation bricht auf unter 380px fast komplett zusammen',
    'Ladezeit über 4 Sekunden — 53% der Besucher springen ab bevor die Seite lädt',
    'Fehlende SSL-Zertifikat-Anzeige schwächt das Vertrauen',
    'Hero-Text viel zu generisch — kein klares Value Proposition',
  ],
  pitch: `Betreff: Eure Website verliert täglich Kunden — ich hab gesehen warum

Hallo [Name],

ich war gerade auf eurer Website. Sie hat Potenzial — aber drei Dinge kosten euch gerade aktiv Kunden:

1. Der Kontakt-Button ist auf Mobilgeräten (75% eurer Besucher!) kaum sichtbar.
2. Die Ladezeit liegt bei 4+ Sekunden — Google straft das ab, ihr verliert Rankings.
3. Euer Value Proposition auf der Startseite ist zu generisch.

Wir haben das für vergleichbare Firmen in unter 4 Wochen gelöst und dabei die Konversionsrate im Schnitt um 40% gesteigert.

Hätten Sie 20 Minuten für ein kurzes Gespräch?

Beste Grüße,
[Dein Name] – Medientrupp`,
};

export const BrandingMockup: React.FC = () => {
  return (
    <div className="fade-in">
      <div className="page-header" style={{ borderBottom: '1px solid var(--glass-border)', marginBottom: 0 }}>
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>KI Feature · Beta Demo</p>
          <h1 className="heading-lg">Branding <span className="text-gradient">Generator</span></h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', padding: '0.35rem 0.85rem', borderRadius: 99, background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.3)', color: '#FFD580' }}>
            ✦ Demo-Modus — Zum Aktivieren Make.com konfigurieren
          </span>
        </div>
      </div>

      <div className="page-content" style={{ paddingTop: '2rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem', borderColor: 'rgba(111,78,124,0.3)', background: 'linear-gradient(135deg, rgba(111,78,124,0.08), transparent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Wand2 size={32} color="var(--lilac-300)" />
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>So funktioniert der Branding Generator</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Du gibst Kunden-Infos ein → Make.com sendet sie an ChatGPT → Du erhältst ein komplettes Branding-Konzept</p>
            </div>
          </div>
        </motion.div>

        <h3 style={{ fontWeight: 700, marginBottom: '1.25rem', fontSize: '1rem', color: 'var(--text-secondary)' }}>📋 Demo-Ergebnis für: {DEMO_BRANDING.clientName}</h3>

        <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          {/* Colors */}
          <motion.div className="glass-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="result-section">
              <div className="result-section-title">🎨 Farbpalette</div>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                {DEMO_BRANDING.colors.map(c => (
                  <div key={c.hex} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                    <div style={{ width: 52, height: 52, borderRadius: 12, background: c.hex, boxShadow: `0 4px 16px ${c.hex}60` }} />
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.hex}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Typography */}
          <motion.div className="glass-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <div className="result-section">
              <div className="result-section-title">✍️ Typografie</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontFamily: `${DEMO_BRANDING.font1}, sans-serif`, fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1 }}>{DEMO_BRANDING.font1}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Headlines / Display</div>
                </div>
                <div>
                  <div style={{ fontFamily: `${DEMO_BRANDING.font2}, sans-serif`, fontSize: '1.1rem', fontWeight: 400 }}>{DEMO_BRANDING.font2} – Fließtext</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Body / Subtexte</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Taglines */}
          <motion.div className="glass-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="result-section">
              <div className="result-section-title">💬 Slogans</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {DEMO_BRANDING.taglines.map((t, i) => (
                  <div key={i} style={{ padding: '0.6rem 0.85rem', borderRadius: 8, border: '1px solid var(--glass-border)', fontSize: '0.9rem', fontWeight: i === 0 ? 700 : 500, color: i === 0 ? 'var(--text-primary)' : 'var(--text-secondary)', background: i === 0 ? 'rgba(111,78,124,0.1)' : 'transparent' }}>
                    {i === 0 && <span style={{ color: 'var(--lilac-500)', marginRight: '0.5rem' }}>★</span>}{t}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Brand Voice */}
          <motion.div className="glass-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <div className="result-section">
              <div className="result-section-title">🗣️ Brand Voice</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {DEMO_BRANDING.voice.map(v => (
                  <span key={v} style={{ padding: '0.35rem 0.85rem', borderRadius: 99, background: 'rgba(111,78,124,0.15)', border: '1px solid rgba(111,78,124,0.3)', color: 'var(--lilac-100)', fontSize: '0.82rem', fontWeight: 600 }}>{v}</span>
                ))}
              </div>
              <div style={{ marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Die Marke kommuniziert selbstbewusst und direkt. Sie zeigt klare Haltung, ohne arrogant zu wirken.
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} style={{ marginTop: '1.5rem', padding: '1.25rem 1.5rem', borderRadius: 12, background: 'rgba(123,203,139,0.08)', border: '1px solid rgba(123,203,139,0.2)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Zap size={20} color="#7BCB8B" />
          <div style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: '#7BCB8B' }}>Das ist eine Demo.</strong> Sobald dein Make.com Szenario aktiv ist, werden hier echte Ergebnisse für jeden Kunden erscheinen.
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export const AuditMockup: React.FC = () => {
  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>KI Feature · Beta Demo</p>
          <h1 className="heading-lg">Website <span className="text-gradient">Audit</span></h1>
        </div>
        <span style={{ fontSize: '0.75rem', padding: '0.35rem 0.85rem', borderRadius: 99, background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.3)', color: '#FFD580' }}>
          ✦ Demo-Modus — Zum Aktivieren Make.com konfigurieren
        </span>
      </div>

      <div className="page-content">
        <div className="glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            <input className="form-input" style={{ paddingLeft: '2.8rem' }} defaultValue={DEMO_AUDIT.url} readOnly />
          </div>
          <motion.button
            className="btn-primary"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => alert('Demo-Modus: Verbinde zuerst deinen Make.com Webhook in den Einstellungen!')}
          >
            <Search size={16} /> Audit Starten
          </motion.button>
        </div>

        <motion.div className="dashboard-grid" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Screenshot placeholder */}
          <div>
            <div className="glass-panel" style={{ aspectRatio: '4/3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'linear-gradient(135deg, rgba(111,78,124,0.07) 0%, rgba(30,26,46,0.65) 100%)', marginBottom: '1rem' }}>
              <motion.div animate={{ scale: [1, 1.03, 1], opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 3 }}>
                <Search size={48} color="var(--lilac-500)" />
              </motion.div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>Demo Screenshot</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Website wird hier angezeigt</div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <h3 style={{ color: '#FF9B8A', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem' }}>⚠️ Gefundene UX-Schwachstellen</h3>
              <ul style={{ paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {DEMO_AUDIT.flaws.map((f, i) => (
                  <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.07 }} style={{ color: '#fca5a5', fontSize: '0.82rem', lineHeight: 1.5 }}>
                    {f}
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pitch Email */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem' }}>
              ✉️ KI-generierter Kaltakquise-Pitch
            </h3>
            <textarea
              className="form-textarea"
              style={{ flex: 1, fontFamily: 'monospace', fontSize: '0.82rem', lineHeight: 1.7, minHeight: 300 }}
              defaultValue={DEMO_AUDIT.pitch}
              readOnly
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
              <button className="btn-ghost" onClick={() => navigator.clipboard.writeText(DEMO_AUDIT.pitch)}>📋 Kopieren</button>
              <button className="btn-primary" onClick={() => alert('Demo-Modus: In der echten Version wird hier über Make.com direkt gesendet!')}>
                ✉️ Via Make senden
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} style={{ marginTop: '1.5rem', padding: '1.25rem 1.5rem', borderRadius: 12, background: 'rgba(123,203,139,0.08)', border: '1px solid rgba(123,203,139,0.2)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Zap size={20} color="#7BCB8B" />
          <div style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: '#7BCB8B' }}>Das ist eine Demo.</strong> Sobald dein Make.com Szenario aktiv ist, analysiert die echte KI jede Website und schreibt individuelle Pitch-Mails.
          </div>
        </motion.div>
      </div>
    </div>
  );
};
