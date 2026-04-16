import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Mail, Phone, Building2, Trash2, Euro, Users, Search, Filter, Brain, ExternalLink, Loader2, Sparkles, RefreshCw, ArrowRight, GitBranch } from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { FormGroup } from '../components/ui/FormGroup';
import { getLeads, getLeadsAsync, createLead, updateLead, deleteLead, createTask, logActivity, getSettings } from '../services/storage';
import { useAuthStore } from '../store/useAuthStore';
import { Lead, LeadStatus } from '../types/branding';
import { researchCompany, TavilyResponse } from '../services/tavilyService';
import { useFunnelStore } from '../store/useFunnelStore';

const STAGES: { id: LeadStatus; label: string; color: string; desc: string }[] = [
  { id: 'lead', label: 'Lead', color: '#B3A8C9', desc: 'Neuer Web Lead' },
  { id: 'contacted', label: 'Discovery Call', color: '#7EC8E3', desc: 'KI-Website Demo' },
  { id: 'proposal', label: 'Web-Angebot', color: '#FFD580', desc: 'Offerte raus' },
  { id: 'client', label: 'Gekauft', color: '#7BCB8B', desc: 'Gewonnen!' },
  { id: 'archive', label: 'Verloren', color: '#5A5270', desc: 'Abgeschlossen' },
];

const initialForm = { name: '', company: '', email: '', phone: '', value: '', notes: '', source: '' };

export const CRM: React.FC = () => {
  const { user } = useAuthStore();
  const [leads, setLeads] = useState<Lead[]>(getLeads());
  const [filter, setFilter] = useState<LeadStatus | 'all'>('all');
  const [modal, setModal] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [form, setForm] = useState(initialForm);

  // Research State
  const [isResearching, setIsResearching] = useState(false);
  const [researchResult, setResearchResult] = useState<TavilyResponse | null>(null);
  const [researchError, setResearchError] = useState<string | null>(null);

  useEffect(() => {
    getLeadsAsync().then(data => { if (data.length) setLeads(data); });
  }, []);

  const refresh = () => setLeads(getLeads());

  const openCreate = () => { setEditLead(null); setForm(initialForm); setResearchResult(null); setResearchError(null); setModal(true); };
  const openEdit = (l: Lead) => {
    setEditLead(l);
    setForm({ name: l.name, company: l.company, email: l.email, phone: l.phone || '', value: l.value?.toString() || '', notes: l.notes || '', source: l.source || '' });
    setResearchResult(null);
    setResearchError(null);
    setModal(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (editLead) {
      updateLead({ ...editLead, ...form, value: form.value ? parseFloat(form.value) : undefined });
    } else {
      createLead({ name: form.name, company: form.company, email: form.email, phone: form.phone, value: form.value ? parseFloat(form.value) : undefined, notes: form.notes, source: form.source, status: 'lead' });
    }
    setModal(false);
    refresh();
  };

  const changeStatus = (lead: Lead, status: LeadStatus) => {
    updateLead({ ...lead, status });
    if (status === 'client') {
      createTask({
        title: `🎉 Onboarding: ${lead.name} (${lead.company})`,
        description: `Neuer Kunde! Website-Projekt starten, Briefing vorbereiten, Zugänge einrichten.`,
        assignee: user?.name || 'Georg',
        priority: 'high',
        status: 'backlog',
        tags: ['onboarding', 'kunde', 'new'],
        linkedLeadId: lead.id,
      });
      logActivity('lead_won', user?.name || 'System', user?.id || '0', lead.name, `${lead.company} ist jetzt Kunde!`, lead.id, 'crm');
    } else if (status === 'proposal') {
      logActivity('lead_promoted', user?.name || 'System', user?.id || '0', lead.name, `Angebot verschickt an ${lead.company}`, lead.id, 'crm');
    } else {
      logActivity('lead_promoted', user?.name || 'System', user?.id || '0', lead.name, `Status: ${status}`, lead.id, 'crm');
    }
    refresh();
  };

  const remove = (id: string) => { deleteLead(id); refresh(); };

  // ── KI-Recherche ──
  const handleResearch = async () => {
    const companyName = form.company?.trim();
    if (!companyName) {
      setResearchError('Bitte zuerst einen Firmennamen eingeben.');
      return;
    }

    const settings = getSettings();
    if (!settings.tavilyApiKey) {
      setResearchError('Kein Tavily API Key hinterlegt. Gehe zu Einstellungen → Integrationen.');
      return;
    }

    setIsResearching(true);
    setResearchError(null);
    setResearchResult(null);

    try {
      const result = await researchCompany(settings.tavilyApiKey, companyName);
      setResearchResult(result);
      logActivity('lead_promoted', user?.name || 'System', user?.id || '0', companyName, `KI-Recherche durchgeführt für ${companyName}`, editLead?.id, 'crm');
    } catch (err: any) {
      setResearchError(err.message || 'Recherche fehlgeschlagen.');
    } finally {
      setIsResearching(false);
    }
  };

  const applyResearchToNotes = () => {
    if (!researchResult) return;
    const sourcesText = researchResult.results.map((r, i) => `${i + 1}. ${r.title} — ${r.url}`).join('\n');
    const fullText = `🤖 KI-Recherche (${new Date().toLocaleDateString('de-DE')}):\n\n${researchResult.answer}\n\n📎 Quellen:\n${sourcesText}`;
    setForm(prev => ({ ...prev, notes: prev.notes ? `${prev.notes}\n\n---\n\n${fullText}` : fullText }));
  };

  const displayed = filter === 'all' ? leads : leads.filter(l => l.status === filter);
  const totalValue = leads.filter(l => l.status === 'client').reduce((s, l) => s + (l.value || 0), 0);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Sales Pipeline</p>
          <h1 className="heading-lg">CRM & <span className="text-gradient">Leads</span></h1>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Neuer Lead</button>
      </div>

      <div className="page-content">
        {/* Pipeline Stats */}
        <div style={{ display: 'flex', gap: 'var(--gap-md)', marginBottom: 'var(--gap-md)', flexWrap: 'wrap' }}>
          {STAGES.map(stage => {
            const count = leads.filter(l => l.status === stage.id).length;
            const val = leads.filter(l => l.status === stage.id).reduce((s, l) => s + (l.value || 0), 0);
            return (
              <motion.button
                key={stage.id}
                onClick={() => setFilter(filter === stage.id ? 'all' : stage.id)}
                className="glass-panel"
                style={{ padding: 'var(--p-panel)', cursor: 'pointer', border: `1px solid ${filter === stage.id ? stage.color + '80' : 'var(--glass-border)'}`, flex: 1, minWidth: 120, textAlign: 'center' }}
                whileHover={{ y: -2 }}
              >
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stage.color }}>{count}</div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: stage.color, marginBottom: '0.15rem' }}>{stage.label}</div>
                {val > 0 && <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>€{val.toLocaleString('de-DE')}</div>}
              </motion.button>
            );
          })}
          <motion.div className="glass-panel" style={{ padding: 'var(--p-panel)', flex: 1, minWidth: 120, textAlign: 'center', borderColor: '#7BCB8B40' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#7BCB8B' }}>€{totalValue.toLocaleString('de-DE')}</div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#7BCB8B' }}>Gewonnen</div>
          </motion.div>
        </div>

        {/* Leads Table */}
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <table className="clients-table">
            <thead>
              <tr>
                <th>Name / Firma</th>
                <th>Kontakt</th>
                <th>Wert</th>
                <th>Status</th>
                <th>Quelle</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {displayed.map(lead => (
                  <motion.tr
                    key={lead.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    style={{ cursor: 'pointer' }}
                    onClick={() => openEdit(lead)}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(111,78,124,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, color: 'var(--lilac-300)', flexShrink: 0 }}>
                          {lead.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{lead.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                            <Building2 size={10} /> {lead.company}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        {lead.email && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Mail size={11} /> {lead.email}</span>}
                        {lead.phone && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Phone size={11} /> {lead.phone}</span>}
                      </div>
                    </td>
                    <td>
                      {lead.value ? (
                        <span style={{ fontWeight: 700, color: '#7BCB8B', display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Euro size={12} /> {lead.value.toLocaleString('de-DE')}
                        </span>
                      ) : '–'}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ width: 'auto', padding: '0.25rem 1.75rem 0.25rem 0.6rem', fontSize: '0.75rem', height: 'auto' }}
                        value={lead.status}
                        onClick={e => e.stopPropagation()}
                        onChange={e => { changeStatus(lead, e.target.value as LeadStatus); }}
                      >
                        {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lead.source || '–'}</td>
                    <td onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn-ghost" style={{ padding: '0.25rem' }} title="In Pipeline" onClick={() => {
                        const { createPipeline } = useFunnelStore.getState();
                        createPipeline(`Website: ${lead.company || lead.name}`, lead.id, lead.value);
                      }}>
                        <GitBranch size={14} color="var(--accent)" />
                      </button>
                      <button className="btn-ghost" style={{ padding: '0.25rem', color: '#ff4d4d' }} onClick={() => remove(lead.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {displayed.length === 0 && (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Noch keine {filter !== 'all' ? STAGES.find(s => s.id === filter)?.label + ' ' : ''}Leads vorhanden.
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={editLead ? 'Lead bearbeiten' : 'Neuer Lead'}
        icon={Users}
        maxWidth={720}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <FormGroup label="Name*">
            <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Max Mustermann" autoFocus />
          </FormGroup>
          <FormGroup label="Firma">
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="form-input" style={{ flex: 1 }} value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Muster GmbH" />
              <button
                onClick={handleResearch}
                disabled={isResearching || !form.company.trim()}
                title="KI-Recherche starten"
                style={{
                  background: isResearching ? 'rgba(138,79,255,0.2)' : 'linear-gradient(135deg, #8A4FFF, #6366f1)',
                  border: 'none', color: '#fff', width: 42, height: 42, borderRadius: 10,
                  cursor: isResearching ? 'wait' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'all 0.2s',
                  boxShadow: '0 4px 12px rgba(138,79,255,0.3)',
                }}
              >
                {isResearching ? <Loader2 size={18} className="spin-animation" /> : <Brain size={18} />}
              </button>
            </div>
          </FormGroup>
          <FormGroup label="E-Mail">
            <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="max@firma.de" />
          </FormGroup>
          <FormGroup label="Telefon">
            <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+49 ..." />
          </FormGroup>
          <FormGroup label="Wert (€)">
            <input className="form-input" type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} placeholder="5000" />
          </FormGroup>
          <FormGroup label="Quelle">
            <input className="form-input" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="Empfehlung, LinkedIn..." />
          </FormGroup>
        </div>

        {/* ── KI-Recherche Ergebnis ── */}
        <AnimatePresence>
          {isResearching && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                padding: '1.25rem', marginTop: '1rem',
                background: 'rgba(138,79,255,0.06)', borderRadius: 14,
                border: '1px solid rgba(138,79,255,0.15)',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'rgba(138,79,255,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'pulse 2s ease-in-out infinite',
              }}>
                <Brain size={20} color="#8A4FFF" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent)' }}>KI-Recherche läuft...</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>Tavily durchsucht das Web nach "{form.company}"</div>
              </div>
            </motion.div>
          )}

          {researchError && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                padding: '1rem 1.25rem', marginTop: '1rem',
                background: 'rgba(239,68,68,0.06)', borderRadius: 12,
                border: '1px solid rgba(239,68,68,0.15)',
                fontSize: '0.85rem', color: '#EF4444',
              }}
            >
              ⚠️ {researchError}
            </motion.div>
          )}

          {researchResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: '1rem', borderRadius: 16, overflow: 'hidden',
                border: '1px solid rgba(138,79,255,0.15)',
                background: 'rgba(138,79,255,0.04)',
              }}
            >
              {/* Header */}
              <div style={{
                padding: '1rem 1.25rem',
                background: 'rgba(138,79,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                borderBottom: '1px solid rgba(138,79,255,0.1)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={16} color="#8A4FFF" />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent)' }}>KI-Recherche: {form.company}</span>
                </div>
                <button
                  onClick={handleResearch}
                  style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', padding: '0.25rem' }}
                  title="Erneut recherchieren"
                >
                  <RefreshCw size={14} />
                </button>
              </div>

              {/* Summary */}
              <div style={{ padding: '1.25rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)', marginBottom: '0.5rem' }}>Zusammenfassung</div>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--text-1)', margin: 0 }}>
                  {researchResult.answer}
                </p>
              </div>

              {/* Sources */}
              {researchResult.results.length > 0 && (
                <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)', marginBottom: '0.75rem' }}>📎 Quellen ({researchResult.results.length})</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {researchResult.results.map((r, i) => (
                      <a
                        key={i}
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                          padding: '0.6rem 0.75rem', borderRadius: 10,
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                          textDecoration: 'none', transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(138,79,255,0.2)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)'; }}
                      >
                        <div style={{
                          width: 28, height: 28, borderRadius: 8,
                          background: 'rgba(138,79,255,0.1)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0, marginTop: 2,
                        }}>
                          <ExternalLink size={13} color="#8A4FFF" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-1)', marginBottom: '0.15rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {r.title || new URL(r.url).hostname}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as any }}>
                            {r.content.slice(0, 150)}{r.content.length > 150 ? '...' : ''}
                          </div>
                        </div>
                        <div style={{
                          fontSize: '0.6rem', fontWeight: 700, color: 'var(--accent)',
                          background: 'rgba(138,79,255,0.1)', padding: '0.15rem 0.4rem',
                          borderRadius: 6, flexShrink: 0, marginTop: 4,
                        }}>
                          {Math.round(r.score * 100)}%
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Action */}
              <div style={{ padding: '0.75rem 1.25rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={applyResearchToNotes}
                  className="btn-primary"
                  style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <ArrowRight size={14} /> In Notizen übernehmen
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <FormGroup label="Notizen">
          <textarea className="form-textarea" rows={form.notes && form.notes.length > 200 ? 8 : 2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Interne Anmerkungen..." />
        </FormGroup>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={() => setModal(false)}>Abbrechen</button>
          <button className="btn-primary" onClick={handleSave} disabled={!form.name.trim()}>{editLead ? 'Speichern' : 'Erstellen'}</button>
        </div>
      </Modal>

      {/* Spinner animation */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin-animation { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
};
