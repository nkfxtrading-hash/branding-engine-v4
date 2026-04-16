/**
 * Funnel Pipeline Store — Zustand + Supabase Write-Through
 * Central nervous system: Lead → Branding → Components → Website → Launch
 * 
 * Architecture:
 * - Supabase is primary storage (live, real-time, shareable)
 * - localStorage is write-through cache (offline fallback, instant reads)
 * - On load: try Supabase first → fallback to localStorage
 * - On write: update local state + localStorage + Supabase (async, non-blocking)
 */
import { create } from 'zustand';
import type { FunnelPipeline, FunnelStage, WebsitePage, PageSection, AutomationLog, PipelineAuditResult } from '../types/funnelTypes';
import type { BrandingData } from '../types/branding';
import { uid, now } from '../services/storage';
import { supabase } from '../services/supabase';

const LS_KEY = 'mt_funnel_pipelines_v1';
const TABLE  = 'funnel_pipelines';

// ── LocalStorage cache ──────────────────────────────────────
function lsLoad(): FunnelPipeline[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
}
function lsSave(data: FunnelPipeline[]) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch {}
}

// ── Supabase helpers (silent fail) ──────────────────────────
async function sbLoad(): Promise<FunnelPipeline[] | null> {
  try {
    const { data, error } = await supabase.from(TABLE).select('*').order('updatedAt', { ascending: false });
    if (error || !data) return null;
    return data as FunnelPipeline[];
  } catch { return null; }
}

async function sbUpsert(pipeline: FunnelPipeline): Promise<void> {
  try {
    await supabase.from(TABLE).upsert(pipeline, { onConflict: 'id' });
  } catch {}
}

async function sbDelete(id: string): Promise<void> {
  try {
    await supabase.from(TABLE).delete().eq('id', id);
  } catch {}
}

// ── Store ───────────────────────────────────────────────────
interface FunnelState {
  pipelines: FunnelPipeline[];
  activePipelineId: string | null;
  supabaseConnected: boolean;
  lastSyncAt: string | null;

  // CRUD
  loadPipelines: () => Promise<void>;
  createPipeline: (name: string, leadId?: string, revenue?: number) => FunnelPipeline;
  updatePipeline: (id: string, updates: Partial<FunnelPipeline>) => void;
  deletePipeline: (id: string) => void;

  // Stage
  setStage: (id: string, stage: FunnelStage) => void;
  setActivePipeline: (id: string | null) => void;
  getActivePipeline: () => FunnelPipeline | null;

  // Discovery / Audit
  saveAuditResult: (pipelineId: string, targetUrl: string, result: PipelineAuditResult) => void;

  // Branding
  attachBranding: (pipelineId: string, clientId: string, brandingJson: BrandingData) => void;
  getActivePipelineBranding: () => BrandingData | null;

  // Components
  toggleComponent: (pipelineId: string, componentId: string) => void;
  setSelectedComponents: (pipelineId: string, componentIds: string[]) => void;

  // Website Builder
  addPage: (pipelineId: string, page: Omit<WebsitePage, 'id'>) => void;
  updatePage: (pipelineId: string, pageId: string, sections: PageSection[]) => void;
  removePage: (pipelineId: string, pageId: string) => void;

  // Automation
  logAutomation: (pipelineId: string, log: Omit<AutomationLog, 'id' | 'pipelineId'>) => void;

  // Stats
  getStageCount: (stage: FunnelStage) => number;
  getTotalRevenue: () => number;
}

export const useFunnelStore = create<FunnelState>((set, get) => ({
  pipelines: [],
  activePipelineId: null,
  supabaseConnected: false,
  lastSyncAt: null,

  // ── Load (Supabase-first, localStorage fallback) ──
  loadPipelines: async () => {
    // Instant: load from cache first for zero-latency UI
    const cached = lsLoad();
    if (cached.length > 0) set({ pipelines: cached });

    // Then try Supabase (async, non-blocking)
    const remote = await sbLoad();
    if (remote) {
      lsSave(remote);
      set({ pipelines: remote, supabaseConnected: true, lastSyncAt: now() });
    } else if (cached.length === 0) {
      set({ pipelines: [], supabaseConnected: false });
    }
  },

  // ── Create ──
  createPipeline: (name, leadId, revenue) => {
    const pipeline: FunnelPipeline = {
      id: uid(),
      name,
      leadId,
      stage: 'lead',
      selectedComponents: [],
      websitePages: [],
      automations: [],
      revenue,
      createdAt: now(),
      updatedAt: now(),
    };
    const updated = [pipeline, ...get().pipelines];
    lsSave(updated);
    set({ pipelines: updated });
    // Async Supabase sync
    sbUpsert(pipeline).then(() => set({ lastSyncAt: now(), supabaseConnected: true })).catch(() => {});
    return pipeline;
  },

  // ── Update (local + cache + Supabase) ──
  updatePipeline: (id, updates) => {
    const updated = get().pipelines.map(p =>
      p.id === id ? { ...p, ...updates, updatedAt: now() } : p
    );
    lsSave(updated);
    set({ pipelines: updated });
    // Async Supabase sync
    const target = updated.find(p => p.id === id);
    if (target) sbUpsert(target).then(() => set({ lastSyncAt: now() })).catch(() => {});
  },

  // ── Delete ──
  deletePipeline: (id) => {
    const updated = get().pipelines.filter(p => p.id !== id);
    lsSave(updated);
    set({ pipelines: updated, activePipelineId: get().activePipelineId === id ? null : get().activePipelineId });
    sbDelete(id).catch(() => {});
  },

  // ── Stage ──
  setStage: (id, stage) => get().updatePipeline(id, { stage }),

  setActivePipeline: (id) => set({ activePipelineId: id }),

  getActivePipeline: () => {
    const { pipelines, activePipelineId } = get();
    return pipelines.find(p => p.id === activePipelineId) || null;
  },

  // ── Audit ──
  saveAuditResult: (pipelineId, targetUrl, result) => {
    get().updatePipeline(pipelineId, { targetUrl, auditResult: result });
  },

  // ── Branding ──
  attachBranding: (pipelineId, clientId, brandingJson) => {
    get().updatePipeline(pipelineId, { clientId, brandingJson, stage: 'branding' });
  },

  getActivePipelineBranding: () => {
    const pipeline = get().getActivePipeline();
    return pipeline?.brandingJson ?? null;
  },

  // ── Components ──
  toggleComponent: (pipelineId, componentId) => {
    const pipeline = get().pipelines.find(p => p.id === pipelineId);
    if (!pipeline) return;
    const selected = pipeline.selectedComponents.includes(componentId)
      ? pipeline.selectedComponents.filter(c => c !== componentId)
      : [...pipeline.selectedComponents, componentId];
    get().updatePipeline(pipelineId, { selectedComponents: selected });
  },

  setSelectedComponents: (pipelineId, componentIds) => {
    get().updatePipeline(pipelineId, { selectedComponents: componentIds });
  },

  // ── Website Pages ──
  addPage: (pipelineId, page) => {
    const pipeline = get().pipelines.find(p => p.id === pipelineId);
    if (!pipeline) return;
    const newPage: WebsitePage = { ...page, id: uid() };
    get().updatePipeline(pipelineId, { websitePages: [...pipeline.websitePages, newPage] });
  },

  updatePage: (pipelineId, pageId, sections) => {
    const pipeline = get().pipelines.find(p => p.id === pipelineId);
    if (!pipeline) return;
    const pages = pipeline.websitePages.map(p => p.id === pageId ? { ...p, sections } : p);
    get().updatePipeline(pipelineId, { websitePages: pages });
  },

  removePage: (pipelineId, pageId) => {
    const pipeline = get().pipelines.find(p => p.id === pipelineId);
    if (!pipeline) return;
    get().updatePipeline(pipelineId, { websitePages: pipeline.websitePages.filter(p => p.id !== pageId) });
  },

  // ── Automation ──
  logAutomation: (pipelineId, log) => {
    const pipeline = get().pipelines.find(p => p.id === pipelineId);
    if (!pipeline) return;
    const entry: AutomationLog = { ...log, id: uid(), pipelineId };
    get().updatePipeline(pipelineId, { automations: [entry, ...pipeline.automations] });
  },

  // ── Stats ──
  getStageCount: (stage) => get().pipelines.filter(p => p.stage === stage).length,
  getTotalRevenue: () =>
    get().pipelines
      .filter(p => p.stage === 'launch' || p.stage === 'upsell')
      .reduce((sum, p) => sum + (p.revenue || 0), 0),
}));
