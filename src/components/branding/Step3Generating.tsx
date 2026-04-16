import React from 'react';
import { LoadingOverlay } from '../ui/LoadingOverlay';

interface Props {
  genStep: number;
  error: string;
  onBack: () => void;
}

const GEN_STEPS = [
  'Kundenprofil analysieren...',
  'Prompts optimieren...',
  'Farbpalette generieren...',
  'Typografie auswählen...',
  'Logo-Prompt erstellen...',
  'Logo mit Imagen 3 generieren...',
  'Branding Guide zusammenstellen...',
];

export const Step3Generating: React.FC<Props> = ({ genStep, error, onBack }) => {
  if (error) {
    return (
      <div className="glass-panel wizard-card generating-screen" style={{ minHeight: '50vh' }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <div>
          <h3 className="heading-md" style={{ marginBottom: '0.5rem', color: '#fca5a5' }}>Fehler aufgetreten</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '400px' }}>{error}</p>
        </div>
        <button className="btn-secondary" style={{ marginTop: '1rem' }} onClick={onBack}>
          Zurück & Korrigieren
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel wizard-card">
      <LoadingOverlay steps={GEN_STEPS} currentStepIndex={genStep} />
    </div>
  );
};
