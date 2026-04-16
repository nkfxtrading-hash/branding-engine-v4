/**
 * Component Library Page — Premium React Components with AI Chat
 * Browse, search, preview, and deploy components to Website Builder.
 */
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, Search, Bot, Send, Copy, Check, Eye, ChevronDown,
  Sparkles, X, ArrowRight, Code2, Palette,
} from 'lucide-react';
import { COMPONENT_REGISTRY, CATEGORY_META, searchComponents } from '../data/libraryRegistry';
import { useFunnelStore } from '../store/useFunnelStore';
import { getClients } from '../services/storage';
import type { BrandingData, Client } from '../types/branding';
import type { ComponentCategory, LibraryComponent } from '../types/funnelTypes';

import { HeroAurora } from '../components/library/HeroAurora';
import { BentoGridAnimated } from '../components/library/BentoGridAnimated';
import { MarqueeTrust } from '../components/library/MarqueeTrust';
import { PricingAnimated } from '../components/library/PricingAnimated';
import { ContactTerminal } from '../components/library/ContactTerminal';
import { FAQAccordion } from '../components/library/FAQAccordion';
import { FooterPremium } from '../components/library/FooterPremium';
import { defaultMap as ExtendedMap } from '../components/library/ExtendedComponents';

const COMPONENT_MAP: Record<string, React.FC<{ branding: BrandingData; content?: any }>> = {
  'hero-aurora': HeroAurora,
  'bento-grid': BentoGridAnimated,
  'marquee-trust': MarqueeTrust,
  'pricing-animated': PricingAnimated,
  'contact-terminal': ContactTerminal,
  'faq-accordion': FAQAccordion,
  'footer-premium': FooterPremium,
  ...ExtendedMap, // Spread all extended components (HeroVideo, BentoGrid, Tickers, etc.)
};

const DEFAULT_BRANDING: BrandingData = {
  colors: [
    { name: 'Primary', hex: '#8B5CF6', role: 'primary' },
    { name: 'Secondary', hex: '#6366f1', role: 'secondary' },
    { name: 'Accent', hex: '#F59E0B', role: 'accent' },
    { name: 'Neutral', hex: '#9CA3AF', role: 'neutral' },
    { name: 'Background', hex: '#0f0e17', role: 'background' },
  ],
  typography: { primary: 'Inter', secondary: 'Inter', reasoning: 'Clean modern font' },
  brandVoice: { adjectives: ['Modern'], tone: 'Professional', doList: [], dontList: [] },
  taglines: ['Digitale Exzellenz'],
  logoPrompt: '',
  brandPersonality: 'Premium & Modern',
};

interface ChatMsg {
  role: 'user' | 'ai';
  text: string;
  components?: LibraryComponent[];
}

export const ComponentLibrary: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<ComponentCategory | 'all'>('all');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const clients = getClients() as Client[];
  const brandedClients = clients.filter((c: Client) => c.brandingData);
  const [selectedClientId, setSelectedClientId] = useState<string>(brandedClients[0]?.id || '');
  const activeBranding: BrandingData = brandedClients.find((c: Client) => c.id === selectedClientId)?.brandingData || DEFAULT_BRANDING;

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([
    { role: 'ai', text: 'Hey! 👋 Beschreib mir was du brauchst und ich suche die passenden Komponenten raus.' },
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  const filtered = useMemo(() => {
    let results = COMPONENT_REGISTRY;
    if (search) results = searchComponents(search);
    if (filterCat !== 'all') results = results.filter(c => c.category === filterCat);
    return results;
  }, [search, filterCat]);

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);

    setTimeout(() => {
      const found = searchComponents(userMsg);
      if (found.length > 0) {
        setChatMessages(prev => [...prev, {
          role: 'ai',
          text: `Ich habe ${found.length} passendes Elemente gefunden:`,
          components: found,
        }]);
      } else {
        setChatMessages(prev => [...prev, {
          role: 'ai',
          text: `Hmm, für "${userMsg}" habe ich nichts Passendes gefunden.`,
        }]);
      }
    }, 600);
  };

  const handleCopy = (comp: LibraryComponent) => {
    const code = `import { ${comp.name.replace(/\s+/g, '')} } from './components/library/${comp.name.replace(/\s+/g, '')}';\n\n<${comp.name.replace(/\s+/g, '')} branding={brandingData} />`;
    navigator.clipboard.writeText(code);
    setCopiedId(comp.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const categories = Object.entries(CATEGORY_META).filter(([id]) =>
    COMPONENT_REGISTRY.some(c => c.category === id)
  );

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Medientrupp Assets</p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={22} color="var(--accent)" /> Component Library
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {brandedClients.length > 0 && (
            <select
              className="form-select"
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
              style={{ width: 180, height: 38 }}
            >
              <option value="">Standard Branding</option>
              {brandedClients.map((c: Client) => (
                <option key={c.id} value={c.id}>🎨 {c.clientInfo.name}</option>
              ))}
            </select>
          )}
          <button className="btn-primary" onClick={() => setChatOpen(!chatOpen)}>
            <Bot size={15} /> AI Suche
          </button>
        </div>
      </div>

      <div className="page-content" style={{ display: 'flex', gap: '1rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 200px' }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
              <input className="form-input" placeholder="Komponente suchen..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 38 }} />
            </div>
            <select className="form-select" value={filterCat} onChange={e => setFilterCat(e.target.value as any)} style={{ width: 140, height: 38 }}>
              <option value="all">Alle Kategorien</option>
              {categories.map(([id, meta]) => (
                <option key={id} value={id}>{meta.icon} {meta.label}</option>
              ))}
            </select>
          </div>

          <div className="glass-panel" style={{ padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Palette size={14} color="var(--accent)" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)' }}>Vorschau-Branding:</span>
            {activeBranding.colors.map(c => (
              <div key={c.role} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 12, height: 12, borderRadius: 4, background: c.hex, border: '1px solid rgba(255,255,255,0.1)' }} />
                <span style={{ fontSize: '0.6rem', color: 'var(--text-3)', fontWeight: 600 }}>{c.role}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
            {filtered.map((comp, i) => {
              const catMeta = CATEGORY_META[comp.category];
              const PreviewComp = COMPONENT_MAP[comp.id];
              return (
                <motion.div
                  key={comp.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="glass-panel"
                  style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  <div
                    style={{
                      height: 160, overflow: 'hidden', position: 'relative',
                      background: '#0a0914', cursor: 'pointer', borderBottom: '1px solid var(--border-1)'
                    }}
                    onClick={() => setPreviewId(comp.id)}
                  >
                    {PreviewComp ? (
                      <div style={{ transform: 'scale(0.3)', transformOrigin: 'top left', width: '333.33%', height: '333.33%', pointerEvents: 'none' }}>
                        <PreviewComp branding={activeBranding} />
                      </div>
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333' }}>
                        <Code2 size={40} opacity={0.1} />
                      </div>
                    )}
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 70%, #000)' }} />
                    <div style={{
                      position: 'absolute', top: 10, left: 10,
                      background: 'rgba(0,0,0,0.8)', border: `1px solid ${catMeta.color}40`,
                      borderRadius: 6, padding: '2px 8px', fontSize: '0.6rem',
                      fontWeight: 700, color: catMeta.color, display: 'flex', alignItems: 'center', gap: 4
                    }}>
                      {catMeta.icon} {catMeta.label}
                    </div>
                  </div>

                  <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.4rem' }}>{comp.name}</h3>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-2)', lineHeight: 1.5, marginBottom: '1rem', flex: 1 }}>
                      {comp.description}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn-secondary" style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => handleCopy(comp)}>
                        {copiedId === comp.id ? <><Check size={12} /> Kopiert</> : <><Copy size={12} /> Code</>}
                      </button>
                      <button className="btn-primary" style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => setPreviewId(comp.id)}>
                        <Eye size={12} /> Preview
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 340, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="glass-panel"
              style={{
                flexShrink: 0, display: 'flex', flexDirection: 'column',
                overflow: 'hidden', height: 'calc(100vh - 180px)',
                position: 'sticky', top: 0, background: '#0d0d0d'
              }}
            >
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={16} color="var(--accent)" />
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>AI Component Search</span>
                </div>
                <button className="btn-ghost" onClick={() => setChatOpen(false)} style={{ padding: '0.25rem' }}>
                  <X size={14} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {chatMessages.map((msg, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '90%', padding: '0.75rem 1rem', borderRadius: 12,
                      background: msg.role === 'user' ? 'var(--accent)' : 'rgba(255,255,255,0.05)',
                      color: msg.role === 'user' ? '#fff' : 'var(--text-1)',
                      fontSize: '0.8rem',
                    }}>
                      {msg.text}
                      {msg.components && (
                        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                          {msg.components.map(c => (
                            <div key={c.id} onClick={() => setPreviewId(c.id)} style={{ padding: '0.5rem', borderRadius: 8, background: 'rgba(255,255,255,0.05)', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                               <ArrowRight size={10} color="var(--accent)" /> {c.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={e => { e.preventDefault(); handleChatSend(); }} style={{ padding: '0.75rem', borderTop: '1px solid var(--border-1)' }}>
                <input
                  className="form-input"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  placeholder="Beschreibe was du suchst..."
                  style={{ fontSize: '0.8rem' }}
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {previewId && COMPONENT_MAP[previewId] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(10px)', display: 'flex', flexDirection: 'column' }}
            onClick={() => setPreviewId(null)}
          >
            <div style={{ padding: '1rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Eye size={18} color="var(--accent)" />
                  <span style={{ fontWeight: 700 }}>{COMPONENT_REGISTRY.find(c => c.id === previewId)?.name}</span>
               </div>
               <button className="btn-ghost" onClick={() => setPreviewId(null)}><X size={20} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
               {React.createElement(COMPONENT_MAP[previewId] as any, { branding: activeBranding })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
