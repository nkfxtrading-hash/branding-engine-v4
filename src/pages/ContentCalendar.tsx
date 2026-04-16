import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Calendar as CalendarIcon, Globe, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { FormGroup } from '../components/ui/FormGroup';
import { getSettings, getPosts, getPostsAsync, createPost, updatePost, deletePost, uid } from '../services/storage';
import { ContentPost, PostPlatform, PostStatus } from '../types/branding';

const PLATFORMS: { id: PostPlatform; label: string; emoji: string; color: string }[] = [
  { id: 'instagram', label: 'Instagram', emoji: '📸', color: '#E1306C' },
  { id: 'tiktok', label: 'TikTok', emoji: '🎵', color: '#69C9D0' },
  { id: 'linkedin', label: 'LinkedIn', emoji: '💼', color: '#0A66C2' },
  { id: 'youtube', label: 'YouTube', emoji: '▶️', color: '#FF0000' },
  { id: 'facebook', label: 'Facebook', emoji: '👍', color: '#1877F2' },
  { id: 'other', label: 'Sonstiges', emoji: '🌐', color: '#8B82A0' },
];

const STATUSES: { id: PostStatus; label: string; color: string }[] = [
  { id: 'idea', label: 'Idee', color: '#5A5270' },
  { id: 'in-progress', label: 'In Arbeit', color: '#6F4E7C' },
  { id: 'ready', label: 'Bereit', color: '#FFD580' },
  { id: 'published', label: 'Publiziert', color: '#7BCB8B' },
];

const MONTHS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function getDaysInMonth(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7; // Monday start
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

const initialForm = { title: '', description: '', platform: 'instagram' as PostPlatform, scheduledDate: '', assignee: '', project: '', status: 'idea' as PostStatus };

export const ContentCalendar: React.FC = () => {
  const settings = getSettings();
  const today = new Date();
  const [posts, setPosts] = useState<ContentPost[]>(getPosts());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [modal, setModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [editPost, setEditPost] = useState<ContentPost | null>(null);
  const [form, setForm] = useState(initialForm);

  const refresh = () => setPosts(getPosts());

  const openCreate = (dateStr?: string) => {
    setEditPost(null);
    setForm({ ...initialForm, scheduledDate: dateStr || '' });
    setModal(true);
  };

  const openEdit = (p: ContentPost) => {
    setEditPost(p);
    setForm({ title: p.title, description: p.description || '', platform: p.platform, scheduledDate: p.scheduledDate, assignee: p.assignee || '', project: p.project || '', status: p.status });
    setModal(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.scheduledDate) return;
    if (editPost) { updatePost({ ...editPost, ...form }); }
    else { createPost(form); }
    setModal(false);
    refresh();
  };

  const days = getDaysInMonth(viewYear, viewMonth);

  const postsOnDay = (date: Date) => {
    const str = date.toISOString().slice(0, 10);
    return posts.filter(p => p.scheduledDate === str);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const upcoming = posts
    .filter(p => p.status !== 'published')
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    .slice(0, 8);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Redaktionsplanung</p>
          <h1 className="heading-lg">Content <span className="text-gradient">Kalender</span></h1>
        </div>
        <button className="btn-primary" onClick={() => openCreate()}><Plus size={16} /> Neuer Post</button>
      </div>

      <div className="page-content dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 'var(--gap-md)' }}>
        {/* Calendar */}
        <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--gap-md)' }}>
            <button className="btn-ghost" onClick={prevMonth}>←</button>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{MONTHS[viewMonth]} {viewYear}</span>
            <button className="btn-ghost" onClick={nextMonth}>→</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {DAYS.map((d: string) => (
              <div key={d} style={{ textAlign: 'center', padding: '0.4rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>{d}</div>
            ))}
            {days.map((date, i) => {
              if (!date) return <div key={`null-${i}`} />;
              const dayPosts = postsOnDay(date);
              const isToday = date.toDateString() === today.toDateString();
              return (
                <div
                  key={i}
                  onClick={() => openCreate(date.toISOString().slice(0, 10))}
                  style={{
                    minHeight: 70, padding: '0.4rem', borderRadius: 8, cursor: 'pointer',
                    background: isToday ? 'rgba(111,78,124,0.15)' : 'rgba(18,16,27,0.4)',
                    border: `1px solid ${isToday ? 'rgba(111,78,124,0.4)' : 'transparent'}`,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: isToday ? 800 : 500, color: isToday ? 'var(--lilac-300)' : 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    {date.getDate()}
                  </div>
                  {dayPosts.slice(0, 2).map(post => {
                    const plat = PLATFORMS.find(p => p.id === post.platform);
                    return (
                      <div
                        key={post.id}
                        onClick={e => { e.stopPropagation(); openEdit(post); }}
                        style={{ fontSize: '0.6rem', fontWeight: 600, padding: '0.1rem 0.3rem', borderRadius: 4, marginBottom: '0.1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', background: `${plat?.color}25`, color: plat?.color, border: `1px solid ${plat?.color}40` }}
                        title={post.title}
                      >
                        {plat?.emoji} {post.title}
                      </div>
                    );
                  })}
                  {dayPosts.length > 2 && <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>+{dayPosts.length - 2} mehr</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              📅 Demnächst geplant
            </div>
            {upcoming.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '1rem' }}>Noch keine Posts geplant</div>
            ) : (
              <AnimatePresence>
                {upcoming.map((post: ContentPost) => {
                  const plat = PLATFORMS.find(p => p.id === post.platform);
                  const stat = STATUSES.find(s => s.id === post.status);
                  return (
                    <motion.div
                      key={post.id} whileHover={{ x: 2 }}
                      style={{ padding: '0.7rem 0', borderBottom: '1px solid var(--glass-border)', cursor: 'pointer', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}
                      onClick={() => openEdit(post)}
                    >
                      <span style={{ fontSize: '1rem', lineHeight: 1, flexShrink: 0, marginTop: 2 }}>{plat?.emoji}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.title}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {new Date(post.scheduledDate + 'T00:00:00').toLocaleDateString('de-DE', { day: '2-digit', month: 'short' })}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '0.15rem 0.4rem', borderRadius: 4, background: `${stat?.color}20`, color: stat?.color, flexShrink: 0 }}>
                        {stat?.label}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>

          <div className="glass-panel" style={{ padding: 'var(--p-panel)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>Plattformen</div>
            {PLATFORMS.map(p => {
              const count = posts.filter(post => post.platform === p.id).length;
              return (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.3rem 0', fontSize: '0.8rem' }}>
                  <span>{p.emoji}</span>
                  <span style={{ flex: 1 }}>{p.label}</span>
                  <span style={{ color: p.color, fontWeight: 700 }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={editPost ? 'Post bearbeiten' : 'Neuer Post'}
        icon={CalendarIcon}
      >
        <FormGroup label="Titel*">
          <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Post Thema / Headline" autoFocus />
        </FormGroup>
        <FormGroup label="Beschreibung">
          <textarea className="form-textarea" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Caption, Hashtags, etc." />
        </FormGroup>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <FormGroup label="Plattform">
            <select className="form-select" value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value as PostPlatform })}>
              {PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.emoji} {p.label}</option>)}
            </select>
          </FormGroup>
          <FormGroup label="Datum*">
            <input className="form-input" type="date" value={form.scheduledDate} onChange={e => setForm({ ...form, scheduledDate: e.target.value })} />
          </FormGroup>
          <FormGroup label="Status">
            <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as PostStatus })}>
              {STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </FormGroup>
          <FormGroup label="Zuständig">
            <select className="form-select" value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })}>
              <option value="">Niemand</option>
              {settings.teamMembers.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </FormGroup>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          {editPost ? (
            <button className="btn-ghost" style={{ color: '#ff4d4d', padding: '0.4rem' }} onClick={() => { deletePost(editPost.id); setModal(false); refresh(); }}>
              <Trash2 size={14} /> Löschen
            </button>
          ) : <div />}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn-secondary" onClick={() => setModal(false)}>Abbrechen</button>
            <button className="btn-primary" onClick={handleSave} disabled={!form.title.trim() || !form.scheduledDate}>{editPost ? 'Speichern' : 'Erstellen'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};


