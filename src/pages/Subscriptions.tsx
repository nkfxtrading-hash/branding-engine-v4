import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Trash2, Bell, Check, Download, PieChart } from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { FormGroup } from '../components/ui/FormGroup';
import { getSettings, getTasks, createTask, logActivity, uid } from '../services/storage';
import { useAuthStore } from '../store/useAuthStore';
import { Subscription, SubStatus } from '../types/branding';

const CAT_META: Record<string, { emoji: string; label: string; color: string }> = {
  hosting:   { emoji: '🌐', label: 'Hosting & Domains', color: '#60A5FA' },
  tools:     { emoji: '🔧', label: 'Tools & Software', color: '#C084FC' },
  marketing: { emoji: '📣', label: 'Marketing',        color: '#4ADE80' },
  design:    { emoji: '🎨', label: 'Design',           color: '#F59E0B' },
  ai:        { emoji: '✨', label: 'KI & Automation',  color: '#F43F5E' },
  other:     { emoji: '📦', label: 'Sonstiges',         color: '#6B7280' },
};

const LS_KEY = 'mt_subscriptions_v1';

function loadSubs(): Subscription[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
}
function saveSubs(subs: Subscription[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(subs));
}


export const Subscriptions: React.FC = () => {
  const [subs, setSubs] = useState<Subscription[]>(loadSubs);
  const [modal, setModal] = useState(false);
  const [editSub, setEditSub] = useState<Subscription | null>(null);
  const [form, setForm] = useState({
    name: '', provider: '', cost: '', cycle: 'monthly' as 'monthly' | 'yearly',
    startDate: '', renewalDate: '', category: 'tools' as string, notes: '', cancelUrl: '',
  });

  const f = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const refresh = () => setSubs(loadSubs());

  const openCreate = () => {
    setEditSub(null);
    setForm({ name: '', provider: '', cost: '', cycle: 'monthly', startDate: new Date().toISOString().slice(0, 10), renewalDate: '', category: 'tools', notes: '', cancelUrl: '' });
    setModal(true);
  };

  const openEdit = (s: Subscription) => {
    setEditSub(s);
    setForm({ name: s.name, provider: s.provider, cost: s.cost.toString(), cycle: s.cycle, startDate: s.startDate, renewalDate: s.renewalDate, category: s.category, notes: s.notes || '', cancelUrl: s.cancelUrl || '' });
    setModal(true);
  };

  const handleSave = () => {
    if (!form.name || !form.cost || !form.renewalDate) return;
    const all = loadSubs();
    const sub: Subscription = {
      id: editSub?.id || uid(),
      name: form.name, provider: form.provider,
      cost: parseFloat(form.cost), cycle: form.cycle,
      startDate: form.startDate, renewalDate: form.renewalDate,
      category: form.category as any, notes: form.notes, cancelUrl: form.cancelUrl,
    };
    if (editSub) {
      const updated = all.map(s => s.id === sub.id ? sub : s);
      saveSubs(updated);
    } else {
      all.unshift(sub);
      saveSubs(all);
    }
    setModal(false);
    refresh();
  };

  const handleDelete = (id: string) => {
    saveSubs(loadSubs().filter(s => s.id !== id));
    refresh();
  };

  // Calculations
  const monthlyTotal = subs.reduce((sum: number, s: any) => sum + (s.cycle === 'yearly' ? s.cost / 12 : s.cost), 0);
  const yearlyTotal = monthlyTotal * 12;

  // Upcoming renewals (next 30 days)
  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const upcoming = subs.filter((s: any) => {
    const r = new Date(s.renewalDate);
    return r >= now && r <= in30;
  }).sort((a: any, b: any) => a.renewalDate.localeCompare(b.renewalDate));

  const daysUntil = (dateStr: string) => {
    const d = Math.ceil((new Date(dateStr).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return d;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Alle laufenden Kosten</p>
          <h1 className="heading-lg"><CreditCard size={20} color="var(--accent)" /> Abos & <span className="text-gradient">Verträge</span></h1>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={15} /> Abo hinzufügen</button>
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 'var(--gap-md)' }}>
          <div className="glass-panel stat-card" style={{ padding: 'var(--p-panel)' }}>
            <div className="stat-value" style={{ color: '#C084FC' }}>€{monthlyTotal.toFixed(0)}</div>
            <div className="stat-label">Monatliche Kosten</div>
          </div>
          <div className="glass-panel stat-card" style={{ padding: 'var(--p-panel)' }}>
            <div className="stat-value" style={{ color: '#60A5FA' }}>€{yearlyTotal.toFixed(0)}</div>
            <div className="stat-label">Jährliche Kosten</div>
          </div>
          <div className="glass-panel stat-card" style={{ padding: 'var(--p-panel)' }}>
            <div className="stat-value">{subs.length}</div>
            <div className="stat-label">Aktive Abos</div>
          </div>
          <div className="glass-panel stat-card" style={{ padding: 'var(--p-panel)' }}>
            <div className="stat-value" style={{ color: upcoming.length > 0 ? '#FACC15' : '#4ADE80' }}>{upcoming.length}</div>
            <div className="stat-label">Bald fällig (30d)</div>
          </div>
        </div>

        {/* Upcoming Renewals Alert */}
        {upcoming.length > 0 && (
          <div style={{ padding: '1rem 1.25rem', background: 'rgba(250,204,21,0.08)', border: '1px solid rgba(250,204,21,0.2)', borderRadius: 'var(--r-lg)', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <Bell size={18} color="#FACC15" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#FACC15', marginBottom: '0.4rem' }}>Bevorstehende Verlängerungen</div>
              {upcoming.map((s: any) => {
                const days = daysUntil(s.renewalDate);
                return (
                  <div key={s.id} style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginBottom: 2 }}>
                    <strong>{s.name}</strong> — €{s.cost} {s.cycle === 'yearly' ? '/Jahr' : '/Monat'} · <span style={{ color: days <= 7 ? '#F87171' : '#FACC15', fontWeight: 700 }}>in {days} Tagen</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Subscriptions List */}
        {subs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-3)' }}>
            <CreditCard size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p>Noch keine Abos erfasst.</p>
            <button className="btn-ghost" onClick={openCreate} style={{ marginTop: '0.5rem' }}>+ Erstes Abo hinzufügen</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {subs.map((sub: any, i: number) => {
              const cat = CAT_META[sub.category] || CAT_META.other;
              const days = daysUntil(sub.renewalDate);
              const isUrgent = days >= 0 && days <= 7;
              return (
                <motion.div
                  key={sub.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="glass-panel"
                  style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.875rem', cursor: 'pointer', borderColor: isUrgent ? 'rgba(250,204,21,0.3)' : undefined }}
                  onClick={() => openEdit(sub)}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: cat.color + '15', border: `1px solid ${cat.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                    {cat.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{sub.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginTop: 2 }}>
                      {sub.provider && `${sub.provider} · `}{cat.label}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>€{sub.cost}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-3)' }}>{sub.cycle === 'yearly' ? '/Jahr' : '/Monat'}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 80 }}>
                    <div style={{ fontSize: '0.72rem', color: isUrgent ? '#FACC15' : days < 0 ? '#F87171' : 'var(--text-3)', fontWeight: isUrgent ? 700 : 400 }}>
                      {days < 0 ? 'Abgelaufen' : days === 0 ? 'Heute!' : `in ${days}d`}
                    </div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-3)' }}>
                      {new Date(sub.renewalDate).toLocaleDateString('de-DE')}
                    </div>
                  </div>
                  <button className="btn-ghost btn-danger" style={{ padding: '0.3rem', flexShrink: 0 }} onClick={e => { e.stopPropagation(); handleDelete(sub.id); }}>
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Cost by category */}
        {subs.length > 0 && (
          <div className="glass-panel" style={{ padding: 'var(--p-panel)', marginTop: 'var(--gap-md)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem' }}>Kosten nach Kategorie</div>
            {Object.entries(CAT_META).map(([key, val]: [string, any]) => {
              const total = subs.filter((s: any) => s.category === key).reduce((sum: number, s: any) => sum + (s.cycle === 'yearly' ? s.cost / 12 : s.cost), 0);
              if (total === 0) return null;
              const pct = monthlyTotal > 0 ? (total / monthlyTotal * 100) : 0;
              return (
                <div key={key} style={{ marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                    <span>{val.emoji} {val.label}</span>
                    <span style={{ fontWeight: 700 }}>€{total.toFixed(0)}/Mo</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-raised)', borderRadius: 99, overflow: 'hidden' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.2 }} style={{ height: '100%', background: val.color, borderRadius: 99 }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={editSub ? 'Abo bearbeiten' : 'Neues Abo'}
        icon={CreditCard}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input className="form-input" value={form.name} onChange={e => f('name', e.target.value)} placeholder="z.B. Vercel Pro" />
            </div>
            <div className="form-group">
              <label className="form-label">Anbieter</label>
              <input className="form-input" value={form.provider} onChange={e => f('provider', e.target.value)} placeholder="z.B. Vercel Inc." />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Kosten (€) *</label>
              <input className="form-input" type="number" step="0.01" value={form.cost} onChange={e => f('cost', e.target.value)} placeholder="19.99" />
            </div>
            <div className="form-group">
              <label className="form-label">Zyklus</label>
              <select className="form-select" value={form.cycle} onChange={e => f('cycle', e.target.value)}>
                <option value="monthly">Monatlich</option>
                <option value="yearly">Jährlich</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Kategorie</label>
              <select className="form-select" value={form.category} onChange={e => f('category', e.target.value)}>
                {Object.entries(CAT_META).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Startdatum</label>
              <input className="form-input" type="date" value={form.startDate} onChange={e => f('startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Nächste Verlängerung *</label>
              <input className="form-input" type="date" value={form.renewalDate} onChange={e => f('renewalDate', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Kündigungs-Link</label>
            <input className="form-input" value={form.cancelUrl} onChange={e => f('cancelUrl', e.target.value)} placeholder="https://..." />
          </div>

          <div className="form-group">
            <label className="form-label">Notizen</label>
            <textarea className="form-textarea" rows={2} value={form.notes} onChange={e => f('notes', e.target.value)} placeholder="Vertragsbedingungen, Kündigungsfrist..." />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
            <button className="btn-secondary" onClick={() => setModal(false)}>Abbrechen</button>
            <button className="btn-primary" onClick={handleSave} disabled={!form.name || !form.cost || !form.renewalDate}>
              <Check size={15} /> {editSub ? 'Speichern' : 'Abo anlegen'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
