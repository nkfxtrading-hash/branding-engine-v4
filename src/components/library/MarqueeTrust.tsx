import React from 'react';
import { motion } from 'framer-motion';
import { BrandingData } from '../../types/branding';

interface MarqueeTrustProps {
  branding: BrandingData;
  content?: any;
  styles?: any;
}

export const MarqueeTrust: React.FC<MarqueeTrustProps> = ({ branding, content, styles = {} }) => {
  const headline = content?.headline || 'Vertrauen von innovativen Teams';
  const align = styles.textAlign || 'center';

  const logos = ['Acme Corp', 'GlobalNet', 'Nexus', 'Stark Ind.', 'Wayne Ent.', 'CyberDyne', 'Massive Dyn.', 'InGen'];

  return (
    <section style={{
      width: '100%',
      padding: styles.padding || '4rem 0',
      margin: styles.margin || '0',
      backgroundColor: 'var(--brand-background)',
      overflow: 'hidden',
      borderTop: '1px solid rgba(255,255,255,0.05)',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
    }}>
      <h3 style={{
        textAlign: align as any, fontSize: '0.85rem', fontWeight: 600, color: 'var(--brand-neutral)',
        textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '3rem', fontFamily: 'var(--font-secondary)'
      }}>
        {headline}
      </h3>

      <div style={{ position: 'relative', width: '100%', display: 'flex', overflow: 'hidden' }}>
        {/* Gradients on edges for fading out effect */}
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 100, background: 'linear-gradient(to right, var(--brand-background), transparent)', zIndex: 10 }} />
        <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 100, background: 'linear-gradient(to left, var(--brand-background), transparent)', zIndex: 10 }} />

        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ ease: 'linear', duration: 20, repeat: Infinity }}
          style={{ display: 'flex', gap: '4rem', paddingRight: '4rem', whiteSpace: 'nowrap' }}
        >
          {logos.concat(logos).map((logo, i) => (
            <div key={i} style={{
              fontSize: '1.5rem', fontWeight: 800, color: 'rgba(255,255,255,0.2)', fontFamily: 'var(--font-primary)',
              display: 'flex', alignItems: 'center'
            }}>
              {logo}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
