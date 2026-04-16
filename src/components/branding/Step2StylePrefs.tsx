import React, { useState } from 'react';
import { ClientInfo } from '../../types/branding';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  initial: Partial<ClientInfo>;
  onNext: (info: Partial<ClientInfo>) => void;
  onBack: () => void;
}

const COLOR_MOODS = [
  { id: 'earthy', emoji: '🌿', label: 'Earthy & Warm', desc: 'Terrakotta, Beige, Olive' },
  { id: 'bold', emoji: '⚡', label: 'Bold & Electric', desc: 'Neon, Kräftig, Mutig' },
  { id: 'clean', emoji: '❄️', label: 'Clean & Minimal', desc: 'Weiß, Hellgrau, Schwarz' },
  { id: 'dark', emoji: '🌑', label: 'Dark & Premium', desc: 'Schwarz, Gold, Tiefblau' },
  { id: 'soft', emoji: '🌸', label: 'Soft & Pastel', desc: 'Zart, Rosa, Lavendel' },
  { id: 'ocean', emoji: '🌊', label: 'Ocean & Fresh', desc: 'Türkis, Blau, Weiß' },
];

const LOGO_STYLES = [
  { id: 'wordmark',    emoji: 'Aa', label: 'Wortmarke',     desc: 'Nur Firmenname' },
  { id: 'lettermark', emoji: 'A',  label: 'Initial-Logo',   desc: 'Buchstaben/Abkürzung' },
  { id: 'combination',emoji: '◀A', label: 'Icon + Text',    desc: 'Symbol mit Name' },
  { id: 'emblem',     emoji: '⬡',  label: 'Emblem',         desc: 'Badge/Wappen-Stil' },
  { id: 'abstract',   emoji: '◈',  label: 'Abstract',       desc: 'Geometrisch, modern' },
  { id: 'mascot',     emoji: '🦊', label: 'Maskottchen',    desc: 'Charakter/Figur' },
];

export const Step2StylePrefs: React.FC<Props> = ({ initial, onNext, onBack }) => {
  const [colorMood, setColorMood] = useState(initial.colorMood ?? '');
  const [logoStyle, setLogoStyle] = useState(initial.logoStyle ?? '');
  const [showErrors, setShowErrors] = useState(false);

  const valid = colorMood && logoStyle;

  const handleSubmit = () => {
    if (!valid) {
      setShowErrors(true);
      return;
    }
    onNext({ colorMood, logoStyle });
  };

  return (
    <div className="glass-panel wizard-card">
      <h2 className="heading-md" style={{ marginBottom: '0.5rem' }}>Design-Stil wählen</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
        Diese Präferenzen steuern die KI-Generierung des Brandings
      </p>

      <div style={{ marginBottom: '2rem' }}>
        <div className="label-sm" style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
          Farbstimmung
          {showErrors && !colorMood && <span style={{ color: '#fca5a5', textTransform: 'none', letterSpacing: 0 }}>Bitte auswählen</span>}
        </div>
        <div className="style-options">
          {COLOR_MOODS.map(m => (
            <div
              key={m.id}
              className={`style-option${colorMood === m.id ? ' selected' : ''}`}
              onClick={() => setColorMood(m.id)}
              style={{ borderColor: showErrors && !colorMood ? 'rgba(220,38,38,0.3)' : undefined }}
            >
              <div className="style-option-emoji">{m.emoji}</div>
              <div className="style-option-label">{m.label}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="label-sm" style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between' }}>
          Logo-Stil
          {showErrors && !logoStyle && <span style={{ color: '#fca5a5', textTransform: 'none', letterSpacing: 0 }}>Bitte auswählen</span>}
        </div>
        <div className="style-options">
          {LOGO_STYLES.map(s => (
            <div
              key={s.id}
              className={`style-option${logoStyle === s.id ? ' selected' : ''}`}
              onClick={() => setLogoStyle(s.id)}
              style={{ borderColor: showErrors && !logoStyle ? 'rgba(220,38,38,0.3)' : undefined }}
            >
              <div className="style-option-emoji" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{s.emoji}</div>
              <div className="style-option-label">{s.label}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-secondary" onClick={onBack}>
          <ArrowLeft size={15} /> Zurück
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {showErrors && !valid && <span style={{ color: '#fca5a5', fontSize: '0.75rem', fontWeight: 500 }}>⚠️ Bitte beide Optionen wählen.</span>}
          <button className="btn-primary" onClick={handleSubmit}>
            KI starten <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
