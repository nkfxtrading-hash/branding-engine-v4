/**
 * Funnel Pipeline Types — The Nervous System of Agency OS
 * Connects: Lead → Discovery → Branding → Components → Website → Launch → Upsell
 */
import type { BrandingData, Lead, CodeSnippet } from './branding';

// ── Funnel Stages ──────────────────────────────────────────
export type FunnelStage =
  | 'lead'        // Im CRM erfasst
  | 'discovery'   // Erstkontakt / Research
  | 'branding'    // Branding Wizard läuft
  | 'components'  // Komponenten ausgewählt
  | 'website'     // Website Builder aktiv
  | 'launch'      // Website live
  | 'upsell';     // Nachverkauf aktiv

export const FUNNEL_STAGES: { id: FunnelStage; label: string; color: string; icon: string }[] = [
  { id: 'lead',       label: 'Lead',        color: '#C084FC', icon: '👤' },
  { id: 'discovery',  label: 'Discovery',   color: '#60A5FA', icon: '🔍' },
  { id: 'branding',   label: 'Branding',    color: '#F59E0B', icon: '🎨' },
  { id: 'components', label: 'Komponenten', color: '#06B6D4', icon: '🧩' },
  { id: 'website',    label: 'Website',     color: '#10B981', icon: '🏗️' },
  { id: 'launch',     label: 'Live',        color: '#4ADE80', icon: '🚀' },
  { id: 'upsell',     label: 'Upsell',      color: '#F97316', icon: '📈' },
];

// ── Pipeline Object ────────────────────────────────────────
/** Kompaktes SEO-Audit-Ergebnis das im Deal gespeichert wird */
export interface PipelineAuditResult {
  scores: { seo: number; perf: number; access: number; best: number };
  items: { title: string; status: 'pass' | 'warn' | 'fail'; detail: string; category: string }[];
  meta: { loadTime: number; size: string; links: number; images: number; headings: number };
  pageTitle: string;
  checkedAt: string;
}

export interface FunnelPipeline {
  id: string;
  name: string;                   // z.B. "Dr. Müller Website"
  leadId?: string;                // → CRM Lead
  clientId?: string;              // → Branding Client
  targetUrl?: string;             // Website-URL des Kunden (Discovery → Audit → Branding)
  auditResult?: PipelineAuditResult; // SEO Audit Ergebnis aus Discovery-Phase
  brandingJson?: BrandingData;    // Frozen copy of branding when pushed to pipeline
  selectedComponents: string[];   // IDs from Component Library
  websitePages: WebsitePage[];    // Builder output
  stage: FunnelStage;
  automations: AutomationLog[];
  revenue?: number;               // Deal value
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Website Builder Types ──────────────────────────────────
export interface WebsitePage {
  id: string;
  name: string;
  slug: string;
  sections: PageSection[];
}

export interface PageSection {
  id: string;
  componentId: string;           // Reference to library registry
  props: Record<string, any>;    // Content overrides
  order: number;
}

// ── Component Library Types ────────────────────────────────
export type ComponentCategory =
  | 'hero' | 'features' | 'pricing' | 'contact'
  | 'testimonials' | 'cta' | 'footer' | 'faq'
  | 'navigation' | 'gallery' | 'stats' | 'team';

export interface LibraryComponent {
  id: string;
  name: string;
  description: string;
  category: ComponentCategory;
  tags: string[];
  industries: string[];           // 'all' or specific industries
  thumbnail?: string;
  defaultContent: Record<string, string>;
}

// ── Automation Types ───────────────────────────────────────
export type AutomationType = 'email' | 'task' | 'webhook' | 'notification';
export type AutomationStatus = 'pending' | 'sent' | 'completed' | 'failed';

export interface AutomationLog {
  id: string;
  pipelineId: string;
  type: AutomationType;
  trigger: string;                // e.g. "stage_change:branding"
  status: AutomationStatus;
  subject?: string;
  recipient?: string;
  scheduledAt: string;
  executedAt?: string;
  payload: Record<string, any>;
}

// ── Email Template Types ───────────────────────────────────
export type EmailTemplateId =
  | 'welcome'
  | 'branding_complete'
  | 'website_preview'
  | 'website_live'
  | 'follow_up'
  | 'upsell_offer'
  | 'custom';

export interface EmailTemplate {
  id: EmailTemplateId;
  name: string;
  subject: string;
  bodyTemplate: string;           // Supports {{variables}}
  category: 'onboarding' | 'delivery' | 'sales' | 'follow-up';
}

// ── Typography Types (extended) ────────────────────────────
export interface TypographyScale {
  xs: string;    // 0.75rem
  sm: string;    // 0.875rem
  base: string;  // 1rem
  lg: string;    // 1.125rem
  xl: string;    // 1.25rem
  '2xl': string; // 1.5rem
  '3xl': string; // 1.875rem
  '4xl': string; // 2.25rem
  '5xl': string; // 3rem
}

export interface BrandTypography {
  headingFont: string;
  bodyFont: string;
  scale: TypographyScale;
  letterSpacing: {
    tight: string;
    normal: string;
    wide: string;
  };
  lineHeight: {
    tight: string;
    normal: string;
    relaxed: string;
  };
}
