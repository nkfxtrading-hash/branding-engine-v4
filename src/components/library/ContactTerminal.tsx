import React from 'react';
import { motion } from 'framer-motion';
import { BrandingData } from '../../types/branding';
import { Send, Terminal } from 'lucide-react';

interface ContactTerminalProps {
  branding: BrandingData;
  content?: any;
  styles?: any;
}

export const ContactTerminal: React.FC<ContactTerminalProps> = ({ branding, content, styles = {} }) => {
  const headline = content?.headline || 'Initialisiere Sequenz.';
  const subline = content?.subline || 'Sende uns deine Koordinaten und wir melden uns.';
  const align = styles.textAlign || 'left';

  return (
    <section style={{
      width: '100%', padding: styles.padding || '6rem 2rem', margin: styles.margin || '0',
      backgroundColor: 'var(--brand-background)', color: '#fff', textAlign: align as any
    }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: align === 'center' ? '1fr' : '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
        
        <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 99, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '2rem', fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 700 }}>
            <Terminal size={14} /> System Ready
          </div>
          <h2 style={{ fontSize: 'clamp(2.5rem, 4vw, 4rem)', fontWeight: 900, marginBottom: '1.5rem', fontFamily: 'var(--font-primary)', lineHeight: 1.1 }}>{headline}</h2>
          <p style={{ fontSize: '1.2rem', color: 'var(--brand-neutral)', lineHeight: 1.6, fontFamily: 'var(--font-secondary)' }}>{subline}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} style={{
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 24, padding: '2.5rem',
          backdropFilter: 'blur(20px)', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', position: 'relative', overflow: 'hidden'
        }}>
          {/* Subtle glow behind form */}
          <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle at 50% 0%, var(--brand-primary) 0%, transparent 60%)', opacity: 0.05, pointerEvents: 'none' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--brand-neutral)', fontWeight: 600 }}>Name</label>
                <input type="text" placeholder="John Doe" style={{ width: '100%', padding: '14px 16px', background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 12, color: '#fff', outline: 'none', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = 'var(--brand-primary)'} onBlur={e => e.target.style.borderColor = '#1a1a1a'} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--brand-neutral)', fontWeight: 600 }}>Email</label>
                <input type="email" placeholder="john@company.com" style={{ width: '100%', padding: '14px 16px', background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 12, color: '#fff', outline: 'none', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = 'var(--brand-primary)'} onBlur={e => e.target.style.borderColor = '#1a1a1a'} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--brand-neutral)', fontWeight: 600 }}>Message</label>
              <textarea rows={4} placeholder="How can we help?" style={{ width: '100%', padding: '14px 16px', background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: 12, color: '#fff', outline: 'none', resize: 'vertical', transition: 'border 0.3s' }} onFocus={e => e.target.style.borderColor = 'var(--brand-primary)'} onBlur={e => e.target.style.borderColor = '#1a1a1a'} />
            </div>
            <button style={{
              width: '100%', padding: '16px', borderRadius: 12, background: 'var(--brand-primary)', color: '#fff', border: 'none', fontSize: '1rem', fontWeight: 800, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: '1rem', boxShadow: '0 10px 30px -10px var(--brand-primary)', transition: 'all 0.2s'
            }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <Send size={18} /> Transmit Request
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
