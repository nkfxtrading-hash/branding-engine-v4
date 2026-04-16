import React from 'react';
import { motion } from 'framer-motion';
import { BrandingData } from '../../types/branding';
import { Zap, Shield, Sparkles, BarChart, Blocks, Globe } from 'lucide-react';

interface BentoGridAnimatedProps {
  branding: BrandingData;
  content?: any;
  styles?: any;
}

const icons = {
  zap: Zap, shield: Shield, sparkles: Sparkles, chart: BarChart, blocks: Blocks, globe: Globe
};

export const BentoGridAnimated: React.FC<BentoGridAnimatedProps> = ({ branding, content, styles = {} }) => {
  const headline = content?.headline || 'Die nächsten Generation Features.';
  const subline = content?.subline || 'Alles was du brauchst, um digitale Dominanz zu erreichen.';
  
  const align = styles.textAlign || 'center';

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, bounce: 0.4 } }
  };

  const featureItems = [
    { title: 'Lightning Fast', desc: 'Ladezeiten unter 0.5s durch hochoptimierte Edge-Delivery.', icon: <Zap size={24} color="var(--brand-primary)" />, colSpan: 2 },
    { title: 'Secure Ops', desc: 'Militärstandard Verschlüsselung.', icon: <Shield size={24} color="var(--brand-secondary)" />, colSpan: 1 },
    { title: 'AI Automation', desc: 'Vollautomatische Prozesse durch eingebettete LLM Intelligenz.', icon: <Sparkles size={24} color="var(--brand-accent)" />, colSpan: 1 },
    { title: 'Global Scale', desc: 'Skaliert endlos auf der ganzen Welt.', icon: <Globe size={24} color="var(--brand-primary)" />, colSpan: 2 },
  ];

  return (
    <section style={{
      width: '100%',
      padding: styles.padding || '6rem 2rem',
      margin: styles.margin || '0',
      backgroundColor: 'var(--brand-background)',
      color: '#fff',
      textAlign: align as any
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, marginBottom: '1rem', letterSpacing: '-0.03em', fontFamily: 'var(--font-primary)' }}>
            {headline}
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--brand-neutral)', marginBottom: '4rem', maxWidth: 600, margin: align === 'center' ? '0 auto 4rem' : '0 0 4rem', fontFamily: 'var(--font-secondary)' }}>
            {subline}
          </p>
        </motion.div>

        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true }} style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem'
        }}>
          {featureItems.map((f, i) => (
            <motion.div key={i} variants={item} whileHover={{ y: -5, scale: 1.01 }} style={{
              gridColumn: `span ${f.colSpan}`,
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 24, padding: '2.5rem',
              position: 'relative', overflow: 'hidden',
              backdropFilter: 'blur(10px)',
              display: 'flex', flexDirection: 'column', gap: '1.5rem',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.02), 0 20px 40px rgba(0,0,0,0.2)'
            }}>
              {/* Radial gradient hover effect approximation */}
              <div style={{ position: 'absolute', top: 0, right: 0, width: '150%', height: '150%', background: 'radial-gradient(circle at 100% 0%, rgba(255,255,255,0.03) 0%, transparent 60%)', pointerEvents: 'none' }} />
              
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {f.icon}
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', fontFamily: 'var(--font-primary)' }}>{f.title}</h3>
                <p style={{ fontSize: '1rem', color: 'var(--brand-neutral)', lineHeight: 1.6, fontFamily: 'var(--font-secondary)' }}>{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
