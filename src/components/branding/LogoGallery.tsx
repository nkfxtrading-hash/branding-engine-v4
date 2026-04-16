import React from 'react';
import { CheckCircle, ImageIcon } from 'lucide-react';

interface Props {
  logoImages?: string[];
  selectedLogo: number;
  onSelect: (index: number) => void;
  logoPrompt: string;
}

export const LogoGallery: React.FC<Props> = ({ logoImages, selectedLogo, onSelect, logoPrompt }) => {
  if (!logoImages || logoImages.length === 0) {
    return (
      <div className="logo-placeholder" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        <ImageIcon size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
        <p style={{ fontSize: '0.78rem' }}>Imagen 3 API erforderlich</p>
        <p style={{ fontSize: '0.7rem', marginTop: '0.25rem' }}>Logo-Prompt wurde generiert</p>
        <div style={{ marginTop: '0.75rem', padding: '0.6rem', background: 'rgba(111,78,124,0.08)', borderRadius: 8, fontSize: '0.7rem', textAlign: 'left', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
          "{logoPrompt.slice(0, 120)}..."
        </div>
      </div>
    );
  }

  return (
    <div className="logo-gallery">
      {logoImages.map((img, i) => (
        <div
          key={i}
          className={`logo-cell${selectedLogo === i ? ' selected' : ''}`}
          onClick={() => onSelect(i)}
        >
          <img src={img} alt={`Logo Variante ${i + 1}`} />
          {selectedLogo === i && (
            <div style={{ position: 'absolute', top: 6, right: 6 }}>
              <CheckCircle size={14} color="#7BCB8B" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
