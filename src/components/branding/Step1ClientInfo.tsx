import React, { useState } from 'react';
import { ClientInfo } from '../../types/branding';
import { ArrowRight } from 'lucide-react';

interface Props {
  initial: Partial<ClientInfo>;
  onNext: (info: Partial<ClientInfo>) => void;
}

const INDUSTRIES = [
  'Technologie', 'E-Commerce', 'Food & Beverage', 'Beauty & Wellness', 'Sport & Fitness',
  'Finance & Fintech', 'Fashion & Mode', 'Immobilien', 'Healthcare', 'Bildung & Coaching',
  'Medien & Entertainment', 'Gastronomie', 'Automotive', 'Reise & Tourismus', 'Andere',
];

export const Step1ClientInfo: React.FC<Props> = ({ initial, onNext }) => {
  const [name, setName] = useState(initial.name ?? '');
  const [industry, setIndustry] = useState(initial.industry ?? '');
  const [audience, setAudience] = useState(initial.audience ?? '');
  const [description, setDescription] = useState(initial.description ?? '');
  const [tone, setTone] = useState(initial.tone ?? 50);
  const [luxury, setLuxury] = useState(initial.luxury ?? 50);
  const [references, setReferences] = useState(initial.references ?? '');
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    name: !name.trim(),
    industry: !industry,
    audience: !audience,
    description: description.trim().length <= 10,
  };

  const valid = !Object.values(errors).some(Boolean);

  const submit = () => {
    if (!valid) {
      setShowErrors(true);
      return;
    }
    onNext({ name: name.trim(), industry, audience, description: description.trim(), tone, luxury, references: references.trim() });
  };

  const inputStyle = (hasError: boolean) => ({
    borderColor: hasError && showErrors ? '#fca5a5' : undefined,
    boxShadow: hasError && showErrors ? '0 0 0 2px rgba(220,38,38,0.1)' : undefined
  });

  return (
    <div className="glass-panel wizard-card">
      <h2 className="heading-md" style={{ marginBottom: '0.5rem' }}>Kundendaten eingeben</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
        Grundlegende Informationen über deinen Kunden
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="form-group">
          <label className="form-label">Firmenname <span style={{ color: 'var(--lilac-500)' }}>*</span></label>
          <input 
            className="form-input" 
            style={inputStyle(errors.name)}
            value={name} 
            onChange={e => setName(e.target.value)} 
            placeholder="z.B. Luminary Studios" 
          />
          {showErrors && errors.name && <span style={{ fontSize: '0.65rem', color: '#fca5a5' }}>Bitte gib einen Namen ein.</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Branche <span style={{ color: 'var(--lilac-500)' }}>*</span></label>
            <select 
              className="form-select" 
              style={inputStyle(errors.industry)}
              value={industry} 
              onChange={e => setIndustry(e.target.value)}
            >
              <option value="">Auswählen...</option>
              {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Zielgruppe <span style={{ color: 'var(--lilac-500)' }}>*</span></label>
            <select 
              className="form-select" 
              style={inputStyle(errors.audience)}
              value={audience} 
              onChange={e => setAudience(e.target.value)}
            >
              <option value="">Auswählen...</option>
              <option value="B2C — Endverbraucher">B2C — Endverbraucher</option>
              <option value="B2B — Unternehmen">B2B — Unternehmen</option>
              <option value="B2B & B2C — Beide">B2B & B2C — Beide</option>
              <option value="D2C — Direkt an Konsumenten">D2C — Direkt an Konsumenten</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Unternehmensbeschreibung <span style={{ color: 'var(--lilac-500)' }}>*</span></label>
          <textarea
            className="form-textarea"
            style={inputStyle(errors.description)}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Was macht das Unternehmen? Was ist das Alleinstellungsmerkmal? (Mehr als 10 Zeichen)"
            rows={4}
          />
          {showErrors && errors.description && <span style={{ fontSize: '0.65rem', color: '#fca5a5' }}>Bitte beschreibe das Unternehmen etwas genauer (min. 10 Zeichen).</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Tonalität</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: '90px' }}>Professionell</span>
            <input type="range" min={0} max={100} value={tone} onChange={e => setTone(+e.target.value)} style={{ flex: 1, accentColor: 'var(--lilac-500)' }} />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: '70px', textAlign: 'right' }}>Verspielt</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Stil-Level</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: '90px' }}>Minimalistisch</span>
            <input type="range" min={0} max={100} value={luxury} onChange={e => setLuxury(+e.target.value)} style={{ flex: 1, accentColor: 'var(--lilac-500)' }} />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', width: '70px', textAlign: 'right' }}>Luxuriös</span>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Marken-Inspiration <span style={{ opacity: 0.5, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
          <input
            className="form-input"
            value={references}
            onChange={e => setReferences(e.target.value)}
            placeholder="z.B. Apple, Aesop, Notion — kommagetrennt"
          />
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem', alignItems: 'center' }}>
        {showErrors && !valid && <span style={{ color: '#fca5a5', fontSize: '0.75rem', fontWeight: 500 }}>⚠️ Bitte alle Pflichtfelder (*) korrekt ausfüllen.</span>}
        <button className="btn-primary" onClick={submit}>
          Weiter <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
