import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LayoutTemplate, FolderTree, Brush } from 'lucide-react';

interface AutomationsProps {
  onNext: (automations: string[]) => void;
  onBack: () => void;
}

export const Step3Automations: React.FC<AutomationsProps> = ({ onNext, onBack }) => {
  const [selected, setSelected] = useState<string[]>(['framer']);

  const toggle = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const automations = [
    {
      id: 'framer',
      title: 'Framer Website generieren',
      desc: 'Erstellt automatisch ein neues Website-Projekt im Framer Account',
      icon: LayoutTemplate,
      color: '#00A8FF'
    },
    {
      id: 'drive',
      title: 'Google Drive Ordner',
      desc: 'Legt die PDF Brand Guides sofort strukturiert im Drive ab',
      icon: FolderTree,
      color: '#0F9D58'
    },
    {
      id: 'figma',
      title: 'Figma Social Media Asset',
      desc: 'Erzeugt ein Figma Template für Instagram & LinkedIn mit Branding-Tokens',
      icon: Brush,
      color: '#F24E1E'
    }
  ];

  return (
    <div className="wizard-step-content glass-panel" style={{ padding: '2.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h2 className="heading-xl" style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Automatisierungen (Make/MCP)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Wähle aus, welche Befehle wir dem MCP Agenten in Make.com mitgeben sollen.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '1rem', marginBottom: '3rem' }}>
        {automations.map(auto => {
          const isSelected = selected.includes(auto.id);
          const Icon = auto.icon;
          return (
            <motion.div
              key={auto.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => toggle(auto.id)}
              style={{
                cursor: 'pointer',
                display: 'grid',
                gridTemplateColumns: '48px 1fr auto',
                alignItems: 'center',
                gap: '1.5rem',
                padding: '1.25rem',
                borderRadius: '12px',
                background: isSelected ? `rgba(111,78,124, 0.15)` : 'rgba(255,255,255,0.02)',
                border: `1px solid ${isSelected ? 'var(--lilac-500)' : 'var(--glass-border)'}`,
                transition: 'all 0.2s',
              }}
            >
              <div style={{ 
                width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: `rgba(255,255,255,0.05)`, color: auto.color
              }}>
                <Icon size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 500, color: 'var(--text-primary)' }}>{auto.title}</h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{auto.desc}</p>
              </div>
              <div style={{ 
                width: 24, height: 24, borderRadius: '50%', border: `2px solid ${isSelected ? 'var(--lilac-500)' : 'var(--glass-border)'}`,
                background: isSelected ? 'var(--lilac-500)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {isSelected && <svg viewBox="0 0 24 24" width="14" height="14" stroke="black" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button className="btn-ghost" onClick={onBack}>Zurück</button>
        <button className="btn-primary" onClick={() => onNext(selected)}>
          Webhooks feuern <ArrowRight size={16} style={{ marginLeft: 4 }} />
        </button>
      </div>
    </div>
  );
};
