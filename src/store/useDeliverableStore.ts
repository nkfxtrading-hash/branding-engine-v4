/**
 * Deliverable Store — Finished Client Packages
 * Stores exported website packages with all assets:
 * HTML, React code, branding JSON, SEO report, tutorial
 */
import { create } from 'zustand';
import type { BrandingData } from '../types/branding';
import type { PipelineAuditResult } from '../types/funnelTypes';

const LS_KEY = 'mt_deliverables_v1';

export interface Deliverable {
  id: string;
  name: string;
  createdAt: string;
  pipelineId?: string;

  // Assets
  htmlCode: string;
  reactCode: string;
  brandingJson: BrandingData;
  seoReport?: PipelineAuditResult;

  // Meta
  sectionCount: number;
  templateUsed?: string;
  notes?: string;
}

function load(): Deliverable[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
}
function save(data: Deliverable[]): void {
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch {}
}

interface DeliverableState {
  deliverables: Deliverable[];
  loadDeliverables: () => void;
  addDeliverable: (d: Deliverable) => void;
  removeDeliverable: (id: string) => void;
  updateNotes: (id: string, notes: string) => void;
}

export const useDeliverableStore = create<DeliverableState>((set, get) => ({
  deliverables: load(),

  loadDeliverables: () => set({ deliverables: load() }),

  addDeliverable: (d) => {
    const updated = [d, ...get().deliverables];
    save(updated);
    set({ deliverables: updated });
  },

  removeDeliverable: (id) => {
    const updated = get().deliverables.filter(d => d.id !== id);
    save(updated);
    set({ deliverables: updated });
  },

  updateNotes: (id, notes) => {
    const updated = get().deliverables.map(d => d.id === id ? { ...d, notes } : d);
    save(updated);
    set({ deliverables: updated });
  },
}));
