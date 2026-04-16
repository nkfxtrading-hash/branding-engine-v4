import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandingData } from '../../types/branding';
import { ChevronDown } from 'lucide-react';

interface FAQAccordionProps {
  branding: BrandingData;
  content?: any;
  styles?: any;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({ branding, content, styles = {} }) => {
  const headline = content?.headline || 'Häufig gestellte Fragen';
  const align = styles.textAlign || 'center';

  const faqs = [
    { q: 'Wie lange dauert ein Projekt?', a: 'Unsere Standard-Websites mit dem neuen Hub-Workflow sind in der Regel innerhalb von 2 Wochen live. Bei komplexeren Anforderungen erstellen wir einen genauen Milestone-Plan.' },
    { q: 'Gehört die Website danach mir?', a: 'Zu 100%. Du erhältst den kompletten Source Code (React/Tailwind) und alle Rechte. Kein Lock-in, keine versteckten monatlichen Lizenzkosten unsererseits.' },
    { q: 'Kann ich die Inhalte selbst anpassen?', a: 'Ja, wir können die Seite nahtlos an dein bevorzugtes Headless CMS (wie Sanity oder Storyblok) anbinden, damit dein Team redaktionelle Änderungen selbst vornehmen kann.' }
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section style={{
      width: '100%', padding: styles.padding || '6rem 2rem', margin: styles.margin || '0',
      backgroundColor: 'var(--brand-background)', color: '#fff', textAlign: align as any
    }}>
      <div style={{ maxWidth: 800, margin: align === 'center' ? '0 auto' : '0' }}>
        <h2 style={{ fontSize: 'clamp(2rem, 3vw, 2.5rem)', fontWeight: 900, marginBottom: '3rem', fontFamily: 'var(--font-primary)' }}>{headline}</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} style={{
                background: isOpen ? 'rgba(255,255,255,0.03)' : 'transparent',
                border: '1px solid', borderColor: isOpen ? 'var(--brand-primary)' : 'rgba(255,255,255,0.1)',
                borderRadius: 16, overflow: 'hidden', transition: 'all 0.3s'
              }}>
                <button onClick={() => setOpenIndex(isOpen ? null : i)} style={{
                  width: '100%', padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'none', border: 'none', color: '#fff', cursor: 'pointer', textAlign: 'left',
                  fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-primary)'
                }}>
                  {faq.q}
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={20} color={isOpen ? 'var(--brand-primary)' : '#a3a3a3'} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} style={{ overflow: 'hidden' }}>
                      <div style={{ padding: '0 1.5rem 1.5rem', color: 'var(--brand-neutral)', lineHeight: 1.6, fontSize: '0.95rem', fontFamily: 'var(--font-secondary)' }}>
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
