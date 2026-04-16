/**
 * Medientrupp Agency OS — Cloud Storage Service
 * All data persisted in Supabase. localStorage used as fallback/cache only.
 */
import { supabase } from './supabase';
import {
  TeamTask,
  Lead,
  ContentPost,
  Quote,
  TimeEntry,
  CodeSnippet,
  ActivityEntry,
  ActivityType,
  Client,
  ClientInfo,
  BrandingData,
  Page,
} from '../types/branding';

// ── ID / Timestamp helpers ──────────────────────────────────────
export const uid  = () => Math.random().toString(36).slice(2, 10);
export const now  = () => new Date().toISOString();

// ── Settings (stays local — per-device config) ──────────────────
const SETTINGS_KEY = 'mt_settings_v2';
export const BRANDING_ENGINE_HANDOFF_KEY = 'mt_branding_engine_handoff';

const DEFAULT_SETTINGS: Settings = {
  makeBrandingWebhookUrl: '',
  makeAuditWebhookUrl: '',
  resendApiKey: '',
  googlePsiKey: '',
  tavilyApiKey: '',
  agencyName: 'Medientrupp',
  teamMembers: ['Georg', 'Lukas', 'Nikita', 'Nick', 'Christian'],
  projects: ['KI Website Starter', 'Enterprise Web-OS', 'Branding Blueprint', 'Make.com Automation'],
};

export interface Settings {
  makeBrandingWebhookUrl: string;
  makeAuditWebhookUrl: string;
  resendApiKey: string;
  googlePsiKey: string;
  tavilyApiKey: string;
  agencyName: string;
  teamMembers: string[];
  projects: string[];
}

export interface BrandingEngineHandoff {
  clientId: string;
  clientName: string;
  reactSnippet?: string;
  htmlSnippet?: string;
  previewUrl?: string;
  format: 'png' | 'svg' | 'html' | 'react';
  timestamp: number;
}

export function getSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// ── LocalStorage cache helpers (offline fallback) ───────────────
function lsLoad<T>(key: string): T[] {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function lsSave<T>(key: string, data: T[]): void {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { void 0; }
}

// ── Generic Supabase CRUD (async) ───────────────────────────────
async function sbGetAll<T>(table: string): Promise<T[]> {
  const { data, error } = await supabase.from(table).select('*').order('createdAt', { ascending: false });
  if (error || !data) return [];
  return data as T[];
}

async function sbInsert<T extends { id: string }>(table: string, row: T): Promise<void> {
  await supabase.from(table).insert(row);
}

async function sbUpdate<T extends { id: string }>(table: string, row: T): Promise<void> {
  await supabase.from(table).update(row).eq('id', row.id);
}

async function sbDelete(table: string, id: string): Promise<void> {
  await supabase.from(table).delete().eq('id', id);
}

// ══════════════════════════════════════════════════════════════
// TASKS — Sync versions (used by TeamBoard)
// ══════════════════════════════════════════════════════════════
const TASKS_LS = 'mt_tasks_v2';

export function getTasks(): TeamTask[] { return lsLoad<TeamTask>(TASKS_LS); }

export async function getTasksAsync(): Promise<TeamTask[]> {
  const data = await sbGetAll<TeamTask>('tasks');
  lsSave(TASKS_LS, data);
  return data;
}

export function createTask(partial: Omit<TeamTask, 'id' | 'createdAt'>): TeamTask {
  const t = { ...partial, id: uid(), createdAt: now() } as TeamTask;
  const all = getTasks();
  all.unshift(t);
  lsSave(TASKS_LS, all);
  // Async to Supabase
  sbInsert('tasks', t);
  return t;
}

export function updateTask(updated: TeamTask): void {
  const all = getTasks().map(t => t.id === updated.id ? updated : t);
  lsSave(TASKS_LS, all);
  sbUpdate('tasks', updated);
}

export function deleteTask(id: string): void {
  lsSave(TASKS_LS, getTasks().filter(t => t.id !== id));
  sbDelete('tasks', id);
}

// ── Keep saveTasks for any legacy callers ──
export function saveTasks(tasks: TeamTask[]): void { lsSave(TASKS_LS, tasks); }

// ══════════════════════════════════════════════════════════════
// LEADS — Sync versions (used by CRM)
// ══════════════════════════════════════════════════════════════
const LEADS_LS = 'mt_leads_v2';

export function getLeads(): Lead[] { return lsLoad<Lead>(LEADS_LS); }

export async function getLeadsAsync(): Promise<Lead[]> {
  const data = await sbGetAll<Lead>('leads');
  lsSave(LEADS_LS, data);
  return data;
}

export function createLead(partial: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Lead {
  const l = { ...partial, id: uid(), createdAt: now(), updatedAt: now() } as Lead;
  const all = getLeads();
  all.unshift(l);
  lsSave(LEADS_LS, all);
  sbInsert('leads', l);
  return l;
}

export function updateLead(updated: Lead): void {
  updated.updatedAt = now();
  lsSave(LEADS_LS, getLeads().map(l => l.id === updated.id ? updated : l));
  sbUpdate('leads', updated);
}

export function deleteLead(id: string): void {
  lsSave(LEADS_LS, getLeads().filter(l => l.id !== id));
  sbDelete('leads', id);
}

export function saveLeads(leads: Lead[]): void { lsSave(LEADS_LS, leads); }

// ══════════════════════════════════════════════════════════════
// QUOTES — Sync versions
// ══════════════════════════════════════════════════════════════
const QUOTES_LS = 'mt_quotes_v2';

export function getQuotes(): Quote[] { return lsLoad<Quote>(QUOTES_LS); }

export async function getQuotesAsync(): Promise<Quote[]> {
  const data = await sbGetAll<Quote>('quotes');
  lsSave(QUOTES_LS, data);
  return data;
}

export function createQuote(partial: Omit<Quote, 'id' | 'createdAt'>): Quote {
  const q = { ...partial, id: uid(), createdAt: now() } as Quote;
  const all = getQuotes();
  all.unshift(q);
  lsSave(QUOTES_LS, all);
  sbInsert('quotes', q);
  return q;
}

export function updateQuote(updated: Quote): void {
  lsSave(QUOTES_LS, getQuotes().map(q => q.id === updated.id ? updated : q));
  sbUpdate('quotes', updated);
}

export function deleteQuote(id: string): void {
  lsSave(QUOTES_LS, getQuotes().filter(q => q.id !== id));
  sbDelete('quotes', id);
}

export function saveQuotes(quotes: Quote[]): void { lsSave(QUOTES_LS, quotes); }

// ══════════════════════════════════════════════════════════════
// POSTS — Content Calendar / Design Pipeline
// ══════════════════════════════════════════════════════════════
const POSTS_LS = 'mt_posts_v2';

export function getPosts(): ContentPost[] { return lsLoad<ContentPost>(POSTS_LS); }

export async function getPostsAsync(): Promise<ContentPost[]> {
  const data = await sbGetAll<ContentPost>('posts');
  lsSave(POSTS_LS, data);
  return data;
}

export function createPost(partial: Omit<ContentPost, 'id' | 'createdAt'>): ContentPost {
  const p = { ...partial, id: uid(), createdAt: now() } as ContentPost;
  const all = getPosts();
  all.unshift(p);
  lsSave(POSTS_LS, all);
  sbInsert('posts', p);
  return p;
}

export function updatePost(updated: ContentPost): void {
  lsSave(POSTS_LS, getPosts().map(p => p.id === updated.id ? updated : p));
  sbUpdate('posts', updated);
}

export function deletePost(id: string): void {
  lsSave(POSTS_LS, getPosts().filter(p => p.id !== id));
  sbDelete('posts', id);
}

export function savePosts(posts: ContentPost[]): void { lsSave(POSTS_LS, posts); }

// ══════════════════════════════════════════════════════════════
// TIME ENTRIES — Local only for now (per-user, no cross-sync needed)
// ══════════════════════════════════════════════════════════════
const TIME_LS = 'mt_time_v2';

export function getTimeEntries(): TimeEntry[] { return lsLoad<TimeEntry>(TIME_LS); }
export function saveTimeEntries(entries: TimeEntry[]): void { lsSave(TIME_LS, entries); }
export function createTimeEntry(partial: Omit<TimeEntry, 'id' | 'createdAt'>): TimeEntry {
  const e = { ...partial, id: uid(), createdAt: now() } as TimeEntry;
  const all = getTimeEntries();
  all.unshift(e);
  saveTimeEntries(all);
  return e;
}
export function updateTimeEntry(updated: TimeEntry): void {
  saveTimeEntries(getTimeEntries().map(e => e.id === updated.id ? updated : e));
}
export function deleteTimeEntry(id: string): void {
  saveTimeEntries(getTimeEntries().filter(e => e.id !== id));
}

// ══════════════════════════════════════════════════════════════
// CLIENTS — Branding projects (local, heavy JSON — no realtime needed)
// ══════════════════════════════════════════════════════════════
const CLIENTS_KEY = 'mt_clients_v2';

export function getClients(): Client[] { return lsLoad<Client>(CLIENTS_KEY); }
export function getClientById(id: string): Client | undefined {
  return getClients().find((client) => client.id === id);
}
export function saveClientItem(c: Client): Client {
  const all = getClients();
  const idx = all.findIndex((x) => x.id === c.id);
  if (idx >= 0) all[idx] = c; else all.unshift(c);
  lsSave(CLIENTS_KEY, all);
  return c;
}
export function createNewClient(info: ClientInfo): Client {
  return { id: uid(), createdAt: now(), status: 'progress', clientInfo: info };
}
export function updateClientBranding(id: string, brandingData: BrandingData, logoImages: string[]) {
  const all = getClients();
  const idx = all.findIndex((x) => x.id === id);
  if (idx >= 0) { all[idx].brandingData = brandingData; all[idx].logoImages = logoImages; all[idx].status = 'done'; }
  lsSave(CLIENTS_KEY, all);
}
export function upsertImportedClient(client: Client): Client {
  return saveClientItem(client);
}
export function saveClient(c: Client): Client { return saveClientItem(c); }
export function deleteClient(id: string): void { lsSave(CLIENTS_KEY, getClients().filter((c) => c.id !== id)); }
export { lsLoad as loadClients };

export function saveBrandingEngineHandoff(handoff: BrandingEngineHandoff): void {
  try {
    localStorage.setItem(BRANDING_ENGINE_HANDOFF_KEY, JSON.stringify(handoff));
  } catch {
    void 0;
  }
}

export function loadBrandingEngineHandoff(maxAgeMs = 5 * 60 * 1000): BrandingEngineHandoff | null {
  try {
    const raw = localStorage.getItem(BRANDING_ENGINE_HANDOFF_KEY);
    if (!raw) return null;

    const handoff = JSON.parse(raw) as BrandingEngineHandoff;
    if (!handoff.timestamp || Date.now() - handoff.timestamp > maxAgeMs) {
      localStorage.removeItem(BRANDING_ENGINE_HANDOFF_KEY);
      return null;
    }

    return handoff;
  } catch {
    return null;
  }
}

export function clearBrandingEngineHandoff(): void {
  localStorage.removeItem(BRANDING_ENGINE_HANDOFF_KEY);
}

// ══════════════════════════════════════════════════════════════
// CODE VAULT — Supabase-backed snippet database
// ══════════════════════════════════════════════════════════════
const SNIPPETS_LS = 'mt_snippets_v1';

const DEFAULT_SNIPPETS: CodeSnippet[] = [
  {
    id: uid(), title: 'Premium Kontaktformular (Glasmorphism)', language: 'tsx', category: 'component', createdAt: now(), updatedAt: now(),
    tags: ['React', 'Form', 'Lead', 'Tailwind'], author: 'Medientrupp OS', authorId: 'system', isPublic: true,
    description: 'Edles Formular mit Blur-Effekt, Floating Labels und Lade-Animation. Spart ~2000 AI-Credits beim Generieren.',
    content: `// Premium Contact Form - Minimalist & Glassmorphism
import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function LeadForm() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setLoading(false); setSent(true); }, 1500);
  };

  if (sent) return <div className="text-emerald-400 font-bold p-8 text-center glass-panel">Anfrage erfolgreich!</div>;

  return (
    <form onSubmit={handleSubmit} className="p-8 rounded-2xl glass-panel relative overflow-hidden max-w-md mx-auto">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-indigo-500" />
      <h3 className="text-2xl font-bold mb-6 text-white tracking-tight">Projekt starten</h3>
      
      <div className="space-y-5">
        <label className="block">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Name</span>
          <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-white/20" placeholder="John Doe" />
        </label>
        
        <label className="block">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">E-Mail</span>
          <input required type="email" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-white/20" placeholder="john@company.com" />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Projekt-Details</span>
          <textarea required rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all resize-none placeholder:text-white/20" placeholder="Erzähle uns von deiner Vision..." />
        </label>
      </div>

      <button disabled={loading} type="submit" className="mt-8 w-full bg-white text-black font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-100 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">
        {loading ? <Loader2 className="animate-spin" size={18} /> : <><Send size={18} /> Anfrage senden</>}
      </button>
    </form>
  );
}`
  },
  {
    id: uid(), title: 'Einfacher KI Chatbot (Widget)', language: 'tsx', category: 'component', createdAt: now(), updatedAt: now(),
    tags: ['AI', 'Chatbot', 'Widget', 'React'], author: 'Medientrupp OS', authorId: 'system', isPublic: true,
    description: 'Plug & Play Frontend-Komponente für einen Chatbot. Design ist auf Conversion optimiert. Ready für LangChain/OpenAI Backend.',
    content: `// React Chatbot Component - Floating Action Button
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot } from 'lucide-react';

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: 'bot', text: 'Hey! Wie kann ich helfen?' }]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs]);

  const send = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMsgs(p => [...p, { role: 'user', text: input }]);
    setInput('');
    setTimeout(() => {
      setMsgs(p => [...p, { role: 'bot', text: 'Ich verbinde dich mit einem Experten...' }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {open ? (
        <div className="w-[340px] h-[500px] bg-[#1a1625] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8">
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-gradient-to-r from-purple-900/40 to-black/20 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400"><Bot size={18} /></div>
              <span className="font-bold text-white text-sm">Agency KI</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white"><X size={18} /></button>
          </div>
          
          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {msgs.map((m, i) => (
              <div key={i} className={\`flex \${m.role === 'user' ? 'justify-end' : 'justify-start'}\`}>
                <div className={\`max-w-[85%] p-3 rounded-2xl text-sm \${m.role === 'user' ? 'bg-purple-600 text-white rounded-br-sm' : 'bg-white/10 text-gray-200 rounded-bl-sm'}\`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={send} className="p-3 border-t border-white/10 bg-black/20">
            <div className="relative">
              <input value={input} onChange={(e) => setInput(e.target.value)} type="text" placeholder="Frage etwas..." className="w-full bg-white/5 border border-white/10 rounded-full pl-4 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500" />
              <button type="submit" className="absolute right-1.5 top-1.5 w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-white"><Send size={12} /></button>
            </div>
          </form>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="w-14 h-14 bg-purple-600 rounded-full shadow-xl flex items-center justify-center text-white hover:scale-105 transition-transform">
          <MessageSquare size={24} />
        </button>
      )}
    </div>
  );
}`
  },
  {
    id: uid(), title: 'Hero Section — Handwerker/Gewerbe', language: 'tsx', category: 'template', createdAt: now(), updatedAt: now(),
    tags: ['Hero', 'Handwerk', 'Landingpage', 'Local'], author: 'Medientrupp OS', authorId: 'system', isPublic: true,
    description: 'High-Converting Hero Section für lokales Handwerk. Fokussiert auf 24/7 Vertrauen und schnelle Kontaktierbarkeit.',
    content: `// Hero - Blaukragen / Handwerk
export default function HeroCraftsman() {
  return (
    <section className="relative w-full min-h-[85vh] flex items-center pt-20 bg-slate-900 border-b-8 border-orange-500 overflow-hidden">
      {/* Background Image with Tint */}
      <img src="/handwerker-bg.jpg" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/20 text-orange-400 font-bold text-sm mb-6 border border-orange-500/30">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-orange-400 opacity-75"></span><span className="relative rounded-full h-2 w-2 bg-orange-500"></span></span>
            24/7 Notdienst in München
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6 uppercase tracking-tighter">
            Echte Arbeit. <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">Ohne Kompromisse.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-xl font-medium leading-relaxed">
            Als Meisterbetrieb übernehmen wir komplexe Industrieanlagen und private Umbauten. Pünktlich, transparent und sauber.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="bg-orange-500 text-white font-black uppercase tracking-widest px-8 py-4 rounded shadow-lg shadow-orange-500/30 hover:bg-orange-400 active:scale-95 transition-all w-full sm:w-auto">
              Notdienst Rufen: 089 123 456
            </button>
            <button className="bg-white/10 border border-white/20 text-white font-bold uppercase px-8 py-4 rounded hover:bg-white/20 active:scale-95 transition-all w-full sm:w-auto backdrop-blur-sm">
              Termin Buchen
            </button>
          </div>
          
          <div className="mt-12 flex items-center gap-8 text-sm font-bold text-slate-400">
            <span className="flex items-center gap-2 "><CheckCircle className="text-orange-500" size={16}/> Meisterbetrieb</span>
            <span className="flex items-center gap-2"><CheckCircle className="text-orange-500" size={16}/> TÜV Zertifiziert</span>
            <span className="flex items-center gap-2"><CheckCircle className="text-orange-500" size={16}/> Festpreisgarantie</span>
          </div>
        </div>
      </div>
    </section>
  );
}`
  }
];

export function getSnippets(): CodeSnippet[] { 
  try {
    const raw = localStorage.getItem(SNIPPETS_LS);
    if (!raw) {
      lsSave(SNIPPETS_LS, DEFAULT_SNIPPETS);
      return DEFAULT_SNIPPETS;
    }
    const data = JSON.parse(raw);
    return data.length > 0 ? data : DEFAULT_SNIPPETS;
  } catch {
    return DEFAULT_SNIPPETS;
  }
}

export async function getSnippetsAsync(): Promise<CodeSnippet[]> {
  const { data, error } = await supabase.from('code_snippets').select('*').order('createdAt', { ascending: false });
  if (error || !data || data.length === 0) return getSnippets();
  lsSave(SNIPPETS_LS, data);
  return data as CodeSnippet[];
}

export function createSnippet(partial: Omit<CodeSnippet, 'id' | 'createdAt' | 'updatedAt'>): CodeSnippet {
  const s: CodeSnippet = { ...partial, id: uid(), createdAt: now(), updatedAt: now() };
  const all = getSnippets();
  all.unshift(s);
  lsSave(SNIPPETS_LS, all);
  supabase.from('code_snippets').insert(s);
  return s;
}

export function updateSnippet(updated: CodeSnippet): void {
  updated.updatedAt = now();
  lsSave(SNIPPETS_LS, getSnippets().map(s => s.id === updated.id ? updated : s));
  supabase.from('code_snippets').update(updated).eq('id', updated.id);
}

export function deleteSnippet(id: string): void {
  lsSave(SNIPPETS_LS, getSnippets().filter(s => s.id !== id));
  supabase.from('code_snippets').delete().eq('id', id);
}

// ══════════════════════════════════════════════════════════════
// ACTIVITY LOG — Cross-module activity feed
// ══════════════════════════════════════════════════════════════
const ACTIVITY_LS = 'mt_activity_v1';

export function getActivity(): ActivityEntry[] {
  return lsLoad<ActivityEntry>(ACTIVITY_LS).slice(0, 50); // Keep last 50 local
}

export async function getActivityAsync(limit = 30): Promise<ActivityEntry[]> {
  const { data, error } = await supabase
    .from('activity')
    .select('*')
    .order('createdAt', { ascending: false })
    .limit(limit);
  if (error || !data) return getActivity();
  lsSave(ACTIVITY_LS, data);
  return data as ActivityEntry[];
}

export function logActivity(
  type: ActivityType,
  actor: string,
  actorId: string,
  subject: string,
  detail?: string,
  linkedId?: string,
  linkedPage?: string,
): void {
  const entry: ActivityEntry = {
    id: uid(), type, actor, actorId, subject,
    detail, linkedId, linkedPage: linkedPage as Page | undefined,
    createdAt: now(),
  };
  const all = getActivity();
  all.unshift(entry);
  lsSave(ACTIVITY_LS, all.slice(0, 100));
  // Fire-and-forget to Supabase
  supabase.from('activity').insert(entry);
}
