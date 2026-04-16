export interface BrandingData {
  colors: BrandColor[];
  typography: { primary: string; secondary: string; reasoning: string; };
  brandVoice: { adjectives: string[]; tone: string; doList: string[]; dontList: string[]; };
  taglines: string[];
  logoPrompt: string;
  logoUrl?: string;
  brandPersonality: string;
}

export interface BrandColor {
  name: string;
  hex: string;
  role: 'primary' | 'secondary' | 'accent' | 'neutral' | 'background';
}

export interface ClientInfo {
  name: string; industry: string; audience: string; description: string;
  tone: number; luxury: number; colorMood: string; logoStyle: string;
  references: string; automations?: string[];
}

export interface Client {
  id: string; createdAt: string; status: 'progress' | 'done' | 'live';
  clientInfo: ClientInfo; brandingData?: BrandingData;
  logoImages?: string[]; selectedLogo?: number; selectedTagline?: number;
}

export type Page =
  | 'dashboard' | 'new-project' | 'clients'
  | 'audit'    | 'branding'  | 'team'
  | 'crm'      | 'calendar'  | 'quotes'
  | 'timetracker' | 'settings' | 'hub'
  | 'analytics' | 'security' | 'handbook'
  | 'messenger' | 'codevault'
  | 'games' | 'subscriptions' | 'onboarding' | 'tools' | 'fragebogen'
  | 'component-library' | 'website-builder' | 'funnel' | 'component-builder'
  | 'branding-engine' | 'creation-god' | 'deliverables'
  | 'website-generator';

export interface AuditRecord {
  id: string; url: string; imageBase64?: string; emailPitch: string;
  uxFlaws: string[]; createdAt: string; status: 'draft' | 'sent';
}

// ── Team Board ──────────────────────────────────────────────
export type TaskStatus = 'backlog' | 'in-progress' | 'review' | 'done';

export interface TeamTask {
  id: string; title: string; description?: string; assignee?: string;
  project?: string; priority: 'low' | 'medium' | 'high';
  dueDate?: string; status: TaskStatus; createdAt: string;
  tags?: string[]; linkedLeadId?: string; linkedQuoteId?: string;
}

// ── CRM ─────────────────────────────────────────────────────
export type LeadStatus = 'lead' | 'contacted' | 'proposal' | 'client' | 'archive';

export interface Lead {
  id: string; name: string; company: string; email: string;
  phone?: string; value?: number; status: LeadStatus;
  notes?: string; source?: string; createdAt: string; updatedAt: string;
}

// ── Content Calendar ─────────────────────────────────────────
export type PostPlatform = 'instagram' | 'tiktok' | 'linkedin' | 'youtube' | 'facebook' | 'other';
export type PostStatus   = 'idea' | 'in-progress' | 'ready' | 'published';

export interface ContentPost {
  id: string; title: string; description?: string; platform: PostPlatform;
  status: PostStatus; scheduledDate: string; assignee?: string;
  project?: string; createdAt: string;
}

// ── Quote Generator ──────────────────────────────────────────
export interface QuoteItem {
  id: string; description: string; quantity: number; unitPrice: number;
}

export interface Quote {
  id: string; clientName: string; clientEmail?: string;
  items: QuoteItem[]; discount?: number; validUntil?: string;
  notes?: string; status: 'draft' | 'sent' | 'accepted' | 'rejected';
  createdAt: string;
}

// ── Time Tracker ─────────────────────────────────────────────
export interface TimeEntry {
  id: string; project: string; description?: string;
  startTime: string; endTime?: string; durationMinutes?: number;
  assignee?: string; createdAt: string;
}

// ── Code Vault ───────────────────────────────────────────────
export type CodeLanguage = 'tsx' | 'ts' | 'js' | 'jsx' | 'css' | 'html' | 'json' | 'python' | 'bash' | 'other';
export type CodeCategory = 'component' | 'hook' | 'util' | 'api' | 'style' | 'config' | 'template' | 'snippet' | 'kunden';

export interface CodeSnippet {
  id: string;
  title: string;
  description?: string;
  language: CodeLanguage;
  category: CodeCategory;
  content: string;
  tags: string[];
  author: string;
  authorId: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

// ── Activity Feed ─────────────────────────────────────────────
export type ActivityType = 
  | 'task_created' | 'task_updated' | 'task_done'
  | 'lead_created' | 'lead_promoted' | 'lead_updated' | 'lead_won'
  | 'quote_sent'   | 'quote_accepted' | 'quote_rejected'
  | 'message_sent' | 'file_uploaded' | 'snippet_created';

export interface ActivityEntry {
  id: string;
  type: ActivityType;
  actor: string;   // user name
  actorId: string;
  subject: string; // e.g. task title or lead name
  detail?: string;
  linkedId?: string;
  linkedPage?: Page;
  createdAt: string;
}

// ── Subscriptions ───────────────────────────────────────────
export type SubStatus = 'active' | 'cancelled' | 'expiring';
export interface Subscription {
  id: string;
  name: string;
  provider: string;
  cost: number;
  cycle: 'monthly' | 'yearly';
  startDate: string;
  renewalDate: string;
  category: 'hosting' | 'tools' | 'marketing' | 'design' | 'ai' | 'other';
  notes?: string;
  cancelUrl?: string;
}

// ── File Attachments ──────────────────────────────────────────
export interface FileAttachment {
  id: string;
  name: string;
  size: number;     // bytes
  mimeType: string;
  url: string;      // public Supabase Storage URL
  uploadedBy: string;
  channelId?: string; // if attached to messenger channel
  taskId?: string;
  createdAt: string;
}

export interface BrandingTask { clientInfo: ClientInfo; aiContext: string; }
