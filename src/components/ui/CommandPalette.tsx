import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, LayoutDashboard, Users, FileText, Calendar, Clock,
  MessageSquare, BarChart3, CreditCard, Settings, CheckSquare,
  BookOpen, Code2, Briefcase, Shield, Gamepad2, Wrench,
  Rocket, Plus, ArrowRight, Command, Layers, LayoutTemplate, GitBranch,
} from 'lucide-react';
import { Page } from '../../types/branding';
import { getTasks, getLeads, getQuotes } from '../../services/storage';

interface CommandPaletteProps {
  onNavigate: (page: Page) => void;
  onCreateTask?: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  action: () => void;
  category: 'navigation' | 'action' | 'data';
  keywords: string[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ onNavigate, onCreateTask }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut: Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const nav = useCallback((page: Page) => {
    onNavigate(page);
    setOpen(false);
  }, [onNavigate]);

  // Build command list with live data
  const tasks = getTasks();
  const leads = getLeads();
  const quotes = getQuotes();
  const openTasks = tasks.filter(t => t.status !== 'done').length;
  const activeLeads = leads.filter(l => l.status !== 'archive').length;

  const commands: CommandItem[] = [
    // Navigation
    { id: 'nav-dash', label: 'Dashboard', icon: LayoutDashboard, action: () => nav('dashboard'), category: 'navigation', keywords: ['home', 'start', 'übersicht'] },
    { id: 'nav-tasks', label: 'Aufgaben Board', description: `${openTasks} offen`, icon: CheckSquare, action: () => nav('team'), category: 'navigation', keywords: ['tasks', 'kanban', 'board', 'aufgaben'] },
    { id: 'nav-crm', label: 'CRM & Leads', description: `${activeLeads} aktiv`, icon: Users, action: () => nav('crm'), category: 'navigation', keywords: ['kontakte', 'leads', 'kunden', 'pipeline'] },
    { id: 'nav-quotes', label: 'Angebote', description: `${quotes.length} total`, icon: FileText, action: () => nav('quotes'), category: 'navigation', keywords: ['angebot', 'quote', 'rechnung'] },
    { id: 'nav-calendar', label: 'Content Kalender', icon: Calendar, action: () => nav('calendar'), category: 'navigation', keywords: ['kalender', 'content', 'social', 'posts'] },
    { id: 'nav-time', label: 'Zeiterfassung', icon: Clock, action: () => nav('timetracker'), category: 'navigation', keywords: ['zeit', 'timer', 'tracking', 'stunden'] },
    { id: 'nav-chat', label: 'Team Chat', icon: MessageSquare, action: () => nav('messenger'), category: 'navigation', keywords: ['chat', 'messenger', 'nachrichten'] },
    { id: 'nav-analytics', label: 'SEO & Analytics', icon: BarChart3, action: () => nav('analytics'), category: 'navigation', keywords: ['seo', 'speed', 'performance', 'pagespeed'] },
    { id: 'nav-subs', label: 'Abonnements', icon: CreditCard, action: () => nav('subscriptions'), category: 'navigation', keywords: ['abos', 'kosten', 'subscriptions'] },
    { id: 'nav-prompts', label: 'Prompt Library', icon: BookOpen, action: () => nav('hub'), category: 'navigation', keywords: ['prompts', 'ki', 'vorlagen', 'knowledge'] },
    { id: 'nav-code', label: 'Code Vault', icon: Code2, action: () => nav('codevault'), category: 'navigation', keywords: ['code', 'snippets', 'vault'] },
    { id: 'nav-clients', label: 'Projekte', icon: Briefcase, action: () => nav('clients'), category: 'navigation', keywords: ['projekte', 'kunden', 'branding'] },
    { id: 'nav-tools', label: 'Werkzeuge', icon: Wrench, action: () => nav('tools'), category: 'navigation', keywords: ['tools', 'qr', 'json', 'werkzeuge'] },
    { id: 'nav-complib', label: 'Component Library', icon: Layers, action: () => nav('component-library'), category: 'navigation', keywords: ['components', 'library', 'elemente', 'bausteine'] },
    { id: 'nav-builder', label: 'Website Builder', icon: LayoutTemplate, action: () => nav('website-builder'), category: 'navigation', keywords: ['builder', 'website', 'layout', 'seite', 'webseite'] },
    { id: 'nav-compbuilder', label: 'Component Builder', icon: Code2, action: () => nav('component-builder'), category: 'navigation', keywords: ['custom', 'builder', 'html', 'component'] },
    { id: 'nav-funnel', label: 'Funnel Pipeline', icon: GitBranch, action: () => nav('funnel'), category: 'navigation', keywords: ['funnel', 'pipeline', 'sales', 'deal'] },
    { id: 'nav-settings', label: 'Einstellungen', icon: Settings, action: () => nav('settings'), category: 'navigation', keywords: ['settings', 'einstellungen', 'config'] },

    // Quick Actions
    { id: 'act-task', label: 'Neuen Task erstellen', icon: Plus, action: () => { nav('team'); }, category: 'action', keywords: ['erstellen', 'neu', 'task', 'aufgabe'] },
    { id: 'act-lead', label: 'Neuen Lead hinzufügen', icon: Plus, action: () => { nav('crm'); }, category: 'action', keywords: ['lead', 'kontakt', 'neu'] },
    { id: 'act-quote', label: 'Neues Angebot erstellen', icon: Plus, action: () => { nav('quotes'); }, category: 'action', keywords: ['angebot', 'neu', 'quote'] },
    { id: 'act-post', label: 'Neuen Post planen', icon: Plus, action: () => { nav('calendar'); }, category: 'action', keywords: ['post', 'content', 'social'] },
    { id: 'act-timer', label: 'Timer starten', icon: Clock, action: () => { nav('timetracker'); }, category: 'action', keywords: ['timer', 'start', 'zeit'] },
    { id: 'act-onboarding', label: 'Onboarding Tour starten', icon: Rocket, action: () => { onNavigate('onboarding' as Page); setOpen(false); }, category: 'action', keywords: ['tour', 'onboarding', 'hilfe'] },

    // Data quick-access
    ...tasks.filter(t => t.status !== 'done').slice(0, 5).map(t => ({
      id: `task-${t.id}`,
      label: t.title,
      description: `${t.priority} • ${t.assignee || 'Unassigned'}`,
      icon: CheckSquare,
      action: () => nav('team'),
      category: 'data' as const,
      keywords: [t.title.toLowerCase(), t.assignee?.toLowerCase() || '', t.project?.toLowerCase() || ''],
    })),
    ...leads.filter(l => l.status !== 'archive').slice(0, 5).map(l => ({
      id: `lead-${l.id}`,
      label: l.name,
      description: `${l.company} • ${l.status}`,
      icon: Users,
      action: () => nav('crm'),
      category: 'data' as const,
      keywords: [l.name.toLowerCase(), l.company.toLowerCase()],
    })),
  ];

  const filtered = query.trim()
    ? commands.filter(c => {
        const q = query.toLowerCase();
        return c.label.toLowerCase().includes(q)
          || c.description?.toLowerCase().includes(q)
          || c.keywords.some(k => k.includes(q));
      })
    : commands.filter(c => c.category !== 'data');

  // Keyboard navigation
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      filtered[selectedIndex].action();
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  useEffect(() => { setSelectedIndex(0); }, [query]);

  const catLabel = (c: string) => {
    if (c === 'navigation') return 'Navigation';
    if (c === 'action') return 'Schnellaktionen';
    return 'Daten';
  };

  // Group by category for display
  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 9998,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)',
            }}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.15, ease: [0.19, 1, 0.22, 1] }}
            style={{
              position: 'fixed',
              top: '15%',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 9999,
              width: '100%',
              maxWidth: 560,
              background: 'var(--bg-card)',
              border: '1px solid var(--glass-border)',
              borderRadius: 16,
              boxShadow: '0 25px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
              overflow: 'hidden',
            }}
          >
            {/* Search Input */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '1rem 1.25rem',
              borderBottom: '1px solid var(--glass-border)',
            }}>
              <Search size={18} color="var(--text-muted)" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Suche… Seiten, Tasks, Leads, Aktionen"
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: 'var(--text-primary)', fontSize: '0.95rem', fontFamily: 'var(--font)',
                }}
              />
              <kbd style={{
                fontSize: '0.6rem', background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 4, padding: '0.2rem 0.4rem',
                color: 'var(--text-muted)', fontFamily: 'var(--font)',
              }}>ESC</kbd>
            </div>

            {/* Results */}
            <div ref={listRef} style={{ maxHeight: 380, overflow: 'auto', padding: '0.5rem' }}>
              {filtered.length === 0 && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Keine Ergebnisse für „{query}"
                </div>
              )}

              {Object.entries(grouped).map(([cat, items]) => (
                <div key={cat}>
                  <div style={{
                    fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)',
                    padding: '0.5rem 0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>
                    {catLabel(cat)}
                  </div>
                  {items.map(item => {
                    flatIndex++;
                    const isSelected = flatIndex === selectedIndex;
                    const Icon = item.icon;
                    const idx = flatIndex; // capture
                    return (
                      <div
                        key={item.id}
                        onClick={() => item.action()}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          padding: '0.6rem 0.75rem', borderRadius: 8,
                          cursor: 'pointer',
                          background: isSelected ? 'rgba(111,78,124,0.15)' : 'transparent',
                          transition: 'background 0.1s',
                        }}
                      >
                        <div style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: isSelected ? 'var(--accent-dim)' : 'rgba(255,255,255,0.04)',
                          border: `1px solid ${isSelected ? 'var(--border-accent)' : 'var(--border-1)'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <Icon size={14} color={isSelected ? 'var(--accent-text)' : 'var(--text-secondary)'} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>{item.label}</div>
                          {item.description && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 1 }}>{item.description}</div>}
                        </div>
                        {isSelected && <ArrowRight size={14} color="var(--text-muted)" />}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '0.6rem 1.25rem',
              borderTop: '1px solid var(--glass-border)',
              fontSize: '0.65rem', color: 'var(--text-muted)',
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <kbd style={{ fontSize: '0.6rem', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3, padding: '0.1rem 0.3rem' }}>↑↓</kbd>
                Navigieren
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <kbd style={{ fontSize: '0.6rem', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3, padding: '0.1rem 0.3rem' }}>↵</kbd>
                Auswählen
              </span>
              <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 3 }}>
                <Command size={10} /> K zum Öffnen
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
