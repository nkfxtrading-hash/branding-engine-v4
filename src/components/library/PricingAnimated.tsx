import React from 'react';
import { motion } from 'framer-motion';
import { BrandingData } from '../../types/branding';
import { Check } from 'lucide-react';

interface PricingAnimatedProps {
  branding: BrandingData;
  content?: any;
  styles?: any;
}

export const PricingAnimated: React.FC<PricingAnimatedProps> = ({ branding, content, styles = {} }) => {
  const headline = content?.headline || 'Klartext Pricing.';
  const subline = content?.subline || 'Keine versteckten Kosten. Skaliert mit deinem Erfolg.';
  const align = styles.textAlign || 'center';

  const plans = [
    { name: 'Starter', price: '€49', period: '/mo', desc: 'Perfekt für junge Startups.', features: ['1 User', 'Basic Analytics', 'Community Support'] },
    { name: 'Pro', price: '€199', period: '/mo', desc: 'Die Power-Plattform.', features: ['10 Users', 'Advanced Analytics', '24/7 Priority Support', 'Custom Domain'], popular: true },
    { name: 'Enterprise', price: 'Custom', period: '', desc: 'Grenzenlose Skalierung.', features: ['Unlimited Users', 'Dedicated Success Manager', 'SLA', 'On-Premise Option'] }
  ];

  return (
    <section style={{
      width: '100%', padding: styles.padding || '6rem 2rem', margin: styles.margin || '0',
      backgroundColor: 'var(--brand-background)', color: '#fff', textAlign: align as any
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', fontWeight: 900, marginBottom: '1rem', fontFamily: 'var(--font-primary)' }}>{headline}</h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--brand-neutral)', marginBottom: '4rem', maxWidth: 600, margin: align === 'center' ? '0 auto 4rem' : '0 0 4rem', fontFamily: 'var(--font-secondary)' }}>{subline}</p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'center' }}>
          {plans.map((plan, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              whileHover={{ y: -10, scale: 1.02 }}
              style={{
                background: plan.popular ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
                border: plan.popular ? '1px solid var(--brand-primary)' : '1px solid rgba(255,255,255,0.08)',
                borderRadius: 24, padding: '3rem 2rem',
                position: 'relative', overflow: 'hidden',
                backdropFilter: 'blur(10px)',
                boxShadow: plan.popular ? '0 20px 40px rgba(139,92,246,0.1)' : 'none',
                transform: plan.popular ? 'scale(1.05)' : 'scale(1)',
                zIndex: plan.popular ? 10 : 1
              }}>
              {plan.popular && (
                <div style={{ position: 'absolute', top: 0, width: '100%', left: 0, background: 'var(--brand-primary)', color: '#fff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', padding: '6px 0', textAlign: 'center', letterSpacing: '0.1em' }}>
                  Most Popular
                </div>
              )}
              <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', marginTop: plan.popular ? '1.5rem' : 0, fontFamily: 'var(--font-primary)' }}>{plan.name}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--brand-neutral)', marginBottom: '2rem', height: 40, fontFamily: 'var(--font-secondary)' }}>{plan.desc}</p>
              
              <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <span style={{ fontSize: '3rem', fontWeight: 900, fontFamily: 'var(--font-primary)' }}>{plan.price}</span>
                <span style={{ fontSize: '1rem', color: 'var(--brand-neutral)' }}>{plan.period}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '3rem' }}>
                {plan.features.map((f, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.95rem', color: '#e5e5e5' }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Check size={12} color="var(--brand-primary)" />
                    </div>
                    {f}
                  </div>
                ))}
              </div>

              <button style={{
                width: '100%', padding: '14px', borderRadius: 12,
                background: plan.popular ? 'var(--brand-primary)' : 'rgba(255,255,255,0.05)',
                color: '#fff', border: 'none', fontSize: '1rem', fontWeight: 800, cursor: 'pointer',
                transition: 'all 0.2s',
              }} onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.2)'} onMouseLeave={e => e.currentTarget.style.filter = 'none'}>
                Get Started
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
