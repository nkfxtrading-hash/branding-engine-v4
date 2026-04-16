/**
 * Website Builder — Professional IDE with DOM-capture Export
 * What you see in the canvas is 1:1 what gets exported.
 * 
 * Branding Priority: Active Pipeline → Engine Handoff → Selected Client → Default
 */
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutTemplate, Plus, Trash2, Eye, ChevronUp, ChevronDown,
  Sparkles, Download, Code2, GripVertical, Palette, ArrowRight,
  Check, X, Layers, FileCode, FileJson, Sliders, Monitor, Smartphone, RefreshCw,
  ChevronRight, ChevronDown as ChevronDownIcon, Search, GitBranch
} from 'lucide-react';
import { COMPONENT_REGISTRY, CATEGORY_META, buildDefaultPageStructure } from '../data/libraryRegistry';
import {
  clearBrandingEngineHandoff,
  getClients,
  loadBrandingEngineHandoff,
  type BrandingEngineHandoff,
} from '../services/storage';
import { buildExportFromDOM, downloadFile } from '../services/exportService';
import { useFunnelStore } from '../store/useFunnelStore';
import type { BrandingData, Client } from '../types/branding';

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
  ...ExtendedMap,
};

const DEFAULT_BRANDING: BrandingData = {
  colors: [
    { name: 'Primary',    hex: '#8B5CF6', role: 'primary' },
    { name: 'Secondary',  hex: '#6366f1', role: 'secondary' },
    { name: 'Accent',     hex: '#F59E0B', role: 'accent' },
    { name: 'Neutral',    hex: '#9CA3AF', role: 'neutral' },
    { name: 'Background', hex: '#0f0e17', role: 'background' },
  ],
  typography: { primary: 'Inter', secondary: 'Inter', reasoning: 'Clean modern font' },
  brandVoice: { adjectives: ['Modern'], tone: 'Professional', doList: [], dontList: [] },
  taglines: ['Digitale Exzellenz'],
  logoPrompt: '',
  brandPersonality: 'Premium & Modern',
};

interface BuilderSection {
  id: string;
  componentId: string;
  order: number;
}

export const WebsiteBuilder: React.FC = () => {
  // ── Pipeline Integration (Nile Flow) ──
  const { getActivePipeline, getActivePipelineBranding } = useFunnelStore();
  const activePipeline = getActivePipeline();
  const pipelineBranding = getActivePipelineBranding();

  const clients = getClients();
  const brandedClients = clients.filter((c: Client) => c.brandingData);

  // Branding Engine handoff — auto-select incoming client + expose snippet banner
  const [engineHandoff, setEngineHandoff] = useState<BrandingEngineHandoff | null>(() => loadBrandingEngineHandoff());

  const [selectedClientId, setSelectedClientId] = useState<string>(
    engineHandoff?.clientId || brandedClients[0]?.id || ''
  );
  const activeClient = brandedClients.find((c: Client) => c.id === selectedClientId);
  const activeClientName = activePipeline?.name || activeClient?.clientInfo.name;

  // Branding Priority: Pipeline → Engine Handoff Client → Selected Client → Default
  const sourceBranding: BrandingData = pipelineBranding || activeClient?.brandingData || DEFAULT_BRANDING;
  const [sessionBranding, setSessionBranding] = useState<BrandingData>(sourceBranding);

  useEffect(() => { setSessionBranding(sourceBranding); }, [selectedClientId, pipelineBranding]);

  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [showLibrary, setShowLibrary] = useState(true);
  const [showStylePanel, setShowStylePanel] = useState(true);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [exported, setExported] = useState<string | null>(null);
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    new Set(Object.keys(CATEGORY_META))
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState<string>('hero');
  const [librarySearch, setLibrarySearch] = useState('');

  const canvasWrapperRef = useRef<HTMLDivElement>(null);
  const [customCompsVersion, setCustomCompsVersion] = useState(0);

  const customCompsRaw = localStorage.getItem('mt_custom_components');
  const customComponents = useMemo(() => customCompsRaw ? JSON.parse(customCompsRaw) : [], [customCompsRaw, customCompsVersion]);

  const deleteCustomComponent = (id: string) => {
    const customCompsRaw = localStorage.getItem('mt_custom_components');
    const customComps = customCompsRaw ? JSON.parse(customCompsRaw) : [];
    const filtered = customComps.filter((c: any) => c.id !== id);
    localStorage.setItem('mt_custom_components', JSON.stringify(filtered));
    setCustomCompsVersion(v => v + 1);
  };

  const allRegistry = [
    ...COMPONENT_REGISTRY,
    ...customComponents.map((c: any) => ({
      id: c.id, name: c.name, category: c.category, description: 'Custom Component'
    }))
  ];

  // Group by category
  const byCategory = useMemo(() => {
    return allRegistry.reduce((acc, comp) => {
      const cat = (comp.category as string) || 'extra';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(comp);
      return acc;
    }, {} as Record<string, typeof allRegistry>);
  }, [allRegistry]);

  const filteredRegistry = useMemo(() => {
    if (!librarySearch.trim()) return allRegistry;
    const q = librarySearch.toLowerCase();
    return allRegistry.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  }, [allRegistry, librarySearch]);

  const toggleCategory = (cat: string) => {
    setOpenCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleAutoCompose = () => {
    const defaultIds = buildDefaultPageStructure();
    setSections(defaultIds.map((id, i) => ({
      id: Math.random().toString(36).slice(2, 8),
      componentId: id,
      order: i,
    })));
  };

  const addSection = (componentId: string) => {
    setSections(prev => [...prev, {
      id: Math.random().toString(36).slice(2, 8),
      componentId,
      order: prev.length,
    }]);
    setPickerOpen(false);
  };

  const removeSection = (id: string) => setSections(prev => prev.filter(s => s.id !== id));

  const moveSection = (id: string, direction: 'up' | 'down') => {
    setSections(prev => {
      const idx = prev.findIndex(s => s.id === id);
      if (idx < 0) return prev;
      const newIdx = direction === 'up' ? Math.max(0, idx - 1) : Math.min(prev.length - 1, idx + 1);
      const copy = [...prev];
      [copy[idx], copy[newIdx]] = [copy[newIdx], copy[idx]];
      return copy.map((s, i) => ({ ...s, order: i }));
    });
  };

  const updateSessionColor = (role: string, newHex: string) => {
    setSessionBranding(prev => ({
      ...prev,
      colors: prev.colors.map(c => c.role === role ? { ...c, hex: newHex } : c)
    }));
  };

  // DOM-capture export: exports 1:1 what is visible in the canvas
  const handleExportHTML = () => {
    if (!canvasWrapperRef.current) return;

    // Clone the DOM so we can clean it up
    const clone = canvasWrapperRef.current.cloneNode(true) as HTMLElement;

    // Remove all editor overlay controls
    clone.querySelectorAll('[data-editor]').forEach(el => el.remove());

    const bodyHTML = clone.outerHTML;
    const filename = `${(activeClientName || 'website').toLowerCase().replace(/\s+/g, '-')}.html`;
    const html = buildExportFromDOM(bodyHTML, sessionBranding, activeClientName);
    downloadFile(html, filename, 'text/html');
    setExported('html');
    setTimeout(() => setExported(null), 3000);
  };

  // Picker filtered comps
  const pickerComps = useMemo(() => {
    const base = pickerSearch.trim()
      ? allRegistry.filter(c =>
          c.name.toLowerCase().includes(pickerSearch.toLowerCase()) ||
          c.description?.toLowerCase().includes(pickerSearch.toLowerCase())
        )
      : (byCategory[pickerCategory] || []);
    return base;
  }, [pickerSearch, pickerCategory, byCategory, allRegistry]);

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', background: '#0a0a0a', borderTopLeftRadius: 16 }}>

      {/* ── Active Pipeline Context Banner ── */}
      {activePipeline && (
        <div style={{
          flexShrink: 0, padding: '0.5rem 1rem',
          background: 'linear-gradient(90deg, rgba(16,185,129,0.1), rgba(6,182,212,0.06))',
          borderBottom: '1px solid rgba(16,185,129,0.25)',
          display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap',
        }}>
          <GitBranch size={14} color="#10B981" />
          <span style={{ fontSize: '0.72rem', color: '#e5e5e5', fontWeight: 600 }}>
            Deal: {activePipeline.name}
          </span>
          {activePipeline.targetUrl && (
            <span style={{ fontSize: '0.65rem', color: '#525252' }}>· {activePipeline.targetUrl}</span>
          )}
          {pipelineBranding && (
            <div style={{ display: 'flex', gap: 3, alignItems: 'center', marginLeft: 'auto' }}>
              <span style={{ fontSize: '0.62rem', color: '#525252', marginRight: 4 }}>CI:</span>
              {pipelineBranding.colors.slice(0, 5).map(c => (
                <div key={c.hex} style={{ width: 14, height: 14, borderRadius: 3, background: c.hex, border: '1px solid #333' }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Branding Engine Handoff Banner ── */}
      {engineHandoff && (
        <div style={{
          flexShrink: 0, padding: '0.6rem 1rem',
          background: 'linear-gradient(90deg, rgba(139,92,246,0.12), rgba(244,63,94,0.08))',
          borderBottom: '1px solid rgba(139,92,246,0.3)',
          display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap'
        }}>
          <Sparkles size={15} color="#a78bfa" />
          <div style={{ fontSize: '0.75rem', color: '#e5e5e5', flex: 1, minWidth: 200 }}>
            Import aus <strong>Branding Engine</strong> · {engineHandoff.clientName}
            {engineHandoff.format && <span style={{ color: '#737373', marginLeft: 6 }}>· {String(engineHandoff.format).toUpperCase()}</span>}
          </div>
          {engineHandoff.reactSnippet && (
            <button
              onClick={() => { navigator.clipboard.writeText(engineHandoff.reactSnippet!); }}
              style={{ fontSize: '0.7rem', padding: '0.35rem 0.6rem', borderRadius: 6, background: '#262626', color: '#e5e5e5', border: '1px solid #333', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Code2 size={12} /> React Snippet kopieren
            </button>
          )}
          {engineHandoff.previewUrl && (
            <a href={engineHandoff.previewUrl} target="_blank" rel="noreferrer"
              style={{ fontSize: '0.7rem', padding: '0.35rem 0.6rem', borderRadius: 6, background: '#262626', color: '#e5e5e5', border: '1px solid #333', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Eye size={12} /> Preview
            </a>
          )}
          <button
            onClick={() => { clearBrandingEngineHandoff(); setEngineHandoff(null); }}
            style={{ background: 'transparent', border: 'none', color: '#737373', cursor: 'pointer', padding: 4, display: 'flex' }}
            title="Schließen"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* ── IDE HEADER ── */}
      <div style={{ flexShrink: 0, padding: '0.75rem 1rem', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          <div style={{ background: '#141414', padding: '0.5rem', borderRadius: 8, border: '1px solid #262626', flexShrink: 0 }}>
            <LayoutTemplate size={20} color="#f43f5e" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#e5e5e5', whiteSpace: 'nowrap' }}>Website Builder</h1>
            <div style={{ fontSize: '0.65rem', color: '#525252', marginTop: 1 }}>
              {sections.length > 0 ? `${sections.length} Sektionen • Export = 1:1 Preview` : 'Kein Inhalt — KI Build oder manuell aufbauen'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {brandedClients.length > 0 && (
            <select
              className="form-select"
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
              style={{ height: 30, fontSize: '0.72rem', background: '#141414', borderColor: '#262626', color: '#e5e5e5', borderRadius: 6, padding: '0 0.5rem' }}
            >
              <option value="">Standard Branding</option>
              {brandedClients.map((c: Client) => (
                <option key={c.id} value={c.id}>{c.clientInfo?.name}</option>
              ))}
            </select>
          )}

          <div style={{ display: 'flex', gap: '0.25rem', background: '#141414', padding: 3, borderRadius: 6, border: '1px solid #262626' }}>
            <button
              onClick={() => setPreviewMode('desktop')}
              title="Desktop Preview"
              style={{ padding: '0.2rem 0.45rem', borderRadius: 4, background: previewMode === 'desktop' ? '#262626' : 'transparent', color: previewMode === 'desktop' ? '#fff' : '#525252', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <Monitor size={13} />
            </button>
            <button
              onClick={() => setPreviewMode('mobile')}
              title="Mobile Preview (375px)"
              style={{ padding: '0.2rem 0.45rem', borderRadius: 4, background: previewMode === 'mobile' ? '#262626' : 'transparent', color: previewMode === 'mobile' ? '#fff' : '#525252', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <Smartphone size={13} />
            </button>
          </div>

          <button
            className="btn-secondary"
            onClick={() => setShowLibrary(!showLibrary)}
            title="Components Library ein/aus"
            style={{ padding: '0.3rem 0.55rem', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: showLibrary ? 1 : 0.5 }}
          >
            <Layers size={13} /> <span style={{ display: 'none' }}>Library</span>
          </button>

          <button
            className="btn-secondary"
            onClick={() => setShowStylePanel(!showStylePanel)}
            title="Style Panel ein/aus"
            style={{ padding: '0.3rem 0.55rem', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: showStylePanel ? 1 : 0.5 }}
          >
            <Sliders size={13} />
          </button>

          <button
            className="btn-secondary"
            onClick={handleAutoCompose}
            title="KI generiert optimale Seitenstruktur"
            style={{ padding: '0.3rem 0.65rem', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          >
            <Sparkles size={13} /> KI Build
          </button>

          <button
            className="btn-primary"
            onClick={handleExportHTML}
            disabled={sections.length === 0}
            title="HTML exportieren — 1:1 Preview"
            style={{ padding: '0.3rem 0.75rem', fontSize: '0.72rem', display: 'flex', alignItems: 'center', gap: '0.35rem', background: exported === 'html' ? '#16a34a' : undefined, borderColor: exported === 'html' ? '#16a34a' : undefined }}
          >
            {exported === 'html' ? <><Check size={13} /> Exportiert!</> : <><Download size={13} /> HTML Export</>}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>

        {/* ── LEFT PANE: LIBRARY ── */}
        <AnimatePresence>
          {showLibrary && (
            <motion.div
              key="library"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ flexShrink: 0, borderRight: '1px solid #1a1a1a', background: '#080808', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              {/* Library Header + Search */}
              <div style={{ padding: '0.75rem', borderBottom: '1px solid #1a1a1a' }}>
                <div style={{ fontWeight: 700, fontSize: '0.72rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Layers size={11} /> Components ({allRegistry.length})
                </div>
                <div style={{ position: 'relative' }}>
                  <Search size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#525252' }} />
                  <input
                    value={librarySearch}
                    onChange={e => setLibrarySearch(e.target.value)}
                    placeholder="Suchen…"
                    style={{ width: '100%', padding: '0.35rem 0.5rem 0.35rem 1.6rem', background: '#141414', border: '1px solid #262626', borderRadius: 6, color: '#e5e5e5', fontSize: '0.72rem', outline: 'none' }}
                  />
                </div>
              </div>

              {/* Category Accordion or Search Results */}
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {librarySearch.trim() ? (
                  <div style={{ padding: '0.5rem' }}>
                    {filteredRegistry.length === 0 ? (
                      <div style={{ padding: '1.5rem', textAlign: 'center', color: '#525252', fontSize: '0.72rem' }}>Keine Treffer</div>
                    ) : filteredRegistry.map(comp => {
                      const meta = (CATEGORY_META as any)[comp.category] || { icon: '✨', color: '#06B6D4' };
                      return (
                        <ComponentListItem key={comp.id} comp={comp} meta={meta} isUsed={sections.some(s => s.componentId === comp.id)} onAdd={addSection} />
                      );
                    })}
                  </div>
                ) : (
                  Object.entries(CATEGORY_META).map(([cat, meta]) => {
                    const comps = byCategory[cat] || [];
                    if (comps.length === 0) return null;
                    const isOpen = openCategories.has(cat);
                    return (
                      <div key={cat}>
                        <button
                          onClick={() => toggleCategory(cat)}
                          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', background: 'transparent', border: 'none', borderBottom: '1px solid #111', cursor: 'pointer', color: '#737373' }}
                        >
                          <span style={{ fontSize: '0.85rem' }}>{meta.icon}</span>
                          <span style={{ flex: 1, fontSize: '0.7rem', fontWeight: 700, textAlign: 'left', color: isOpen ? '#a3a3a3' : '#525252' }}>{meta.label}</span>
                          <span style={{ fontSize: '0.6rem', background: '#1a1a1a', borderRadius: 4, padding: '0.1rem 0.4rem', color: '#525252' }}>{comps.length}</span>
                          <ChevronDownIcon size={10} style={{ transform: isOpen ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform 0.2s' }} />
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                              style={{ overflow: 'hidden' }}
                            >
                              <div style={{ padding: '0.25rem 0.5rem 0.5rem' }}>
                                {comps.map((comp: any) => (
                                  <ComponentListItem key={comp.id} comp={comp} meta={meta} isUsed={sections.some(s => s.componentId === comp.id)} onAdd={addSection} />
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── CENTER PANE: CANVAS ── */}
        <div style={{ flex: 1, minWidth: 0, overflowY: 'auto', overflowX: 'hidden', background: '#161616', position: 'relative' }}>
          <div style={{ padding: previewMode === 'mobile' ? '1.5rem' : '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

            {sections.length === 0 ? (
              /* Empty State */
              <div style={{ margin: 'auto', textAlign: 'center', padding: '3rem 2rem' }}>
                <div style={{ width: 64, height: 64, borderRadius: 16, background: '#141414', border: '1px solid #262626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                  <LayoutTemplate size={28} color="#333" />
                </div>
                <p style={{ fontSize: '0.9rem', color: '#525252', marginBottom: '0.5rem', fontWeight: 600 }}>Canvas ist leer</p>
                <p style={{ fontSize: '0.75rem', color: '#333', marginBottom: '2rem' }}>KI Build für automatische Struktur, oder Komponenten einzeln hinzufügen.</p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleAutoCompose}
                    className="btn-primary"
                    style={{ fontSize: '0.8rem', padding: '0.6rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Sparkles size={14} /> KI Build
                  </button>
                  <button
                    onClick={() => setPickerOpen(true)}
                    className="btn-secondary"
                    style={{ fontSize: '0.8rem', padding: '0.6rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <Plus size={14} /> Manuell aufbauen
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Preview wrapper — canvasWrapperRef captures this for export */}
                <div
                  ref={canvasWrapperRef}
                  style={{
                    width: previewMode === 'mobile' ? 375 : '100%',
                    background: '#fff',
                    borderRadius: previewMode === 'mobile' ? 40 : 8,
                    overflow: 'hidden',
                    border: previewMode === 'mobile' ? '12px solid #000' : '1px solid #262626',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  }}
                >
                  {/* CSS variables wrapper — included in export */}
                  <div style={sessionBranding.colors.reduce((acc, c) => ({ ...acc, ['--' + c.role]: c.hex }), {
                    '--font-primary': sessionBranding.typography.primary + ', sans-serif',
                    '--font-secondary': sessionBranding.typography.secondary + ', sans-serif',
                  } as React.CSSProperties)}>
                    {sections.map((s, idx) => {
                      const Comp = COMPONENT_MAP[s.componentId];
                      const custom = customComponents.find((c: any) => c.id === s.componentId);
                      const meta = (CATEGORY_META as any)[(allRegistry.find(r => r.id === s.componentId)?.category) || ''] || { icon: '✨', label: '' };

                      return (
                        <div key={s.id} style={{ position: 'relative' }}>
                          {/* Editor overlay — removed on export */}
                          <div
                            data-editor="true"
                            style={{
                              position: 'absolute', top: 8, right: 8, display: 'flex', gap: '0.25rem',
                              background: 'rgba(0,0,0,0.85)', border: '1px solid #333', padding: '3px 5px', borderRadius: 6,
                              zIndex: 20, alignItems: 'center', backdropFilter: 'blur(4px)'
                            }}
                          >
                            <span style={{ fontSize: '0.6rem', color: '#737373', marginRight: '0.25rem', fontWeight: 600 }}>
                              {meta.icon} {allRegistry.find(r => r.id === s.componentId)?.name || s.componentId}
                            </span>
                            <button
                              onClick={() => moveSection(s.id, 'up')}
                              disabled={idx === 0}
                              style={{ padding: '2px 4px', background: 'transparent', border: 'none', color: idx === 0 ? '#333' : '#a3a3a3', cursor: idx === 0 ? 'default' : 'pointer', borderRadius: 3, display: 'flex' }}
                              title="Nach oben"
                            >
                              <ChevronUp size={12} />
                            </button>
                            <button
                              onClick={() => moveSection(s.id, 'down')}
                              disabled={idx === sections.length - 1}
                              style={{ padding: '2px 4px', background: 'transparent', border: 'none', color: idx === sections.length - 1 ? '#333' : '#a3a3a3', cursor: idx === sections.length - 1 ? 'default' : 'pointer', borderRadius: 3, display: 'flex' }}
                              title="Nach unten"
                            >
                              <ChevronDown size={12} />
                            </button>
                            <button
                              onClick={() => removeSection(s.id)}
                              style={{ padding: '2px 4px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', borderRadius: 3, display: 'flex' }}
                              title="Entfernen"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          {s.componentId.startsWith('custom-') && custom ? (
                            <section dangerouslySetInnerHTML={{ __html: custom.htmlCode }} />
                          ) : (
                            Comp && <Comp branding={sessionBranding} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Add Section button below canvas */}
                <div style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>
                  <button
                    onClick={() => setPickerOpen(true)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem',
                      padding: '0.6rem 1.5rem', borderRadius: 8,
                      background: '#141414', border: '1px dashed #333',
                      color: '#737373', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#525252'; e.currentTarget.style.color = '#a3a3a3'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#333'; e.currentTarget.style.color = '#737373'; }}
                  >
                    <Plus size={14} /> Sektion hinzufügen
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── RIGHT PANE: SESSION STYLES ── */}
        <AnimatePresence>
          {showStylePanel && (
            <motion.div
              key="styles"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ flexShrink: 0, background: '#080808', borderLeft: '1px solid #1a1a1a', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
            >
              <div style={{ padding: '0.75rem', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: '0.72rem', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Sliders size={11} /> Session Styles
                </div>
                <button
                  onClick={() => setSessionBranding(sourceBranding)}
                  title="Auf Original zurücksetzen"
                  style={{ background: 'transparent', border: 'none', color: '#525252', cursor: 'pointer', display: 'flex' }}
                >
                  <RefreshCw size={11} />
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Colors */}
                <div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#525252', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Farben (Live)</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {sessionBranding.colors.map(c => (
                      <div key={c.role} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <input
                          type="color"
                          value={c.hex}
                          onChange={e => updateSessionColor(c.role, e.target.value)}
                          style={{ width: 22, height: 22, padding: 0, border: 'none', borderRadius: 4, cursor: 'pointer', background: 'transparent' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.72rem', color: '#e5e5e5', fontWeight: 500 }}>{c.name}</div>
                          <div style={{ fontSize: '0.6rem', color: '#525252', fontFamily: 'monospace' }}>{c.hex}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Typography */}
                <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: '1rem' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#525252', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.6rem' }}>Typografie</div>
                  <div style={{ fontSize: '0.72rem', color: '#737373', background: '#111', padding: '0.6rem', borderRadius: 6, border: '1px solid #1a1a1a', lineHeight: 1.7 }}>
                    <span style={{ color: '#525252' }}>Heading:</span> {sessionBranding.typography.primary}<br/>
                    <span style={{ color: '#525252' }}>Body:</span> {sessionBranding.typography.secondary}
                  </div>
                </div>

                {/* Info */}
                <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: '1rem' }}>
                  <div style={{ fontSize: '0.65rem', color: '#ef4444', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', padding: '0.6rem', borderRadius: 6, lineHeight: 1.6 }}>
                    <strong>Session Only</strong><br/>
                    Änderungen sind temporär und überschreiben nicht die Kundendaten.
                  </div>
                </div>

                {/* Export Info */}
                {sections.length > 0 && (
                  <div style={{ borderTop: '1px solid #1a1a1a', paddingTop: '1rem' }}>
                    <div style={{ fontSize: '0.65rem', color: '#4ADE80', background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)', padding: '0.6rem', borderRadius: 6, lineHeight: 1.6 }}>
                      <strong>Export Ready</strong><br/>
                      {sections.length} Sektionen • HTML exportieren = 1:1 diese Ansicht
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── COMPONENT PICKER MODAL ── */}
      <AnimatePresence>
        {pickerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPickerOpen(false)}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              style={{
                position: 'absolute', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)',
                zIndex: 101, width: '90%', maxWidth: 700,
                background: '#0e0e0e', border: '1px solid #262626', borderRadius: 16,
                boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
                overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 500,
              }}
            >
              {/* Picker Header */}
              <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #1a1a1a', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={13} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#525252' }} />
                  <input
                    autoFocus
                    value={pickerSearch}
                    onChange={e => setPickerSearch(e.target.value)}
                    placeholder="Komponente suchen oder Kategorie wählen…"
                    style={{ width: '100%', padding: '0.4rem 0.5rem 0.4rem 1.8rem', background: '#141414', border: '1px solid #262626', borderRadius: 8, color: '#e5e5e5', fontSize: '0.82rem', outline: 'none' }}
                  />
                </div>
                <button onClick={() => setPickerOpen(false)} style={{ background: 'transparent', border: 'none', color: '#737373', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}>
                  <X size={16} />
                </button>
              </div>

              {/* Category tabs */}
              {!pickerSearch.trim() && (
                <div style={{ display: 'flex', gap: '0.25rem', padding: '0.5rem 0.75rem', overflowX: 'auto', borderBottom: '1px solid #1a1a1a', flexShrink: 0 }}>
                  {Object.entries(CATEGORY_META).map(([cat, meta]) => (
                    <button
                      key={cat}
                      onClick={() => setPickerCategory(cat)}
                      style={{
                        padding: '0.3rem 0.65rem', borderRadius: 6, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
                        background: pickerCategory === cat ? '#262626' : 'transparent',
                        color: pickerCategory === cat ? '#fff' : '#525252',
                        fontSize: '0.7rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem',
                        transition: 'all 0.15s'
                      }}
                    >
                      {meta.icon} {meta.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Component Grid */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '0.5rem', alignContent: 'start' }}>
                {pickerComps.length === 0 ? (
                  <div style={{ gridColumn: '1/-1', padding: '2rem', textAlign: 'center', color: '#525252', fontSize: '0.78rem' }}>
                    Keine Komponenten gefunden
                  </div>
                ) : pickerComps.map((comp: any) => {
                  const meta = (CATEGORY_META as any)[comp.category] || { icon: '✨', color: '#06B6D4', label: 'Extra' };
                  const isUsed = sections.some(s => s.componentId === comp.id);
                  return (
                    <button
                      key={comp.id}
                      onClick={() => addSection(comp.id)}
                      style={{
                        padding: '0.75rem', borderRadius: 8, textAlign: 'left',
                        background: isUsed ? '#141414' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${isUsed ? '#262626' : '#1a1a1a'}`,
                        cursor: 'pointer', transition: 'all 0.15s',
                        display: 'flex', flexDirection: 'column', gap: '0.3rem',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#141414'; e.currentTarget.style.borderColor = '#333'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = isUsed ? '#141414' : 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = isUsed ? '#262626' : '#1a1a1a'; }}
                    >
                      <div style={{ fontSize: '1.1rem', marginBottom: '0.1rem' }}>{meta.icon}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e5e5e5' }}>{comp.name}</div>
                      <div style={{ fontSize: '0.65rem', color: '#525252', lineHeight: 1.4 }}>{comp.description}</div>
                      {isUsed && <div style={{ fontSize: '0.6rem', color: '#4ADE80', marginTop: '0.2rem' }}>✓ Im Canvas</div>}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// Sub-component for library list items
const ComponentListItem: React.FC<{
  comp: any;
  meta: any;
  isUsed: boolean;
  onAdd: (id: string) => void;
}> = ({ comp, meta, isUsed, onAdd }) => (
  <button
    onClick={() => onAdd(comp.id)}
    style={{
      display: 'flex', alignItems: 'center', gap: '0.5rem',
      padding: '0.45rem 0.6rem', borderRadius: 6,
      background: 'transparent', border: '1px solid transparent',
      cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.1s',
      color: isUsed ? '#a3a3a3' : '#737373',
    }}
    onMouseEnter={e => { e.currentTarget.style.background = '#141414'; e.currentTarget.style.borderColor = '#1a1a1a'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
  >
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontWeight: 600, fontSize: '0.72rem', color: isUsed ? '#e5e5e5' : '#a3a3a3', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{comp.name}</div>
    </div>
    {isUsed
      ? <Check size={11} color="#4ADE80" />
      : <Plus size={11} color="#525252" />
    }
  </button>
);
