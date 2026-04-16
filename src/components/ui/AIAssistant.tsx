import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, ArrowRight } from 'lucide-react';
import { getTasks, getLeads, getQuotes, getTimeEntries, getActivity } from '../../services/storage';
import { Page } from '../../types/branding';
import { useAuthStore } from '../../store/useAuthStore';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: { label: string; page: Page }[];
}

interface AIAssistantProps {
  onNavigate: (page: Page) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

/* ─── Knowledge Engine ────────────────────────────────── */
function getSystemContext() {
  const tasks = getTasks();
  const leads = getLeads();
  const quotes = getQuotes();
  const time = getTimeEntries();
  const activity = getActivity();

  const openTasks = tasks.filter(t => t.status !== 'done');
  const highPrio = openTasks.filter(t => t.priority === 'high');
  const activeLeads = leads.filter(l => l.status !== 'archive');
  const hotLeads = leads.filter(l => l.status === 'proposal' || l.status === 'contacted');
  const pendingQuotes = quotes.filter(q => q.status === 'sent');
  const todayMinutes = time.filter(e => e.endTime && e.startTime.startsWith(new Date().toISOString().slice(0, 10))).reduce((s, e) => s + (e.durationMinutes || 0), 0);
  const recentActivity = activity.slice(0, 5);

  return { tasks, openTasks, highPrio, leads, activeLeads, hotLeads, quotes, pendingQuotes, todayMinutes, recentActivity };
}

function processQuery(query: string, onNavigate: (p: Page) => void): Message {
  const q = query.toLowerCase().trim();
  const ctx = getSystemContext();
  const id = Date.now().toString();

  // ── Navigation ──
  if (q.includes('dashboard') || q.includes('übersicht') || q.includes('startseite'))
    return { id, role: 'assistant', text: 'Ich bringe dich zum Dashboard! 🏠', actions: [{ label: 'Dashboard öffnen', page: 'dashboard' }] };
  if (q.includes('aufgabe') || q.includes('task') || q.includes('board') || q.includes('kanban'))
    return { id, role: 'assistant', text: `Du hast **${ctx.openTasks.length} offene Tasks**, davon ${ctx.highPrio.length} mit hoher Priorität.`, actions: [{ label: 'Aufgaben Board', page: 'team' }] };
  if (q.includes('lead') || q.includes('crm') || q.includes('kontakt') || q.includes('kunde'))
    return { id, role: 'assistant', text: `**${ctx.activeLeads.length} aktive Leads** in der Pipeline. ${ctx.hotLeads.length} sind heiß (Angebot raus oder im Gespräch).`, actions: [{ label: 'CRM öffnen', page: 'crm' }] };
  if (q.includes('angebot') || q.includes('quote'))
    return { id, role: 'assistant', text: `${ctx.quotes.length} Angebote insgesamt. **${ctx.pendingQuotes.length} warten auf Rückmeldung.**`, actions: [{ label: 'Angebote', page: 'quotes' }] };
  if (q.includes('kalender') || q.includes('content') || q.includes('post'))
    return { id, role: 'assistant', text: 'Content Kalender ist bereit! Plane deine nächsten Posts.', actions: [{ label: 'Kalender öffnen', page: 'calendar' }] };
  if (q.includes('zeit') || q.includes('timer') || q.includes('stunden'))
    return { id, role: 'assistant', text: `Heute hast du **${ctx.todayMinutes} Minuten** erfasst.`, actions: [{ label: 'Zeiterfassung', page: 'timetracker' }] };
  if (q.includes('seo') || q.includes('analytics') || q.includes('check') || q.includes('audit'))
    return { id, role: 'assistant', text: 'SEO Checker bereit — kann jede URL live analysieren, völlig kostenlos.', actions: [{ label: 'SEO Check', page: 'analytics' }] };
  if (q.includes('chat') || q.includes('messenger') || q.includes('nachricht'))
    return { id, role: 'assistant', text: 'Team Chat öffnen? Alle Nachrichten synchronisieren live über Supabase.', actions: [{ label: 'Messenger', page: 'messenger' }] };
  if (q.includes('einstellung') || q.includes('settings') || q.includes('config'))
    return { id, role: 'assistant', text: 'Hier kannst du Webhooks, Farben und Integrationen konfigurieren.', actions: [{ label: 'Einstellungen', page: 'settings' }] };
  if (q.includes('prompt') || q.includes('vorlage') || q.includes('knowledge'))
    return { id, role: 'assistant', text: `20 Profi-Prompts für Sales, Content, Dev und SEO verfügbar.`, actions: [{ label: 'Prompt Library', page: 'hub' }] };
  if (q.includes('code') || q.includes('snippet'))
    return { id, role: 'assistant', text: 'Code Vault — dein persönlicher Snippet-Manager.', actions: [{ label: 'Code Vault', page: 'codevault' }] };
  if (q.includes('abo') || q.includes('subscription') || q.includes('kosten'))
    return { id, role: 'assistant', text: 'Abonnement-Verwaltung mit MRR-Tracking und Renewal-Alerts.', actions: [{ label: 'Abos', page: 'subscriptions' }] };
  if (q.includes('website') || q.includes('builder') || q.includes('layout') || q.includes('seite bauen'))
    return { id, role: 'assistant', text: 'Website Builder — drag & drop Sektionen, Live-Preview mit Branding-Farben, HTML Export.', actions: [{ label: 'Website Builder', page: 'website-builder' }, { label: 'Component Library', page: 'component-library' }] };
  if (q.includes('component') || q.includes('komponente') || q.includes('baustein'))
    return { id, role: 'assistant', text: 'Component Library mit 20+ Premium-Komponenten. Alle responsive und branding-fähig.', actions: [{ label: 'Component Library', page: 'component-library' }, { label: 'Component Builder', page: 'component-builder' }] };
  if (q.includes('funnel') || q.includes('pipeline') || q.includes('deal'))
    return { id, role: 'assistant', text: 'Sales Pipeline — verwalte Deals von Lead bis Upsell mit automatischen E-Mail-Sequenzen.', actions: [{ label: 'Pipeline', page: 'funnel' }] };
  if (q.includes('branding') || q.includes('farben') || q.includes('logo') || q.includes('marke'))
    return { id, role: 'assistant', text: 'Branding Wizard generiert Farben, Typografie, Brand Voice und Taglines per KI.', actions: [{ label: 'Projekte', page: 'clients' }, { label: 'Neues Branding', page: 'new-project' }] };

  // ── Data Queries ──
  if (q.includes('wie viel') || q.includes('status') || q.includes('zusammenfassung') || q.includes('report')) {
    return {
      id, role: 'assistant',
      text: `📊 **Quick Report:**\n\n` +
        `• ${ctx.openTasks.length} offene Tasks (${ctx.highPrio.length} High Prio)\n` +
        `• ${ctx.activeLeads.length} aktive Leads\n` +
        `• ${ctx.pendingQuotes.length} offene Angebote\n` +
        `• ${ctx.todayMinutes} Min heute erfasst\n\n` +
        `Was möchtest du genauer wissen?`,
      actions: [{ label: 'Dashboard', page: 'dashboard' }],
    };
  }

  if (q.includes('priorität') || q.includes('dringend') || q.includes('wichtig')) {
    const highTasks = ctx.highPrio.slice(0, 3);
    const taskList = highTasks.length > 0
      ? highTasks.map(t => `• **${t.title}** ${t.assignee ? `(${t.assignee})` : ''}`).join('\n')
      : 'Keine High-Priority Tasks 🎉';
    return { id, role: 'assistant', text: `🔴 **Dringende Tasks:**\n\n${taskList}`, actions: [{ label: 'Board öffnen', page: 'team' }] };
  }

  if (q.includes('umsatz') || q.includes('mrr') || q.includes('revenue')) {
    return { id, role: 'assistant', text: 'MRR und Umsatz-Tracking findest du in der Abo-Verwaltung.', actions: [{ label: 'Abos', page: 'subscriptions' }] };
  }

  // ── Help ──
  if (q.includes('hilfe') || q.includes('help') || q.includes('was kannst du'))
    return {
      id, role: 'assistant',
      text: `Ich bin dein **Agency OS Assistent** 🤖\n\n` +
        `Frag mich z.B.:\n` +
        `• "Wie viele offene Tasks?"\n` +
        `• "Zeig mir die heißen Leads"\n` +
        `• "Geh zu Angebote"\n` +
        `• "Status Report"\n` +
        `• "Was ist dringend?"\n\n` +
        `Ich kenne alle deine Daten live.`,
    };

  // ── Fallback ──
  return {
    id, role: 'assistant',
    text: `Ich habe "${query}" nicht ganz verstanden. Versuch es mit:\n\n• **"Status"** — Quick Report\n• **"Offene Tasks"** — Aufgaben-Overview\n• **"Heiße Leads"** — Pipeline\n• **"Hilfe"** — Alle Befehle`,
  };
}

/* ─── Component ───────────────────────────────────────── */
export const AIAssistant: React.FC<AIAssistantProps> = ({ onNavigate, isOpen = false, onClose }) => {
  const open = isOpen;
  const setOpen = (v: boolean) => { if (!v && onClose) onClose(); };
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', text: 'Hey! 👋 Ich bin dein **Agency Assistant**. Frag mich was — ich kenne alle deine Daten live.\n\nZ.B. *"Status Report"* oder *"Offene Tasks"*' },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuthStore();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 200); }, [open]);

  const send = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate slight delay for "thinking"
    setTimeout(() => {
      const response = processQuery(input, onNavigate);
      setMessages(prev => [...prev, response]);
    }, 300);
  };

  const renderMarkdown = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <>
      {/* Chat Window — Sidebar-triggered, no floating bubble */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              position: 'fixed', bottom: 92, right: 24, zIndex: 9991,
              width: 380, maxHeight: 520,
              background: 'var(--bg-card)',
              border: '1px solid var(--glass-border)',
              borderRadius: 16,
              boxShadow: '0 25px 80px rgba(0,0,0,0.5)',
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--glass-border)',
              background: 'linear-gradient(135deg, rgba(111,78,124,0.08), transparent)',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'var(--accent-dim)', border: '1px solid var(--border-accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={16} color="var(--accent)" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Agency Assistant</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ADE80', display: 'inline-block' }} />
                  Online — Live System
                </div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflow: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <AnimatePresence>
                {messages.map(msg => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      maxWidth: '88%',
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div style={{
                      padding: '0.65rem 0.875rem',
                      borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                      background: msg.role === 'user' ? 'var(--accent)' : 'rgba(255,255,255,0.04)',
                      border: msg.role === 'user' ? 'none' : '1px solid var(--border-1)',
                      color: msg.role === 'user' ? '#fff' : 'var(--text-1)',
                      fontSize: '0.8rem', lineHeight: 1.5,
                    }}
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }}
                    />

                    {/* Action Buttons */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                        {msg.actions.map(a => (
                          <button
                            key={a.page}
                            onClick={() => { onNavigate(a.page); setOpen(false); }}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              fontSize: '0.68rem', fontWeight: 600,
                              padding: '0.3rem 0.65rem', borderRadius: 6,
                              background: 'var(--accent-dim)', border: '1px solid var(--border-accent)',
                              color: 'var(--accent-text)', cursor: 'pointer',
                              fontFamily: 'var(--font)',
                            }}
                          >
                            {a.label} <ArrowRight size={10} />
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div style={{
              display: 'flex', gap: '0.5rem',
              padding: '0.75rem 1rem',
              borderTop: '1px solid var(--glass-border)',
            }}>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Frag mich was..."
                style={{
                  flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-1)',
                  borderRadius: 8, padding: '0.55rem 0.875rem',
                  color: 'var(--text-1)', fontSize: '0.82rem', fontFamily: 'var(--font)',
                  outline: 'none',
                }}
              />
              <button
                onClick={send}
                disabled={!input.trim()}
                style={{
                  width: 38, height: 38, borderRadius: 8,
                  background: input.trim() ? 'var(--accent)' : 'rgba(255,255,255,0.04)',
                  border: 'none', cursor: input.trim() ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', transition: 'all 0.15s',
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
