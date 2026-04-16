import React from 'react';
import { motion } from 'framer-motion';
import { BrandingData } from '../../types/branding';
import { ArrowRight } from 'lucide-react';

interface HeroAuroraProps {
  branding: BrandingData;
  content?: any;
  styles?: any; // GrapesJS-style advanced styles
}

export const HeroAurora: React.FC<HeroAuroraProps> = ({ branding, content, styles = {} }) => {
  const headline = content?.headline || 'Die Zukunft deines Unternehmens beginnt jetzt.';
  const subline = content?.subline || 'High-End Design, blitzschnelle Systeme und garantierte Skalierung.';
  const cta1 = content?.cta1 || 'Projekt starten';
  const cta2 = content?.cta2 || 'Portfolio ansehen';
  
  const align = styles.textAlign || 'center';

  return (
    <section 
      style={{
        position: 'relative',
        minHeight: '90vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        overflow: 'hidden',
        padding: styles.padding || '6rem 2rem',
        margin: styles.margin || '0',
        backgroundColor: 'var(--brand-background)',
        textAlign: align as any
      }}
    >
      {/* Aurora Background Effect */}
      <div style={{ position: 'absolute', inset: -100, zIndex: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <motion.div
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute', inset: 0, opacity: 0.15, filter: 'blur(80px)',
            background: `radial-gradient(circle at 50% 50%, var(--brand-primary) 0%, transparent 50%),
                         radial-gradient(circle at 80% 20%, var(--brand-secondary) 0%, transparent 40%)`,
            backgroundSize: '200% 200%'
          }}
        />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(to bottom, transparent, var(--brand-background))', zIndex: 1 }} />
      </div>

      <div style={{ position: 'relative', zIndex: 10, maxWidth: 1000, width: '100%', margin: align === 'center' ? '0 auto' : '0' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.2, 0.65, 0.3, 0.9] }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px', borderRadius: 99,
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            marginBottom: '2rem', fontSize: '0.85rem', color: 'var(--brand-neutral)', fontWeight: 600,
            backdropFilter: 'blur(10px)'
          }}>
            <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--brand-primary)', boxShadow: '0 0 10px var(--brand-primary)' }} />
            {branding.brandPersonality || 'Premium Agency'}
          </div>

          <h1 style={{
            fontSize: 'clamp(2.5rem, 6vw, 5.5rem)', fontWeight: 900, lineHeight: 1.05,
            letterSpacing: '-0.03em', fontFamily: `var(--font-primary), sans-serif`, marginBottom: '1.5rem',
            color: '#ffffff'
          }}>
            {headline}
          </h1>
          
          <p style={{
            fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', color: 'var(--brand-neutral)', lineHeight: 1.6,
            maxWidth: 600, margin: align === 'center' ? '0 auto 3rem' : '0 0 3rem', fontFamily: `var(--font-secondary), sans-serif`
          }}>
            {subline}
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start' }}>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{
              padding: '16px 36px', borderRadius: 12, backgroundColor: 'var(--brand-primary)', color: '#fff',
              border: 'none', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
              boxShadow: '0 10px 40px -10px var(--brand-primary)'
            }}>
              {cta1} <ArrowRight size={20} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} style={{
              padding: '16px 36px', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer', backdropFilter: 'blur(10px)'
            }}>
              {cta2}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
