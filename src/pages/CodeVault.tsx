import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2, Plus, Search, Copy, Check, Trash2, Edit3,
  Share2, Zap, Hash, X, Filter, Terminal,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { FormGroup } from '../components/ui/FormGroup';
import { getSnippets, getSnippetsAsync, createSnippet, updateSnippet, deleteSnippet, logActivity } from '../services/storage';
import { useAuthStore } from '../store/useAuthStore';
import { useChatStore } from '../store/useChatStore';
import { CodeSnippet, CodeLanguage, CodeCategory } from '../types/branding';

const LANGUAGES: CodeLanguage[] = ['tsx', 'ts', 'js', 'jsx', 'css', 'html', 'json', 'python', 'bash', 'other'];
const CATEGORIES: CodeCategory[] = ['component', 'hook', 'util', 'api', 'style', 'config', 'template', 'snippet', 'kunden'];

const CAT_EMOJI: Record<CodeCategory, string> = {
  component: '⚛️', hook: '🪝', util: '🔧', api: '🌐',
  style: '🎨', config: '⚙️', template: '📋', snippet: '✂️', kunden: '💼',
};

const LANG_COLOR: Record<string, string> = {
  tsx: '#61DAFB', ts: '#3178C6', js: '#F7DF1E', jsx: '#61DAFB',
  css: '#264DE4', html: '#E34F26', json: '#FFA500', python: '#3776AB',
  bash: '#4EAA25', other: '#8A4FFF',
};

const emptyForm = {
  title: '', description: '', language: 'tsx' as CodeLanguage,
  category: 'component' as CodeCategory, content: '', tags: '',
};

export const CodeVault: React.FC = () => {
  const { user } = useAuthStore();
  const { addMessage } = useChatStore();

  const [snippets, setSnippets] = useState<CodeSnippet[]>(getSnippets());
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<CodeCategory | 'all'>('all');
  const [filterLang, setFilterLang] = useState<CodeLanguage | 'all'>('all');
  const [modal, setModal] = useState(false);
  const [editTarget, setEditTarget] = useState<CodeSnippet | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewSnippet, setViewSnippet] = useState<CodeSnippet | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    getSnippetsAsync().then(data => { if (data.length) setSnippets(data); });
  }, []);

  const filtered = snippets.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.title.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q) || s.tags.some((t: string) => t.includes(q));
    const matchCat  = filterCat  === 'all' || s.category  === filterCat;
    const matchLang = filterLang === 'all' || s.language === filterLang;
    return matchSearch && matchCat && matchLang;
  });

  const openCreate = () => { setEditTarget(null); setForm(emptyForm); setModal(true); };
  const openEdit = (s: CodeSnippet) => {
    setEditTarget(s);
    setForm({ title: s.title, description: s.description || '', language: s.language, category: s.category, content: s.content, tags: s.tags.join(', ') });
    setModal(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.content.trim()) return;
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);

    if (editTarget) {
      const updated = { ...editTarget, ...form, tags, updatedAt: new Date().toISOString() };
      updateSnippet(updated);
      setSnippets(prev => prev.map(s => s.id === updated.id ? updated : s));
    } else {
      const created = createSnippet({
        title: form.title, description: form.description,
        language: form.language, category: form.category,
        content: form.content, tags,
        author: user?.name || 'Unknown', authorId: user?.id || '0',
        isPublic: true,
      });
      setSnippets(prev => [created, ...prev]);
    }
    setModal(false);
  };

  const handleDelete = (id: string) => {
    deleteSnippet(id);
    setSnippets(prev => prev.filter(s => s.id !== id));
    if (viewSnippet?.id === id) setViewSnippet(null);
  };

  const handleCopy = (s: CodeSnippet) => {
    navigator.clipboard.writeText(s.content);
    setCopiedId(s.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareToMessenger = (s: CodeSnippet) => {
    if (!user) return;
    addMessage({
      channelId: 'dev',
      senderId: user.id,
      senderName: user.preferences?.displayName || user.name,
      senderAvatar: user.avatar,
      text: `📦 Snippet aus dem Code Vault: **${s.title}**`,
      components: [{ name: `${s.title}.${s.language}`, content: s.content }],
    });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Internes Wissen</p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Code2 size={22} color="var(--accent)" /> Code Vault
          </h1>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={15} /> Snippet hinzufügen
        </button>
      </div>

      <div className="page-content">
        {/* Search + Filter Bar */}
        <div style={{ display: 'flex', gap: 'var(--gap-sm)', marginBottom: 'var(--gap-md)', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 0 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input
              className="form-input"
              placeholder="Suchen..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 38 }}
            />
          </div>

          <select className="form-select" value={filterCat} onChange={e => setFilterCat(e.target.value as any)} style={{ width: 140, height: 38 }}>
            <option value="all">Kategorie</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
          </select>

          <select className="form-select" value={filterLang} onChange={e => setFilterLang(e.target.value as any)} style={{ width: 110, height: 38 }}>
            <option value="all">Sprache</option>
            {LANGUAGES.map(l => <option key={l} value={l}>.{l}</option>)}
          </select>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: 'var(--gap-md)', marginBottom: 'var(--gap-md)', flexWrap: 'wrap' }}>
          {[
            { label: 'Total Snippets', value: snippets.length, icon: Code2 },
            { label: 'Komponenten', value: snippets.filter(s => s.category === 'component').length, icon: Zap },
            { label: 'Hooks', value: snippets.filter(s => s.category === 'hook').length, icon: Hash },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="glass-panel" style={{ padding: 'var(--p-panel)', display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 150px' }}>
              <Icon size={16} color="var(--accent)" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{value}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Snippets Grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-3)' }}>
            <Code2 size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>{search ? `Kein Ergebnis für "${search}"` : 'Noch keine Snippets. Füge das erste hinzu!'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '0.875rem' }}>
            {filtered.map((snippet, i) => (
              <motion.div
                key={snippet.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-panel"
                style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}
                onClick={() => setViewSnippet(snippet)}
              >
                {/* Header */}
                <div style={{ padding: 'var(--p-panel)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span>{CAT_EMOJI[snippet.category]}</span>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {snippet.title}
                      </span>
                    </div>
                    {snippet.description && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {snippet.description}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
                    <button
                      onClick={e => { e.stopPropagation(); handleCopy(snippet); }}
                      className="btn-ghost" style={{ padding: '0.3rem' }}
                      title="Kopieren"
                    >
                      {copiedId === snippet.id ? <Check size={14} color="var(--green)" /> : <Copy size={14} />}
                    </button>
                    <button onClick={e => { e.stopPropagation(); handleShareToMessenger(snippet); }} className="btn-ghost" style={{ padding: '0.3rem' }} title="In Messenger teilen">
                      <Share2 size={14} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); openEdit(snippet); }} className="btn-ghost" style={{ padding: '0.3rem' }}>
                      <Edit3 size={14} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); handleDelete(snippet.id); }} className="btn-ghost btn-danger" style={{ padding: '0.3rem' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Code preview */}
                <div style={{ background: '#0d0c13', padding: '0.75rem 1rem', maxHeight: 110, overflow: 'hidden', position: 'relative' }}>
                  <pre style={{ margin: 0, fontSize: '0.72rem', color: '#e2e8f0', lineHeight: 1.5, whiteSpace: 'pre', overflow: 'hidden' }}>
                    <code>{snippet.content.slice(0, 300)}{snippet.content.length > 300 ? '...' : ''}</code>
                  </pre>
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 40, background: 'linear-gradient(transparent, #0d0c13)' }} />
                </div>

                {/* Footer */}
                <div style={{ padding: '0.625rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-1)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: LANG_COLOR[snippet.language] || 'var(--text-3)', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-2)', fontWeight: 600 }}>.{snippet.language}</span>
                    {snippet.tags.slice(0, 2).map((t: string) => (
                      <span key={t} className="badge badge-muted" style={{ fontSize: '0.58rem', padding: '0.1rem 0.4rem' }}>#{t}</span>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>
                    {snippet.author} · {new Date(snippet.createdAt).toLocaleDateString('de-DE')}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={!!viewSnippet}
        onClose={() => setViewSnippet(null)}
        title={viewSnippet?.title || 'Snippet Details'}
        icon={Code2}
        maxWidth={760}
      >
        {viewSnippet && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {viewSnippet.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{viewSnippet.description}</p>}
            <div style={{ background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border-1)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', right: 12, top: 12, display: 'flex', gap: '0.5rem' }}>
                <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', background: 'rgba(255,255,255,0.05)' }} onClick={() => handleCopy(viewSnippet)}>
                  {copiedId === viewSnippet.id ? <><Check size={14} /> Kopiert!</> : <><Copy size={14} /> Kopieren</>}
                </button>
                <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', background: 'rgba(255,255,255,0.05)' }} onClick={() => handleShareToMessenger(viewSnippet)}>
                  <Share2 size={14} /> Teilen
                </button>
              </div>
              <pre style={{ margin: 0, padding: '1.5rem', fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.6, overflow: 'auto', maxHeight: '50vh', background: '#0d0c13' }}>
                <code>{viewSnippet.content}</code>
              </pre>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: LANG_COLOR[viewSnippet.language] || 'var(--accent)', display: 'inline-block' }} />
                .{viewSnippet.language}
              </span>
              {viewSnippet.tags.map((t: string) => <span key={t} className="badge badge-muted" style={{ fontSize: '0.6rem' }}>#{t}</span>)}
              <span style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                by {viewSnippet.author} · {new Date(viewSnippet.createdAt).toLocaleDateString('de-DE')}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button className="btn-secondary" onClick={() => setViewSnippet(null)}>Schließen</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={editTarget ? 'Snippet bearbeiten' : 'Neues Snippet'}
        icon={Plus}
        maxWidth={760}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <FormGroup label="Titel *">
              <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="z.B. GlassButton Component" />
            </FormGroup>
            <FormGroup label="Kategorie">
              <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as CodeCategory }))}>
                {CATEGORIES.map((c: CodeCategory) => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Sprache">
              <select className="form-select" value={form.language} onChange={e => setForm((f: any) => ({ ...f, language: e.target.value as CodeLanguage }))}>
                {LANGUAGES.map((l: any) => <option key={l} value={l}>.{l}</option>)}
              </select>
            </FormGroup>
          </div>

          <FormGroup label="Beschreibung">
            <input className="form-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Was macht dieser Code?" />
          </FormGroup>

          <FormGroup label="Code *">
            <textarea
              ref={textareaRef}
              className="form-textarea"
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              placeholder="// Code hier einfügen..."
              style={{ fontFamily: "'Fira Code', monospace", fontSize: '0.85rem', minHeight: 300, resize: 'vertical' }}
            />
          </FormGroup>

          <FormGroup label="Tags (kommagetrennt)">
            <input className="form-input" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="react, animation, glassmorphism" />
          </FormGroup>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button className="btn-secondary" onClick={() => setModal(false)}>Abbrechen</button>
            <button className="btn-primary" onClick={handleSave} disabled={!form.title || !form.content}>
              <Check size={15} /> {editTarget ? 'Speichern' : 'Snippet erstellen'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
