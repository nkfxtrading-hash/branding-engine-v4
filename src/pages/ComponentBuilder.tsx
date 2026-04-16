import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Layers, Code2, Plus, Save, Eye, Palette, Trash2, Smartphone, Monitor, CheckCircle
} from 'lucide-react';
import { getClients, createSnippet } from '../services/storage';
import { COMPONENT_REGISTRY, CATEGORY_META } from '../data/libraryRegistry';
import type { Client, BrandingData } from '../types/branding';
import { FormGroup } from '../components/ui/FormGroup';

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

const DEFAULT_HTML = `<div class="p-12 text-center bg-gray-900 border-2 border-dashed border-gray-700 rounded-2xl">
  <h2 class="text-3xl font-bold text-white mb-4" style="color: var(--primary);">
    Custom Component
  </h2>
  <p class="text-gray-400 mb-6">
    Bauen Sie hier Ihre eigene Komponente mit Tailwind CSS und HTML. 
    Nutzen Sie CSS Variablen wie <code class="text-xs bg-gray-800 px-1 py-0.5 rounded text-gray-300">var(--primary)</code> 
    für automatische Branding-Anpassung.
  </p>
  <button class="px-6 py-3 font-bold rounded-xl text-white transition-all transform hover:scale-105 active:scale-95 shadow-lg" style="background: var(--accent); font-family: var(--font-primary);">
    Aktion ausführen
  </button>
</div>`;

interface ComponentBuilderProps {
  onNavigate?: (page: any) => void;
}

export const ComponentBuilder: React.FC<ComponentBuilderProps> = ({ onNavigate }) => {
  const clients = getClients() as Client[];
  const brandedClients = clients.filter(c => c.brandingData);
  const [selectedClientId, setSelectedClientId] = useState<string>(brandedClients[0]?.id || '');
  const activeBranding: BrandingData = brandedClients.find(c => c.id === selectedClientId)?.brandingData || DEFAULT_BRANDING;

  const [name, setName] = useState('New Custom Component');
  const [category, setCategory] = useState<string>(Object.keys(CATEGORY_META)[0]);
  const [htmlCode, setHtmlCode] = useState(DEFAULT_HTML);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [saved, setSaved] = useState(false);

  // Generate CSS Variables script to inject branding into preview
  const getBrandingStyles = () => {
    return activeBranding.colors.map(c => `--${c.role}: ${c.hex};`).join(' ') +
           `--font-primary: "${activeBranding.typography.primary}", sans-serif;` +
           `--font-secondary: "${activeBranding.typography.secondary}", sans-serif;`;
  };

  const handleSave = () => {
    // Save to Code Vault
    const snippetId = Math.random().toString(36).substring(7);

    // Save as React Component string for CodeVault
    const reactSnippet = `// ${name} (Custom Built)
// Use in Website Builder
import React from 'react';

export const ${name.replace(/\s+/g, '')} = ({ branding }) => {
  return (
    <section className="w-full relative" dangerouslySetInnerHTML={{ __html: \`${htmlCode.replace(/`/g, '\\`')}\` }} />
  );
};`;

    createSnippet({
      title: name,
      language: 'tsx',
      category: 'component',
      description: 'Zusatzkomponente aus dem Component Builder.',
      content: reactSnippet,
      tags: ['custom', category],
      author: 'Medientrupp OS',
      authorId: 'system',
      isPublic: true,
    });

    // Save strictly to local storage so WebsiteBuilder can pick it up
    const customCompsRaw = localStorage.getItem('mt_custom_components');
    const customComps = customCompsRaw ? JSON.parse(customCompsRaw) : [];
    customComps.push({
      id: "custom-" + snippetId,
      name,
      category,
      htmlCode,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('mt_custom_components', JSON.stringify(customComps));

    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      if (onNavigate) {
        onNavigate('component-library');
      }
    }, 1000);
  };

  const insertVariable = (variable: string) => {
    const newVal = htmlCode + "\\n<style=\"color: var(--" + variable + ");\">";
    // In a real editor we would insert at cursor. For now, simple append or the user just reads it.
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: '#0a0a0a', borderTopLeftRadius: 16 }}>
      {/* ── IDE HEADER ── */}
      <div style={{ flexShrink: 0, padding: '1rem 1.5rem', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: '#141414', padding: '0.5rem', borderRadius: 8, border: '1px solid #262626' }}>
            <Code2 size={20} color="#38bdf8" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600, color: '#e5e5e5' }}>React Component Builder</h1>
            <div style={{ fontSize: '0.75rem', color: '#737373', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 2 }}>
              <span>High-End Framework Editor</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {brandedClients.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Palette size={14} color="#737373" />
              <select
                className="form-select"
                value={selectedClientId}
                onChange={e => setSelectedClientId(e.target.value)}
                style={{ width: 180, height: 32, fontSize: '0.75rem', background: '#141414', borderColor: '#262626', color: '#e5e5e5' }}
              >
                <option value="">Standard Branding</option>
                {brandedClients.map((c: Client) => (
                  <option key={c.id} value={c.id}>{c.clientInfo?.name}</option>
                ))}
              </select>
            </div>
          )}
          
          <div style={{ width: 1, height: 24, background: '#1a1a1a' }} />
          
          <button 
            style={{
              background: saved ? '#10B981' : '#38bdf8', color: '#000', border: 'none',
              padding: '0.5rem 1rem', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer',
              transition: 'background 0.3s'
            }}
            onClick={handleSave} 
            disabled={saved}
          >
            {saved ? <><CheckCircle size={14} /> Gespeichert</> : <><Save size={14} /> To Vault & Library</>}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        
        {/* ── LEFT PANE: IDE EDITOR ── */}
        <div style={{ flex: 1, borderRight: '1px solid #1a1a1a', display: 'flex', flexDirection: 'column' }}>
          {/* File Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #1a1a1a', background: '#050505', padding: '0 1rem' }}>
            <div style={{ padding: '0.75rem 1rem', fontSize: '0.75rem', color: '#38bdf8', borderBottom: '2px solid #38bdf8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Code2 size={12} /> {name.replace(/\s+/g, '')}.tsx
            </div>
          </div>
          
          {/* Meta & Category */}
          <div style={{ padding: '1rem', borderBottom: '1px solid #1a1a1a', background: '#0a0a0a', display: 'flex', gap: '1rem' }}>
            <input 
              style={{ flex: 1, background: '#141414', border: '1px solid #262626', color: '#e5e5e5', padding: '0.5rem 0.75rem', borderRadius: 4, fontSize: '0.85rem' }}
              value={name} onChange={e => setName(e.target.value)} placeholder="Component Name..."
            />
            <select 
              style={{ width: 150, background: '#141414', border: '1px solid #262626', color: '#e5e5e5', padding: '0.5rem 0.75rem', borderRadius: 4, fontSize: '0.85rem' }}
              value={category} onChange={e => setCategory(e.target.value)}
            >
              {Object.entries(CATEGORY_META).map(([key, meta]) => (
                <option key={key} value={key}>{meta.label}</option>
              ))}
            </select>
          </div>

          {/* Editor Area */}
          <textarea
            value={htmlCode}
            onChange={e => setHtmlCode(e.target.value)}
            style={{ 
              flex: 1, width: '100%', background: '#000000', color: '#38bdf8', 
              fontFamily: '"Fira Code", monospace', padding: '1.5rem', fontSize: '0.85rem',
              border: 'none', resize: 'none', outline: 'none', lineHeight: 1.6
            }}
            spellCheck={false}
          />

          {/* Status Bar */}
          <div style={{ padding: '0.5rem 1rem', background: '#050505', borderTop: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', color: '#525252', fontSize: '0.7rem' }}>
            <div>HTML / Tailwind Enabled</div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <span>CSS Vars Injected: {activeBranding.colors.length + 2}</span>
              <span>UTF-8</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANE: LIVE PREVIEW ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#e5e7eb' }}>
          <div style={{ padding: '0.75rem 1rem', background: '#fff', borderBottom: '1px solid #d4d4d8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.8rem', color: '#18181b' }}>
              <Eye size={14} color="#38bdf8" /> Live DOM Render
            </div>
            <div style={{ display: 'flex', gap: '0.25rem', background: '#f4f4f5', padding: 3, borderRadius: 6, border: '1px solid #e4e4e7' }}>
              <button 
                onClick={() => setPreviewMode('desktop')}
                style={{ padding: '0.25rem 0.5rem', borderRadius: 4, background: previewMode === 'desktop' ? '#fff' : 'transparent', color: previewMode === 'desktop' ? '#000' : '#71717a', border: 'none', cursor: 'pointer', boxShadow: previewMode === 'desktop' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none' }}
              >
                <Monitor size={14} />
              </button>
              <button 
                onClick={() => setPreviewMode('mobile')}
                style={{ padding: '0.25rem 0.5rem', borderRadius: 4, background: previewMode === 'mobile' ? '#fff' : 'transparent', color: previewMode === 'mobile' ? '#000' : '#71717a', border: 'none', cursor: 'pointer', boxShadow: previewMode === 'mobile' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none' }}
              >
                <Smartphone size={14} />
              </button>
            </div>
          </div>
          
          <div style={{ flex: 1, overflow: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: previewMode === 'mobile' ? '2rem' : 0, transition: 'padding 0.3s' }}>
            <div 
              style={{ 
                width: previewMode === 'mobile' ? 375 : '100%',
                minHeight: previewMode === 'mobile' ? 667 : '100%',
                background: '#fff',
                boxShadow: previewMode === 'mobile' ? '0 25px 50px -12px rgba(0,0,0,0.25)' : 'none',
                borderRadius: previewMode === 'mobile' ? 40 : 0,
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                border: previewMode === 'mobile' ? '12px solid #18181b' : 'none',
              }}
            >
              <div 
                style={activeBranding.colors.reduce((acc, c) => ({ ...acc, ["--" + c.role]: c.hex }), { 
                  '--font-primary': activeBranding.typography.primary + ", sans-serif",
                  '--font-secondary': activeBranding.typography.secondary + ", sans-serif"
                } as any)}
              >
                <div 
                  dangerouslySetInnerHTML={{ __html: htmlCode }} 
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
