import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { Client } from '../../types/branding';
import { CheckCircle, ImageIcon } from 'lucide-react';
import { ColorPalette } from './ColorPalette';
import { LogoGallery } from './LogoGallery';
import { BrandGuideExport } from './BrandGuideExport';

interface Props {
  client: Client;
  onDone: () => void;
}

export const Step4Results: React.FC<Props> = ({ client, onDone }) => {
  const bd = client.brandingData!;
  const [selectedLogo, setSelectedLogo] = useState(client.selectedLogo ?? 0);
  const [selectedTagline, setSelectedTagline] = useState(client.selectedTagline ?? 0);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ width: 36, height: 36, background: 'rgba(123,203,139,0.2)', border: '1px solid rgba(123,203,139,0.3)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle size={18} color="#7BCB8B" />
        </div>
        <div>
          <h2 className="heading-md">Branding fertig!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            {client.clientInfo.name} · {bd.colors.length} Farben · {bd.taglines.length} Taglines
          </p>
        </div>
      </div>

      <div className="results-grid">
        {/* Colors */}
        <div className="glass-panel result-section">
          <div className="result-section-title">🎨 Farbpalette</div>
          <ColorPalette colors={bd.colors} />
        </div>

        {/* Logos */}
        <div className="glass-panel result-section">
          <div className="result-section-title">
            <ImageIcon size={12} /> Logo-Varianten
          </div>
          <LogoGallery
            logoImages={client.logoImages}
            selectedLogo={selectedLogo}
            onSelect={setSelectedLogo}
            logoPrompt={bd.logoPrompt}
          />
        </div>

        {/* Typography */}
        <div className="glass-panel result-section">
          <div className="result-section-title">✏️ Typografie</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>PRIMÄR · Headlines</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{bd.typography.primary}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>SEKUNDÄR · Fließtext</div>
              <div style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>{bd.typography.secondary}</div>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
              {bd.typography.reasoning}
            </p>
          </div>
        </div>

        {/* Brand Voice */}
        <div className="glass-panel result-section">
          <div className="result-section-title">🗣️ Brand Voice</div>
          <div className="voice-tags">
            {bd.brandVoice.adjectives.map(a => <span key={a} className="voice-tag">{a}</span>)}
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0.75rem 0', lineHeight: 1.6 }}>
            {bd.brandVoice.tone}
          </p>
        </div>
      </div>

      {/* Taglines */}
      <div className="glass-panel result-section" style={{ marginTop: '1.25rem' }}>
        <div className="result-section-title">💬 Taglines — Auswählen</div>
        <div className="tagline-options">
          {bd.taglines.map((t, i) => (
            <div
              key={i}
              className={`tagline-option${selectedTagline === i ? ' selected' : ''}`}
              onClick={() => setSelectedTagline(i)}
            >
              "{t}"
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <BrandGuideExport
        client={client}
        selectedLogo={selectedLogo}
        selectedTagline={selectedTagline}
        onDone={onDone}
      />
    </motion.div>
  );
};
