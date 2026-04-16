import React, { useState } from 'react';
import type { BrandColor } from '../../types/branding';
import { Copy } from 'lucide-react';

interface Props {
  colors: BrandColor[];
}

export const ColorPalette: React.FC<Props> = ({ colors }) => {
  const [copiedHex, setCopiedHex] = useState('');

  const copyColor = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(''), 1500);
  };

  return (
    <>
      <div className="color-swatches" style={{ flexWrap: 'wrap' }}>
        {colors.map(c => (
          <div key={c.hex} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
            <div
              className="color-swatch"
              style={{ background: c.hex, border: `2px solid ${copiedHex === c.hex ? '#7BCB8B' : 'transparent'}` }}
              onClick={() => copyColor(c.hex)}
              title={`${c.name} — Klicken zum Kopieren`}
            >
              {copiedHex === c.hex && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: 10 }}>
                  <Copy size={12} color="#fff" />
                </div>
              )}
              <div className="color-swatch-tooltip">{c.name} · {c.hex}</div>
            </div>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.hex}</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {colors.map(c => (
          <div key={c.hex} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem' }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: c.hex, flexShrink: 0 }} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{c.name}</span>
            <span style={{ color: 'var(--text-muted)', marginLeft: 'auto' }}>{c.role}</span>
          </div>
        ))}
      </div>
    </>
  );
};
