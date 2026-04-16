/**
 * ═══════════════════════════════════════════════════════════════
 *  CREATION GOD v3 — Apple-Style Step Flow
 *  Step 1: Projekt beschreiben (AI Deal)
 *  Step 2: Branding prüfen & anpassen
 *  Step 3: Template wählen → Live Canvas + Inline Editing
 *  Step 4: Export → Paket in "Fertig"
 * ═══════════════════════════════════════════════════════════════
 */
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Plus, Trash2, ChevronUp, ChevronDown,
  Sparkles, Download, Check, X, Layers, Monitor, Smartphone, RefreshCw,
  Search, Edit3, Copy, Image, Package, Loader2, Wifi, WifiOff,
  FileCode, ChevronRight, ChevronLeft, ArrowRight, Palette, Type, Eye,
  CheckCircle, Globe, Wand2,
} from 'lucide-react';
import { COMPONENT_REGISTRY, CATEGORY_META } from '../data/libraryRegistry';
import { buildExportFromDOM, downloadFile } from '../services/exportService';
import { useFunnelStore } from '../store/useFunnelStore';
import { useDeliverableStore, Deliverable } from '../store/useDeliverableStore';
import { fetchHtml, runClientAudit } from './Analytics';
import type { PipelineAuditResult } from '../types/funnelTypes';
import type { BrandingData, Client, ClientInfo } from '../types/branding';
import { generateBrandingData } from '../services/gemini';
import { exportBrandkit } from '../services/brandkitExporter';

import { HeroAurora } from '../components/library/HeroAurora';
import { BentoGridAnimated } from '../components/library/BentoGridAnimated';
import { MarqueeTrust } from '../components/library/MarqueeTrust';
import { PricingAnimated } from '../components/library/PricingAnimated';
import { ContactTerminal } from '../components/library/ContactTerminal';
import { FAQAccordion } from '../components/library/FAQAccordion';
import { FooterPremium } from '../components/library/FooterPremium';
import { defaultMap as ExtendedMap } from '../components/library/ExtendedComponents';

/* ── Component Map ── */
const COMP_MAP: Record<string, React.FC<{ branding: BrandingData; content?: any; styles?: any }>> = {
  'hero-aurora': HeroAurora,
  'bento-grid': BentoGridAnimated,
  'marquee-trust': MarqueeTrust,
  'pricing-animated': PricingAnimated,
  'contact-terminal': ContactTerminal,
  'faq-accordion': FAQAccordion,
  'footer-premium': FooterPremium,
  ...ExtendedMap,
};

const DEFAULT_BRANDING: BrandingData = {
  colors: [
    { name: 'Primary', hex: '#8B5CF6', role: 'primary' },
    { name: 'Secondary', hex: '#6366f1', role: 'secondary' },
    { name: 'Accent', hex: '#F59E0B', role: 'accent' },
    { name: 'Neutral', hex: '#9CA3AF', role: 'neutral' },
    { name: 'Background', hex: '#0f0e17', role: 'background' },
  ],
  typography: { primary: 'Inter', secondary: 'Inter', reasoning: 'Clean' },
  brandVoice: { adjectives: ['Modern'], tone: 'Professional', doList: [], dontList: [] },
  taglines: ['Digitale Exzellenz'], logoPrompt: '', brandPersonality: 'Premium & Modern',
};

/* ── Section ── */
interface BuilderSection {
  id: string;
  componentId: string;
  order: number;
  content: Record<string, any>;
  styles: Record<string, any>; // GrapesJS visual styling approach
}

/* ── Templates ── */
interface PageTemplate {
  id: string; name: string; description: string; icon: string;
  sections: { componentId: string; content: Record<string, any> }[];
}

const PAGE_TEMPLATES: PageTemplate[] = [
  {
    id: 'agency-landing', name: '2030 Agency Landing', icon: '🚀',
    description: 'Hero Aurora, Animated Grid & Infinite Marquee.',
    sections: [
      { componentId: 'hero-aurora', content: { headline: 'Wir bauen digitale Marken.', subline: 'Full-Service Agentur für Webdesign, Branding & Performance Marketing.', cta1: 'Projekt starten', cta2: 'Portfolio ansehen' } },
      { componentId: 'marquee-trust', content: { headline: 'Trusted by the Best' } },
      { componentId: 'bento-grid', content: { headline: 'Unsere Expertise', subline: 'Alles aus einer Hand — von Strategie bis Launch.' } },
    ],
  },
  {
    id: 'saas-product', name: 'SaaS Startup', icon: '💎',
    description: 'Endlevel Animated Software-Landingpage.',
    sections: [
      { componentId: 'hero-aurora', content: { headline: 'Die Zukunft Ihres Workflows.', subline: 'Automatisieren, skalieren, dominieren.', cta1: 'Kostenlos testen', cta2: 'Demo ansehen' } },
      { componentId: 'bento-grid', content: { headline: 'Features', subline: 'Alles was Sie brauchen.' } },
      { componentId: 'marquee-trust', content: { headline: 'Integrations' } },
    ],
  }
];

/* ── Content Schema ── */
type FieldType = 'text' | 'textarea' | 'boolean' | 'image' | 'select';
interface FieldDef { label: string; key: string; type: FieldType; options?: {label: string; value: string}[] }
const CONTENT_SCHEMA: Record<string, FieldDef[]> = {
  'hero-aurora': [
    { label: 'Layout', key: 'layout', type: 'select', options: [{label: 'Zentriert', value: 'center'}, {label: 'Split (Bild rechts)', value: 'split'}] },
    { label: 'Headline', key: 'headline', type: 'text' },
    { label: 'Subline', key: 'subline', type: 'textarea' },
    { label: 'CTA Primär', key: 'cta1', type: 'text' },
    { label: 'CTA Sekundär', key: 'cta2', type: 'text' },
  ],
  'bento-grid': [
    { label: 'Headline', key: 'headline', type: 'text' },
    { label: 'Subline', key: 'subline', type: 'textarea' },
  ],
  'marquee-trust': [
    { label: 'Headline', key: 'headline', type: 'text' }
  ],
  'pricing-animated': [
    { label: 'Headline', key: 'headline', type: 'text' },
    { label: 'Subline', key: 'subline', type: 'text' },
  ],
  'contact-terminal': [
    { label: 'Headline', key: 'headline', type: 'text' },
    { label: 'Subline', key: 'subline', type: 'text' },
  ],
  'faq-accordion': [
    { label: 'Headline', key: 'headline', type: 'text' }
  ],
  'footer-premium': [
    { label: 'Firmenname', key: 'companyName', type: 'text' },
    { label: 'Tagline', key: 'tagline', type: 'text' },
  ],
};

/* ── React Code Generator ── */
function generateReactCode(sections: BuilderSection[], branding: BrandingData): string {
  const p = branding.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
  const s = branding.colors.find(c => c.role === 'secondary')?.hex || '#6366f1';
  const a = branding.colors.find(c => c.role === 'accent')?.hex || '#F59E0B';
  const bg = branding.colors.find(c => c.role === 'background')?.hex || '#0f0e17';
  const imports = new Set<string>();
  sections.forEach(sec => {
    const name = COMPONENT_REGISTRY.find(c => c.id === sec.componentId)?.name || sec.componentId;
    imports.add(name.replace(/\s+/g, ''));
  });
  const jsx = sections.map(sec => {
    const compName = (COMPONENT_REGISTRY.find(c => c.id === sec.componentId)?.name || sec.componentId).replace(/\s+/g, '').replace(/-/g, '');
    const contentStr = Object.keys(sec.content).length > 0 ? ` content={${JSON.stringify(sec.content)}}` : '';
    const styleStr = Object.keys(sec.styles || {}).length > 0 ? ` styles={${JSON.stringify(sec.styles)}}` : '';
    return `      <${compName} branding={branding}${contentStr}${styleStr} />`;
  }).join('\n');
  return `// ═══ Generated by Creation God ═══
// Framework: React + Tailwind CSS
// Date: ${new Date().toISOString().split('T')[0]}

import React from 'react';
// ${[...imports].map(n => `import { ${n} } from './components/${n}';`).join('\n// ')}

const branding = {
  colors: [
    { name: 'Primary', hex: '${p}', role: 'primary' },
    { name: 'Secondary', hex: '${s}', role: 'secondary' },
    { name: 'Accent', hex: '${a}', role: 'accent' },
    { name: 'Background', hex: '${bg}', role: 'background' },
  ],
  typography: { primary: '${branding.typography.primary}', secondary: '${branding.typography.secondary}' },
  taglines: ${JSON.stringify(branding.taglines)},
  brandPersonality: '${branding.brandPersonality}',
};

export default function GeneratedPage() {
  return (
    <main>
${jsx}
    </main>
  );
}
`;
}

/* ═══════════════════════════════════════════════════════════════ */
/* ──────────── STEP FLOW TYPE ──────────── */
type Step = 1 | 2 | 3 | 4;
const STEPS: { num: Step; label: string; icon: React.ElementType }[] = [
  { num: 1, label: 'Projekt', icon: Sparkles },
  { num: 2, label: 'Branding', icon: Palette },
  { num: 3, label: 'Website', icon: Layers },
  { num: 4, label: 'Export', icon: Package },
];

/* ═══════════════════════════════════════════════════════════════ */
/*                       CREATION GOD v3                         */
/* ═══════════════════════════════════════════════════════════════ */
export const CreationGod: React.FC = () => {
  const store = useFunnelStore();
  const { pipelines, activePipelineId, supabaseConnected, loadPipelines, createPipeline, setActivePipeline, getActivePipeline, attachBranding, getActivePipelineBranding } = store;
  const { addDeliverable } = useDeliverableStore();

  useEffect(() => { loadPipelines(); }, []);
  const activePipeline = getActivePipeline();
  const pipelineBranding = getActivePipelineBranding();

  /* ── Core State ── */
  const [step, setStep] = useState<Step>(1);
  const [projectPrompt, setProjectPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [sessionBranding, setSessionBranding] = useState<BrandingData>(pipelineBranding || DEFAULT_BRANDING);
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [showLibrary, setShowLibrary] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [exported, setExported] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  
  // Logic Engine State
  const [logicalPrompt, setLogicalPrompt] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleLogicGenerate = () => {
    if(!logicalPrompt.trim()) return;
    setIsComposing(true);
    // PURE LOGIC HEURISTIC ENGINE
    const p = logicalPrompt.toLowerCase();
    let compId = 'hero-aurora';
    let contentParams: any = {};
    
    if (p.includes('preis') || p.includes('pricing') || p.includes('paket')) {
      compId = 'pricing-animated';
      contentParams = { headline: 'Investition', subline: 'Ihre personalisierten Pläne.' };
    } else if (p.includes('kontakt') || p.includes('email') || p.includes('telefon') || p.includes('contact')) {
      compId = 'contact-terminal';
      contentParams = { headline: 'Systeme koppeln', subline: 'Initiieren Sie die Kommunikations-Matrix.' };
    } else if (p.includes('frage') || p.includes('faq') || p.includes('hilfe')) {
      compId = 'faq-accordion';
      contentParams = { headline: 'Wissenstransfer' };
    } else if (p.includes('footer') || p.includes('unten')) {
      compId = 'footer-premium';
      contentParams = { companyName: activePipeline?.name || 'Company', tagline: 'The endlevel experience.' };
    } else if (p.includes('feature') || p.includes('grid') || p.includes('vorteil')) {
      compId = 'bento-grid';
      contentParams = { headline: 'Ihre Vorteile', subline: 'Intelligente Matrix-Struktur.' };
    } else if (p.includes('logo') || p.includes('vertrauen') || p.includes('trust')) {
      compId = 'marquee-trust';
      contentParams = { headline: 'Trusted by Matrix' };
    }

    // Compose Component
    const sec: BuilderSection = { 
      id: Math.random().toString(36).slice(2, 8), 
      componentId: compId, order: sections.length, 
      content: contentParams, 
      styles: { padding: '4rem 2rem', textAlign: 'center' } 
    };
    
    setTimeout(() => {
      setSections(prev => [...prev, sec]);
      setSelectedId(sec.id);
      setLogicalPrompt('');
      setIsComposing(false);
    }, 400); // Simulate processing time
  };

  useEffect(() => { if (pipelineBranding) setSessionBranding(pipelineBranding); }, [pipelineBranding, activePipelineId]);

  const selectedSection = sections.find(s => s.id === selectedId) || null;

  const handleGenerateLogo = async () => {
    setIsGeneratingLogo(true);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('mt_gemini_api_key');
      if (!apiKey) throw new Error('Kein API Key');
      // Using google's IMAGEN 3 integration (built-in)
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: `A minimalist, professional vector company logo for a brand named "${activePipeline?.name || 'My Brand'}". Style: ${sessionBranding.brandPersonality}. Primary color: ${sessionBranding.colors[0]?.hex}. Solid white background, simple, scalable design.` }],
          parameters: { sampleCount: 1, aspectRatio: '1:1' }
        })
      });
      const data = await res.json();
      const b64 = data.predictions?.[0]?.bytesBase64Encoded;
      if (b64) {
        setSessionBranding(prev => ({ ...prev, logoUrl: `data:image/png;base64,${b64}` }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  /* ── Step 1: AI Deal Generation ── */
  const handleGenerate = async () => {
    if (!projectPrompt.trim() || isGenerating) return;
    setIsGenerating(true); setGenStep(0);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('mt_gemini_api_key');
      if (!apiKey) throw new Error('Kein Gemini API-Key.');
      const clientInfo: ClientInfo = {
        name: projectPrompt.split(/[,.\-–]/).map(s => s.trim()).filter(Boolean)[0] || 'Projekt',
        industry: 'Allgemein', description: projectPrompt,
        audience: 'Alle', tone: 50, luxury: 60,
        colorMood: 'Automatisch', logoStyle: 'Modern',
        references: '',
      };
      setGenStep(1);
      const branding = await generateBrandingData(clientInfo, apiKey, (s) => setGenStep(s));
      const pipeline = createPipeline(clientInfo.name);
      attachBranding(pipeline.id, 'magic', branding);
      setActivePipeline(pipeline.id);
      setSessionBranding(branding);
      setGenStep(4);
      setTimeout(() => setStep(2), 600);
    } catch (e: any) { alert('Fehler: ' + e.message); }
    finally { setIsGenerating(false); }
  };

  /* ── Step 3: Template Apply ── */
  const applyTemplate = (tpl: PageTemplate) => {
    const built = tpl.sections.map((s, i) => ({
      id: Math.random().toString(36).slice(2, 8),
      componentId: s.componentId, order: i,
      content: { ...s.content },
      styles: { padding: '4rem 2rem', textAlign: 'center' }
    }));
    setSections(built);
    if (built.length > 0) setSelectedId(built[0].id);
  };

  /* ── Section Handlers ── */
  const addSection = (componentId: string) => {
    const sec: BuilderSection = { 
      id: Math.random().toString(36).slice(2, 8), 
      componentId, order: sections.length, content: {}, 
      styles: { padding: '4rem 2rem', textAlign: 'center' } 
    };
    setSections(prev => [...prev, sec]); setSelectedId(sec.id); setShowLibrary(false);
  };
  const removeSection = (id: string) => { setSections(prev => prev.filter(s => s.id !== id)); if (selectedId === id) setSelectedId(null); };
  const moveSection = (id: string, dir: 'up' | 'down') => {
    setSections(prev => { const idx = prev.findIndex(s => s.id === id); if (idx < 0) return prev; const ni = dir === 'up' ? Math.max(0, idx - 1) : Math.min(prev.length - 1, idx + 1); const copy = [...prev]; [copy[idx], copy[ni]] = [copy[ni], copy[idx]]; return copy.map((s, i) => ({ ...s, order: i })); });
  };
  const duplicateSection = (id: string) => {
    const src = sections.find(s => s.id === id); if (!src) return;
    const dup = { ...src, id: Math.random().toString(36).slice(2, 8), content: { ...src.content }, styles: { ...(src.styles || {}) } };
    setSections(prev => { const idx = prev.findIndex(s => s.id === id); const copy = [...prev]; copy.splice(idx + 1, 0, dup); return copy.map((s, i) => ({ ...s, order: i })); });
    setSelectedId(dup.id);
  };
  const updateContent = (sectionId: string, key: string, value: any) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, content: { ...s.content, [key]: value } } : s));
  };
  const updateStyle = (sectionId: string, key: string, value: any) => {
    setSections(prev => prev.map(s => s.id === sectionId ? { ...s, styles: { ...(s.styles || {}), [key]: value } } : s));
  };
  const updateColor = (role: string, hex: string) => setSessionBranding(prev => ({ ...prev, colors: prev.colors.map(c => c.role === role ? { ...c, hex } : c) }));

  /* ── Step 4: Export ── */
  const handleExportHTML = () => {
    if (!canvasRef.current) return;
    const clone = canvasRef.current.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('[data-editor]').forEach(el => el.remove());
    const html = buildExportFromDOM(clone.outerHTML, sessionBranding, activePipeline?.name);
    downloadFile(html, `${(activePipeline?.name || 'website').toLowerCase().replace(/\s+/g, '-')}.html`);
    setExported('html'); setTimeout(() => setExported(null), 3000);
  };
  const handleExportReact = () => { setGeneratedCode(generateReactCode(sections, sessionBranding)); setShowCode(true); };
  const handleExportPackage = () => {
    if (!canvasRef.current || sections.length === 0) return;
    const clone = canvasRef.current.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('[data-editor]').forEach(el => el.remove());
    const htmlCode = buildExportFromDOM(clone.outerHTML, sessionBranding, activePipeline?.name);
    const reactCode = generateReactCode(sections, sessionBranding);
    const pkg: Deliverable = {
      id: Math.random().toString(36).slice(2, 10),
      name: activePipeline?.name || 'Website ' + new Date().toLocaleDateString('de-DE'),
      createdAt: new Date().toISOString(), pipelineId: activePipeline?.id,
      htmlCode, reactCode, brandingJson: sessionBranding,
      seoReport: activePipeline?.auditResult, sectionCount: sections.length,
    };
    addDeliverable(pkg);
    setExported('pkg'); setTimeout(() => setExported(null), 3000);
  };

  /* ── Library Filter ── */
  const filteredReg = useMemo(() => {
    if (!libSearch.trim()) return COMPONENT_REGISTRY;
    const q = libSearch.toLowerCase();
    return COMPONENT_REGISTRY.filter(c => c.name.toLowerCase().includes(q) || c.tags.some(t => t.includes(q)));
  }, [libSearch]);

  /* ── Shared: Branding Sidebar (always visible in steps 2-4) ── */
  const BrandingBar = () => (
    <div style={{ width: 260, flexShrink: 0, borderRight: '1px solid #151515', background: '#080808', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ padding: '12px 12px 8px', display: 'flex', alignItems: 'center', gap: 6, borderBottom: '1px solid #151515' }}>
        <Palette size={13} color="#8B5CF6" />
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#e5e5e5', flex: 1 }}>Branding</span>
        {activePipeline && <span style={{ fontSize: '0.58rem', color: '#525252', fontWeight: 600 }}>{activePipeline.name}</span>}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>
        {/* Colors */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Farben</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            {sessionBranding.colors.map(c => (
              <div key={c.role} style={{ position: 'relative' }}>
                <input type="color" value={c.hex} onChange={e => updateColor(c.role, e.target.value)}
                  style={{ width: 36, height: 36, padding: 0, border: '2px solid #222', borderRadius: 10, cursor: 'pointer', background: c.hex }} />
                <div style={{ fontSize: '0.5rem', color: '#525252', textAlign: 'center', marginTop: 2, fontWeight: 600 }}>{c.role.slice(0, 3).toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Typography */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Typografie</div>
          <div style={{ display: 'flex', gap: 4, flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#111', padding: '5px 8px', borderRadius: 6, border: '1px solid #1a1a1a' }}>
              <Type size={11} color="#8B5CF6" />
              <span style={{ fontSize: '0.7rem', color: '#a3a3a3', fontWeight: 600 }}>{sessionBranding.typography.primary}</span>
              <span style={{ fontSize: '0.52rem', color: '#333', marginLeft: 'auto' }}>PRIMARY</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#111', padding: '5px 8px', borderRadius: 6, border: '1px solid #1a1a1a' }}>
              <Type size={11} color="#6366f1" />
              <span style={{ fontSize: '0.7rem', color: '#a3a3a3', fontWeight: 600 }}>{sessionBranding.typography.secondary}</span>
              <span style={{ fontSize: '0.52rem', color: '#333', marginLeft: 'auto' }}>SEC</span>
            </div>
          </div>
        </div>
        {/* Taglines */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Taglines</div>
          {sessionBranding.taglines?.map((t, i) => (
            <div key={i} style={{ fontSize: '0.68rem', color: '#737373', padding: '4px 0', borderBottom: '1px solid #111', fontStyle: 'italic' }}>"{t}"</div>
          ))}
        </div>
        {/* Voice */}
        {sessionBranding.brandVoice && (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.55rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Brand Voice</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {sessionBranding.brandVoice.adjectives?.map((a, i) => (
                <span key={i} style={{ fontSize: '0.6rem', padding: '2px 8px', borderRadius: 99, background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#C084FC', fontWeight: 600 }}>{a}</span>
              ))}
            </div>
            <p style={{ fontSize: '0.62rem', color: '#525252', marginTop: 6, lineHeight: 1.5 }}>{sessionBranding.brandVoice.tone}</p>
          </div>
        )}
        {/* Brand Personality & Logo */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Brand Persönlichkeit</div>
          <p style={{ fontSize: '0.65rem', color: '#737373', lineHeight: 1.6 }}>{sessionBranding.brandPersonality}</p>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.55rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Lumo AI Logo Maker</div>
          {sessionBranding.logoUrl ? (
             <div style={{ width: '100%', height: 120, borderRadius: 12, background: sessionBranding.colors[0]?.hex || '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: 10, border: '1px solid #1a1a1a' }}>
               <img src={sessionBranding.logoUrl} alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 8 }} />
             </div>
          ) : (
            <button onClick={handleGenerateLogo} disabled={isGeneratingLogo} style={{ width: '100%', height: 80, padding: '6px', background: '#111', border: '1px dashed #333', borderRadius: 12, color: '#a3a3a3', fontSize: '0.62rem', fontWeight: 600, cursor: isGeneratingLogo ? 'wait' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              {isGeneratingLogo ? <Loader2 size={16} className="spin" color="#8B5CF6"/> : <Image size={16} color="#8B5CF6" />}
              {isGeneratingLogo ? 'Generiere Logo...' : 'AI Logo Generieren'}
            </button>
          )}
        </div>

        {/* Export Branding JSON */}
        <button onClick={() => {
          const json = JSON.stringify(sessionBranding, null, 2);
          downloadFile(json, `branding-${activePipeline?.name || 'export'}.json`, 'application/json');
        }} style={{ marginTop: '1rem', width: '100%', padding: '6px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#525252', fontSize: '0.62rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Download size={10} /> Branding JSON
        </button>
      </div>
    </div>
  );

  /* ═══════════════════════════════════════════════════════════════ */
  /* ── RENDER ── */
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#050505', color: '#e5e5e5', fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* ═══ SIDEBAR HUB ═══ */}
      <div style={{ width: 260, borderRight: '1px solid #151515', background: '#080808', display: 'flex', flexDirection: 'column', padding: '1.5rem 1rem' }}>
        
        {/* Hub Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '3rem', paddingLeft: '0.5rem' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f56' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ffbd2e' }} />
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#27c93f' }} />
          </div>
          <span style={{ marginLeft: 6, fontWeight: 800, fontSize: '0.75rem', letterSpacing: '0.05em', color: '#a3a3a3' }}>CREATION HUB</span>
        </div>

        {/* Sidebar Nav */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isActive = step === s.num;
            return (
              <button key={s.num} onClick={() => setStep(s.num)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 8, cursor: 'pointer',
                  background: isActive ? 'rgba(139,92,246,0.1)' : 'transparent', border: '1px solid', borderColor: isActive ? 'rgba(139,92,246,0.2)' : 'transparent',
                  color: isActive ? '#fff' : '#737373', transition: 'all 0.2s', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600
                }}>
                <Icon size={16} color={isActive ? '#C084FC' : '#737373'} />
                {s.label}
                {isActive && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
              </button>
            );
          })}
        </div>

        {/* Active Pipeline */}
        {activePipeline && (
          <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px solid #1a1a1a', marginTop: 'auto' }}>
            <div style={{ fontSize: '0.65rem', color: '#737373', marginBottom: 4 }}>Aktiver Deal</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#e5e5e5', display: 'flex', alignItems: 'center', gap: 6 }}><Package size={12}/> {activePipeline.name}</div>
          </div>
        )}
      </div>

      {/* ═══ CURRENT STEP CONTENT ═══ */}
      <div style={{ flex: 1, overflowY: 'auto', position: 'relative', display: 'flex', minHeight: 0, overflow: 'hidden' }}>
        
        {/* Glow BG */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300, background: 'radial-gradient(ellipse at 50% -50%, rgba(139,92,246,0.15), transparent 70%)', pointerEvents: 'none' }} />

        {/* ── Branding Sidebar (visible from Step 2 onward) ── */}
        {step >= 2 && <BrandingBar />}

        {/* ── Main Content ── */}
        <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
          <AnimatePresence mode="wait">

            {/* ═══ STEP 1: Projekt beschreiben ═══ */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%', padding: '3rem 2rem', textAlign: 'center' }}>
                <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
                  style={{ width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg, #8B5CF6, #EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 60px rgba(139,92,246,0.4)', marginBottom: '2rem' }}>
                  <Sparkles size={28} color="#fff" />
                </motion.div>
                <h1 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.5rem)', fontWeight: 900, letterSpacing: '-1px', marginBottom: '0.75rem', background: 'linear-gradient(135deg, #e5e5e5, #737373)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Beschreibe das Projekt
                </h1>
                <p style={{ fontSize: '1rem', color: '#525252', maxWidth: 480, marginBottom: '2.5rem', lineHeight: 1.7 }}>
                  Ein Satz reicht. Die KI generiert daraus das komplette Branding — Farben, Fonts, Taglines, Persönlichkeit.
                </p>

                <div style={{ width: '100%', maxWidth: 560 }}>
                  <textarea autoFocus value={projectPrompt} onChange={e => setProjectPrompt(e.target.value)} disabled={isGenerating}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
                    placeholder='z.B. "Edler Friseur in Berlin, minimalistisch, Schwarz und Gold, Zielgruppe junge Professionals"'
                    style={{ width: '100%', padding: '16px 20px', background: '#0e0e0e', border: '1px solid #222', borderRadius: 16, color: '#e5e5e5', fontSize: '1rem', outline: 'none', minHeight: 100, resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6, transition: 'border-color 0.2s' }} />

                  {isGenerating && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {['Projekt analysieren...', 'Farbpalette generieren...', 'Typografie wählen...', 'Brand Voice erstellen...', 'Deal erstellen...'].map((label, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', borderRadius: 8,
                          background: genStep >= i ? 'rgba(139,92,246,0.06)' : 'transparent',
                          color: genStep >= i ? '#C084FC' : '#262626', fontSize: '0.82rem', fontWeight: 600, transition: 'all 0.3s' }}>
                          {genStep > i ? <Check size={13} color="#4ADE80" /> : genStep === i ? <Loader2 size={13} className="spin" /> : <div style={{ width: 13, height: 13, borderRadius: '50%', border: '1px solid #222' }} />}
                          {label}
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {!isGenerating && (
                    <button onClick={handleGenerate} disabled={!projectPrompt.trim()}
                      style={{ marginTop: '1.5rem', width: '100%', padding: '14px', background: projectPrompt.trim() ? 'linear-gradient(135deg, #8B5CF6, #6366f1)' : '#111', border: 'none', borderRadius: 14, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: projectPrompt.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: projectPrompt.trim() ? 1 : 0.3, boxShadow: projectPrompt.trim() ? '0 8px 32px rgba(139,92,246,0.3)' : 'none', transition: 'all 0.3s' }}>
                      <Sparkles size={18} /> Branding generieren
                    </button>
                  )}

                  {/* OR: Select existing deal */}
                  {pipelines.length > 0 && !isGenerating && (
                    <div style={{ marginTop: '2rem', borderTop: '1px solid #151515', paddingTop: '1.5rem' }}>
                      <p style={{ fontSize: '0.72rem', color: '#333', fontWeight: 600, marginBottom: 8 }}>Oder bestehenden Deal laden:</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                        {pipelines.slice(0, 8).map(p => (
                          <button key={p.id} onClick={() => { setActivePipeline(p.id); setStep(2); }}
                            style={{ padding: '6px 14px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 8, color: '#737373', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = '#8B5CF6'; e.currentTarget.style.color = '#C084FC'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = '#1a1a1a'; e.currentTarget.style.color = '#737373'; }}>
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ═══ STEP 2: Branding prüfen ═══ */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 2rem', maxWidth: 800, margin: '0 auto' }}>
                <h2 style={{ fontSize: 'clamp(1.3rem, 3vw, 2rem)', fontWeight: 900, letterSpacing: '-0.5px', marginBottom: '0.5rem', textAlign: 'center' }}>
                  ✨ Dein generiertes Branding
                </h2>
                <p style={{ color: '#525252', fontSize: '0.9rem', marginBottom: '2.5rem', textAlign: 'center' }}>
                  Passe Farben im linken Panel an. Wenn alles stimmt → weiter zu Template.
                </p>

                {/* Branding Showcase */}
                <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                  {/* Color Preview */}
                  <div style={{ background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 16, padding: '1.5rem' }}>
                    <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>Farbpalette</div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                      {sessionBranding.colors.map(c => (
                        <div key={c.role} style={{ flex: 1, height: 80, borderRadius: 12, background: c.hex, display: 'flex', alignItems: 'flex-end', padding: 6 }}>
                          <span style={{ fontSize: '0.5rem', color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.8)', fontWeight: 700, textTransform: 'uppercase' }}>{c.role}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {sessionBranding.colors.map(c => (
                        <span key={c.role} style={{ fontSize: '0.6rem', fontFamily: 'monospace', color: '#525252', background: '#111', padding: '2px 6px', borderRadius: 4 }}>{c.hex}</span>
                      ))}
                    </div>
                  </div>

                  {/* Typography Preview */}
                  <div style={{ background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 16, padding: '1.5rem' }}>
                    <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>Typografie & Voice</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#e5e5e5', marginBottom: 4, fontFamily: `'${sessionBranding.typography.primary}', sans-serif` }}>Aa Bb Cc</div>
                    <div style={{ fontSize: '0.72rem', color: '#525252', marginBottom: '1rem' }}>{sessionBranding.typography.primary} / {sessionBranding.typography.secondary}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {sessionBranding.brandVoice?.adjectives?.map((a, i) => (
                        <span key={i} style={{ fontSize: '0.6rem', padding: '3px 10px', borderRadius: 99, background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)', color: '#C084FC', fontWeight: 600 }}>{a}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Taglines */}
                <div style={{ width: '100%', background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 16, padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>Tagline Vorschläge</div>
                  {sessionBranding.taglines?.map((t, i) => (
                    <div key={i} style={{ fontSize: '1rem', color: '#a3a3a3', fontStyle: 'italic', padding: '8px 0', borderBottom: i < (sessionBranding.taglines?.length || 0) - 1 ? '1px solid #151515' : 'none' }}>
                      "{t}"
                    </div>
                  ))}
                </div>

                {/* Brandkit Exporter */}
                <div style={{ width: '100%', background: 'linear-gradient(145deg, #0a0a0a, #050505)', border: '1px solid #1a1a1a', borderRadius: 16, padding: '1.5rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#8B5CF6', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 6 }}><Package size={12}/> Brandkit Studio</div>
                    <p style={{ fontSize: '0.9rem', color: '#737373', lineHeight: 1.4, margin: 0, maxWidth: 400 }}>Generiert das komplette Brandkit. Enthält hochskalierte Logos, Favicons, Social Banners und PDF Guidelines als gepackte ZIP-Datei.</p>
                  </div>
                  <button 
                    onClick={async () => {
                      if(!sessionBranding.logoUrl) return alert('Bitte zuerst oben das AI Logo generieren!');
                      try {
                        const btn = document.getElementById('btn-brandkit');
                        if(btn) btn.innerHTML = '<span class="spin">⏳</span> Generiere...';
                        await exportBrandkit(sessionBranding, activePipeline?.name || 'Project');
                        if(btn) btn.innerHTML = '✨ Heruntergeladen!';
                        setTimeout(() => { if(btn) btn.innerHTML = 'Brandkit.zip herunterladen'; }, 3000);
                      } catch (e) {
                        alert('Fehler beim Export: ' + e);
                      }
                    }}
                    id="btn-brandkit"
                    style={{ padding: '12px 24px', background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 10, color: '#e5e5e5', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#8B5CF6'} onMouseLeave={e => e.currentTarget.style.borderColor = '#1a1a1a'}>
                    Brandkit.zip herunterladen
                  </button>
                </div>

                {/* Next */}
                <button onClick={() => setStep(3)}
                  style={{ padding: '14px 40px', background: 'linear-gradient(135deg, #8B5CF6, #6366f1)', border: 'none', borderRadius: 14, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 8px 32px rgba(139,92,246,0.3)' }}>
                  Weiter zu Templates <ArrowRight size={18} />
                </button>
              </motion.div>
            )}

            {/* ═══ STEP 3: Website bauen ═══ */}
            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
                style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

                {/* Template Picker (if no sections yet) */}
                {sections.length === 0 ? (
                  <div style={{ flex: 1, overflow: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 900, letterSpacing: '-0.5px', marginBottom: '0.5rem' }}>Wähle ein Template</h2>
                    <p style={{ color: '#525252', fontSize: '0.9rem', marginBottom: '2rem' }}>Dein Branding wird automatisch auf alle Sektionen angewendet.</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem', width: '100%', maxWidth: 900 }}>
                      {PAGE_TEMPLATES.map((tpl, i) => (
                        <motion.div key={tpl.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.35 }}
                          onClick={() => applyTemplate(tpl)} tabIndex={0} role="button"
                          style={{ background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 16, padding: '1.5rem', cursor: 'pointer', transition: 'all 0.25s' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = '#8B5CF6'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(139,92,246,0.15)'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = '#1a1a1a'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}>
                          <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{tpl.icon}</div>
                          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.35rem', color: '#e5e5e5' }}>{tpl.name}</h3>
                          <p style={{ fontSize: '0.78rem', color: '#525252', lineHeight: 1.6, margin: 0 }}>{tpl.description}</p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: '1rem', fontSize: '0.65rem', color: '#404040', fontWeight: 600 }}><Layers size={11} /> {tpl.sections.length} Sektionen</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* ── Editor View ── */
                  <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
                    {/* Section List */}
                    <div style={{ width: 200, flexShrink: 0, borderRight: '1px solid #151515', background: '#080808', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                      {/* Logic Engine Header */}
                      <div style={{ padding: '10px', borderBottom: '1px solid #1a1a1a', background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ fontSize: '0.55rem', fontWeight: 800, color: '#8B5CF6', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}><Sparkles size={8} /> Logic Component Generator</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <input 
                             value={logicalPrompt} 
                             onChange={e => setLogicalPrompt(e.target.value)} 
                             onKeyDown={e => { if(e.key === 'Enter') handleLogicGenerate(); }}
                             disabled={isComposing}
                             placeholder="z.B. 'Baue eine fancy Kontakt Sektion'" 
                             style={{ flex: 1, padding: '6px 8px', background: '#0a0a0a', border: '1px dashed #333', borderRadius: 6, color: '#e5e5e5', fontSize: '0.65rem', outline: 'none', transition: 'border 0.2s' }} 
                             onFocus={e => e.target.style.borderColor = '#8B5CF6'} onBlur={e => e.target.style.borderColor = '#333'}
                          />
                          <button onClick={handleLogicGenerate} disabled={isComposing} style={{ background: isComposing ? '#222' : 'linear-gradient(135deg, #8B5CF6, #6366f1)', color: '#fff', border: 'none', borderRadius: 6, padding: '0 10px', cursor: isComposing ? 'wait' : 'pointer', transition: 'all 0.2s' }}>
                            {isComposing ? <Loader2 size={12} className="spin" /> : <Wand2 size={12} />}
                          </button>
                        </div>
                      </div>

                      {/* Sektionen Header */}
                      <div style={{ padding: '10px 10px 4px', fontSize: '0.55rem', fontWeight: 800, color: '#404040', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>Sektionen ({sections.length})</span>
                        <button onClick={() => { setSections([]); setSelectedId(null); }} style={{ background: 'none', border: 'none', color: '#525252', cursor: 'pointer', fontSize: '0.5rem', fontWeight: 700 }}>RESET</button>
                      </div>
                      <div style={{ flex: 1, overflowY: 'auto', padding: '0 6px' }}>
                        {sections.map((sec, idx) => {
                          const reg = COMPONENT_REGISTRY.find(c => c.id === sec.componentId);
                          const cat = CATEGORY_META[reg?.category as keyof typeof CATEGORY_META];
                          const isSel = selectedId === sec.id;
                          return (
                            <div key={sec.id} onClick={() => setSelectedId(sec.id)}
                              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 6px', marginBottom: 2, borderRadius: 6, cursor: 'pointer', background: isSel ? '#151515' : 'transparent', border: isSel ? '1px solid #222' : '1px solid transparent', transition: 'all 0.1s' }}>
                              <span style={{ fontSize: '0.65rem' }}>{cat?.icon || '📦'}</span>
                              <span style={{ flex: 1, fontSize: '0.65rem', fontWeight: 600, color: isSel ? '#e5e5e5' : '#737373', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{reg?.name || sec.componentId}</span>
                              <div style={{ display: 'flex', gap: 1 }}>
                                <button onClick={e => { e.stopPropagation(); moveSection(sec.id, 'up'); }} disabled={idx === 0} style={{ padding: 1, background: 'none', border: 'none', color: idx === 0 ? '#1a1a1a' : '#404040', cursor: 'pointer' }}><ChevronUp size={9} /></button>
                                <button onClick={e => { e.stopPropagation(); moveSection(sec.id, 'down'); }} disabled={idx === sections.length - 1} style={{ padding: 1, background: 'none', border: 'none', color: idx === sections.length - 1 ? '#1a1a1a' : '#404040', cursor: 'pointer' }}><ChevronDown size={9} /></button>
                                <button onClick={e => { e.stopPropagation(); removeSection(sec.id); }} style={{ padding: 1, background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={9} /></button>
                              </div>
                            </div>
                          );
                        })}
                        <button onClick={() => setShowLibrary(true)} style={{ width: '100%', padding: '6px', marginTop: 4, background: 'none', border: '1px dashed #1a1a1a', borderRadius: 6, color: '#333', cursor: 'pointer', fontSize: '0.62rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}><Plus size={10} /> Hinzufügen</button>
                      </div>
                    </div>

                    {/* Canvas */}
                    <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', background: '#111', position: 'relative' }}>
                      {/* Canvas Toolbar */}
                      <div style={{ position: 'sticky', top: 0, zIndex: 10, padding: '6px 12px', background: 'rgba(8,8,8,0.95)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #151515', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ display: 'flex', gap: 1, background: '#111', padding: 2, borderRadius: 6, border: '1px solid #1a1a1a' }}>
                          {(['desktop', 'mobile'] as const).map(m => (
                            <button key={m} onClick={() => setPreviewMode(m)} style={{ padding: '3px 6px', borderRadius: 4, background: previewMode === m ? '#222' : 'transparent', color: previewMode === m ? '#fff' : '#333', border: 'none', cursor: 'pointer', display: 'flex' }}>
                              {m === 'desktop' ? <Monitor size={11} /> : <Smartphone size={11} />}
                            </button>
                          ))}
                        </div>
                        <div style={{ flex: 1 }} />
                        <button onClick={() => setStep(4)} disabled={sections.length === 0}
                          style={{ background: 'linear-gradient(135deg, #4ADE80, #10B981)', border: 'none', borderRadius: 6, color: '#fff', padding: '4px 12px', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, opacity: sections.length === 0 ? 0.4 : 1 }}>
                          <ArrowRight size={11} /> Weiter zu Export
                        </button>
                      </div>

                      <div style={{ padding: previewMode === 'mobile' ? '1.5rem' : '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100%' }}>
                        <div ref={canvasRef} style={{
                          width: previewMode === 'mobile' ? 375 : '100%', maxWidth: previewMode === 'mobile' ? 375 : 1400,
                          background: sessionBranding.colors.find(c => c.role === 'background')?.hex || '#0f0e17',
                          borderRadius: previewMode === 'mobile' ? 36 : 8, overflow: 'hidden',
                          border: previewMode === 'mobile' ? '10px solid #000' : '1px solid #1a1a1a',
                          boxShadow: '0 20px 80px rgba(0,0,0,0.5)', transition: 'all 0.35s',
                          '--brand-primary': sessionBranding.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6',
                          '--brand-secondary': sessionBranding.colors.find(c => c.role === 'secondary')?.hex || '#6366f1',
                          '--brand-accent': sessionBranding.colors.find(c => c.role === 'accent')?.hex || '#F59E0B',
                          '--brand-background': sessionBranding.colors.find(c => c.role === 'background')?.hex || '#0f0e17',
                          '--brand-neutral': sessionBranding.colors.find(c => c.role === 'neutral')?.hex || '#9CA3AF',
                          '--font-primary': sessionBranding.typography.primary,
                          '--font-secondary': sessionBranding.typography.secondary,
                        } as React.CSSProperties}>
                          {sections.map(sec => {
                            const Comp = COMP_MAP[sec.componentId];
                            const isSel = selectedId === sec.id;
                            return (
                              <div key={sec.id} onClick={() => setSelectedId(sec.id)}
                                style={{ position: 'relative', cursor: 'pointer', outline: isSel ? '2px solid #8B5CF6' : 'none', outlineOffset: -2, transition: 'outline 0.15s' }}>
                                <div data-editor="true" style={{ position: 'absolute', top: 4, left: 4, padding: '2px 8px', background: isSel ? '#8B5CF6' : 'rgba(0,0,0,0.8)', borderRadius: 4, fontSize: '0.5rem', fontWeight: 700, color: '#fff', zIndex: 20, opacity: isSel ? 1 : 0, transition: 'opacity 0.15s', pointerEvents: 'none' }}>
                                  {COMPONENT_REGISTRY.find(c => c.id === sec.componentId)?.name || sec.componentId}
                                </div>
                                {Comp && <Comp branding={sessionBranding} content={Object.keys(sec.content).length > 0 ? sec.content : undefined} />}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Right Panel: Content Editor */}
                    <div style={{ width: 260, flexShrink: 0, borderLeft: '1px solid #151515', background: '#080808', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                      <div style={{ padding: '10px 12px', borderBottom: '1px solid #151515', fontSize: '0.68rem', fontWeight: 700, color: '#a3a3a3', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Edit3 size={12} color="#8B5CF6" /> Content Editor
                      </div>
                      <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                        {selectedSection ? (() => {
                          const schema = CONTENT_SCHEMA[selectedSection.componentId] || [];
                          const reg = COMPONENT_REGISTRY.find(c => c.id === selectedSection.componentId);
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e5e5e5', marginBottom: 2 }}>{reg?.name || selectedSection.componentId}</div>
                              {schema.length === 0 ? (
                                <div style={{ padding: '1rem 0', textAlign: 'center', color: '#333', fontSize: '0.72rem' }}>Keine editierbaren Felder.</div>
                              ) : schema.map(field => (
                                <div key={field.key}>
                                  <label style={{ fontSize: '0.6rem', fontWeight: 600, color: '#525252', marginBottom: 3, display: 'block' }}>{field.label}</label>
                                  {field.type === 'textarea' ? (
                                    <textarea value={selectedSection.content[field.key] ?? ''} onChange={e => updateContent(selectedSection.id, field.key, e.target.value)} rows={3}
                                      style={{ width: '100%', padding: '5px 8px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }} />
                                  ) : field.type === 'boolean' ? (
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: '#111', padding: '5px 8px', borderRadius: 6, border: '1px solid #1a1a1a' }}>
                                      <input type="checkbox" checked={selectedSection.content[field.key] !== false} onChange={e => updateContent(selectedSection.id, field.key, e.target.checked)} style={{ accentColor: '#8B5CF6' }} />
                                      <span style={{ fontSize: '0.7rem', color: '#a3a3a3' }}>Aktiv</span>
                                    </label>
                                  ) : field.type === 'select' ? (
                                    <select value={selectedSection.content[field.key] || field.options?.[0]?.value || ''} onChange={e => updateContent(selectedSection.id, field.key, e.target.value)}
                                      style={{ width: '100%', padding: '5px 8px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none' }}>
                                      {field.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                    </select>
                                  ) : field.type === 'image' ? (
                                    <input value={selectedSection.content[field.key] || ''} onChange={e => updateContent(selectedSection.id, field.key, e.target.value)} placeholder="https://..."
                                      style={{ width: '100%', padding: '5px 8px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none' }} />
                                  ) : (
                                    <input value={selectedSection.content[field.key] ?? ''} onChange={e => updateContent(selectedSection.id, field.key, e.target.value)}
                                      style={{ width: '100%', padding: '5px 8px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none' }} />
                                  )}
                                </div>
                              ))}

                              {/* GrapesJS Advanced Style Manger */}
                              <div style={{ marginTop: '1rem', borderTop: '1px solid #1a1a1a', paddingTop: '1rem' }}>
                                <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#a3a3a3', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: 6 }}>Advanced Styler <Sparkles size={10} color="#F59E0B" /></div>
                                
                                <div style={{ marginBottom: 8 }}>
                                  <label style={{ fontSize: '0.58rem', color: '#525252', display: 'block', marginBottom: 4 }}>Alignment</label>
                                  <div style={{ display: 'flex', gap: 4, background: '#111', padding: 4, borderRadius: 6, border: '1px solid #1a1a1a' }}>
                                    {['left', 'center', 'right'].map(a => (
                                      <button key={a} onClick={() => updateStyle(selectedSection.id, 'textAlign', a)} style={{ flex: 1, padding: '4px', background: selectedSection.styles?.textAlign === a ? '#222' : 'transparent', color: selectedSection.styles?.textAlign === a ? '#fff' : '#525252', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '0.6rem' }}>{a.toUpperCase()}</button>
                                    ))}
                                  </div>
                                </div>

                                <div style={{ marginBottom: 8 }}>
                                  <label style={{ fontSize: '0.58rem', color: '#525252', display: 'block', marginBottom: 4 }}>Padding (CSS)</label>
                                  <input value={selectedSection.styles?.padding || ''} onChange={e => updateStyle(selectedSection.id, 'padding', e.target.value)} placeholder="e.g. 4rem 2rem" style={{ width: '100%', padding: '5px 8px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none' }} />
                                </div>
                              </div>

                              <div style={{ borderTop: '1px solid #151515', paddingTop: '0.5rem', marginTop: '0.25rem', display: 'flex', gap: 4 }}>
                                <button onClick={() => duplicateSection(selectedSection.id)} style={{ flex: 1, padding: '4px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 5, color: '#525252', fontSize: '0.58rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}><Copy size={9} /> Duplizieren</button>
                                <button onClick={() => removeSection(selectedSection.id)} style={{ flex: 1, padding: '4px', background: '#111', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 5, color: '#ef4444', fontSize: '0.58rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}><Trash2 size={9} /> Löschen</button>
                              </div>
                            </div>
                          );
                        })() : (
                          <div style={{ textAlign: 'center', padding: '2rem 0.5rem', color: '#333', fontSize: '0.72rem' }}>
                            <Edit3 size={20} style={{ opacity: 0.2, margin: '0 auto 8px' }} />
                            <p>Klicke auf eine Sektion im Canvas.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ═══ STEP 4: Export ═══ */}
            {step === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 2rem', maxWidth: 700, margin: '0 auto' }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #4ADE80, #10B981)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', boxShadow: '0 0 40px rgba(74,222,128,0.3)' }}>
                  <Package size={24} color="#fff" />
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '-0.5px', marginBottom: '0.5rem' }}>Paket fertigstellen</h2>
                <p style={{ color: '#525252', fontSize: '0.9rem', marginBottom: '2.5rem', textAlign: 'center', maxWidth: 480 }}>
                  Alles bereit. Exportiere HTML, React/Tailwind Code und das komplette Branding-Paket für deinen Kunden.
                </p>

                {/* Summary */}
                <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
                  <div style={{ background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 14, padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 900, color: '#8B5CF6' }}>{sections.length}</div>
                    <div style={{ fontSize: '0.68rem', color: '#525252', fontWeight: 600 }}>Sektionen</div>
                  </div>
                  <div style={{ background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 14, padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 900, color: '#EC4899' }}>{sessionBranding.colors.length}</div>
                    <div style={{ fontSize: '0.68rem', color: '#525252', fontWeight: 600 }}>Farben</div>
                  </div>
                  <div style={{ background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 14, padding: '1.25rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 900, color: '#F59E0B' }}>{sessionBranding.taglines?.length || 0}</div>
                    <div style={{ fontSize: '0.68rem', color: '#525252', fontWeight: 600 }}>Taglines</div>
                  </div>
                </div>

                {/* Export Buttons */}
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button onClick={handleExportPackage}
                    style={{ width: '100%', padding: '16px', background: exported === 'pkg' ? '#16a34a' : 'linear-gradient(135deg, #8B5CF6, #6366f1)', border: 'none', borderRadius: 14, color: '#fff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 8px 32px rgba(139,92,246,0.3)' }}>
                    {exported === 'pkg' ? <><Check size={18} /> In "Fertig" gespeichert!</> : <><Package size={18} /> Komplettes Paket exportieren</>}
                  </button>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={handleExportReact}
                      style={{ flex: 1, padding: '12px', background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 12, color: '#06B6D4', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <FileCode size={15} /> React / TSX
                    </button>
                    <button onClick={handleExportHTML}
                      style={{ flex: 1, padding: '12px', background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 12, color: exported === 'html' ? '#4ADE80' : '#a3a3a3', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      {exported === 'html' ? <><Check size={15} /> Done!</> : <><Download size={15} /> HTML</>}
                    </button>
                    <button onClick={() => { downloadFile(JSON.stringify(sessionBranding, null, 2), 'branding.json', 'application/json'); }}
                      style={{ flex: 1, padding: '12px', background: '#0e0e0e', border: '1px solid #1a1a1a', borderRadius: 12, color: '#a3a3a3', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <Palette size={15} /> Branding JSON
                    </button>
                  </div>
                </div>

                {/* Back to Edit */}
                <button onClick={() => setStep(3)}
                  style={{ marginTop: '1.5rem', padding: '8px 20px', background: 'transparent', border: '1px solid #222', borderRadius: 8, color: '#525252', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <ChevronLeft size={13} /> Zurück zum Editor
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* ═══ LIBRARY MODAL ═══ */}
      <AnimatePresence>
        {showLibrary && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowLibrary(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, backdropFilter: 'blur(4px)' }} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 1001, width: 520, maxHeight: '70vh', background: '#0e0e0e', border: '1px solid #222', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.8)' }}>
              <div style={{ padding: '1rem', borderBottom: '1px solid #151515', display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <Search size={12} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#333' }} />
                  <input autoFocus value={libSearch} onChange={e => setLibSearch(e.target.value)} placeholder="Komponente suchen..." style={{ width: '100%', padding: '8px 8px 8px 28px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 8, color: '#e5e5e5', fontSize: '0.82rem', outline: 'none' }} />
                </div>
                <button onClick={() => setShowLibrary(false)} style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: 8, color: '#525252', padding: '0 10px', cursor: 'pointer' }}><X size={14} /></button>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
                {Object.entries(CATEGORY_META).map(([cat, meta]) => {
                  const comps = filteredReg.filter(c => c.category === cat);
                  if (!comps.length) return null;
                  return (
                    <div key={cat} style={{ marginBottom: '0.75rem' }}>
                      <div style={{ padding: '4px 8px', fontSize: '0.58rem', fontWeight: 700, color: '#404040', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>{meta.icon} {meta.label}</div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                        {comps.map(comp => (
                          <button key={comp.id} onClick={() => addSection(comp.id)}
                            style={{ padding: '8px', background: '#111', border: '1px solid #1a1a1a', borderRadius: 8, cursor: 'pointer', textAlign: 'left', color: '#a3a3a3', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = meta.color; e.currentTarget.style.background = '#151515'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = '#1a1a1a'; e.currentTarget.style.background = '#111'; }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 600, marginBottom: 2 }}>{comp.name}</div>
                            <div style={{ fontSize: '0.55rem', color: '#404040', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' } as any}>{comp.description}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ═══ CODE MODAL ═══ */}
      <AnimatePresence>
        {showCode && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCode(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, backdropFilter: 'blur(4px)' }} />
            <motion.div initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }}
              style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 1001, width: 700, maxHeight: '80vh', background: '#0e0e0e', border: '1px solid #222', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.8)' }}>
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #151515', display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileCode size={14} color="#06B6D4" />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#e5e5e5', flex: 1 }}>React + Tailwind Export</span>
                <button onClick={() => { navigator.clipboard.writeText(generatedCode); }} style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#a3a3a3', padding: '4px 10px', fontSize: '0.68rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}><Copy size={10} /> Copy</button>
                <button onClick={() => { downloadFile(generatedCode, 'GeneratedPage.tsx', 'text/typescript'); }} style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, color: '#a3a3a3', padding: '4px 10px', fontSize: '0.68rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}><Download size={10} /> .tsx</button>
                <button onClick={() => setShowCode(false)} style={{ background: 'transparent', border: 'none', color: '#525252', cursor: 'pointer' }}><X size={16} /></button>
              </div>
              <pre style={{ flex: 1, overflow: 'auto', padding: '1rem', margin: 0, fontSize: '0.72rem', color: '#a3a3a3', lineHeight: 1.7, background: '#0a0a0a', fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>{generatedCode}</pre>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};
