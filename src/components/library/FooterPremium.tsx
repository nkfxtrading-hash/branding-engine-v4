import React from 'react';
import { BrandingData } from '../../types/branding';
import { Globe, MessageSquare, Mail } from 'lucide-react';

interface FooterPremiumProps {
  branding: BrandingData;
  content?: any;
  styles?: any;
}

export const FooterPremium: React.FC<FooterPremiumProps> = ({ branding, content, styles = {} }) => {
  const companyName = content?.companyName || 'Endlevel Agency';
  const tagline = content?.tagline || 'Wir bauen die Zukunft des Webs.';
  
  return (
    <footer style={{
      width: '100%', padding: styles.padding || '4rem 2rem 2rem', margin: styles.margin || '0',
      backgroundColor: 'var(--brand-background)', color: '#fff',
      borderTop: '1px solid rgba(255,255,255,0.05)'
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', marginBottom: '4rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-primary)' }}>{companyName}</h3>
            <p style={{ color: 'var(--brand-neutral)', fontSize: '0.95rem', lineHeight: 1.6, fontFamily: 'var(--font-secondary)' }}>{tagline}</p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <MessageSquare size={20} color="var(--brand-neutral)" style={{ cursor: 'pointer' }} />
              <Globe size={20} color="var(--brand-neutral)" style={{ cursor: 'pointer' }} />
              <Mail size={20} color="var(--brand-neutral)" style={{ cursor: 'pointer' }} />
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem', fontFamily: 'var(--font-primary)' }}>Services</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem', color: 'var(--brand-neutral)', fontSize: '0.9rem' }}>
              <li style={{ cursor: 'pointer' }}>Web Design</li>
              <li style={{ cursor: 'pointer' }}>App Development</li>
              <li style={{ cursor: 'pointer' }}>Branding</li>
              <li style={{ cursor: 'pointer' }}>Performance Marketing</li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem', fontFamily: 'var(--font-primary)' }}>Company</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem', color: 'var(--brand-neutral)', fontSize: '0.9rem' }}>
              <li style={{ cursor: 'pointer' }}>About Us</li>
              <li style={{ cursor: 'pointer' }}>Careers</li>
              <li style={{ cursor: 'pointer' }}>Blog</li>
              <li style={{ cursor: 'pointer' }}>Contact</li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem', fontFamily: 'var(--font-primary)' }}>Legal</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem', color: 'var(--brand-neutral)', fontSize: '0.9rem' }}>
              <li style={{ cursor: 'pointer' }}>Privacy Policy</li>
              <li style={{ cursor: 'pointer' }}>Terms of Service</li>
              <li style={{ cursor: 'pointer' }}>Impressum</li>
            </ul>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem', color: 'var(--brand-neutral)' }}>
          <p>© {new Date().getFullYear()} {companyName}. All rights reserved.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Powered by <span style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>Creation God OS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
