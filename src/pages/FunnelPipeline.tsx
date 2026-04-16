/**
 * Funnel Pipeline — Enterprise Deal Flow with Stage-Based Detail Tabs
 * The Nile Flow: Lead → Discovery (Audit) → Branding → Components → Website → Launch → Upsell
 */
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch, Plus, ArrowRight, Mail, CheckCircle, Loader2,
  Briefcase, Euro, Eye, LayoutTemplate, Palette, X, Send, Trash2,
  Search, Globe, Zap, Shield, CheckCircle2, AlertTriangle, Layers,
  Rocket, ExternalLink, ChevronRight, FileText,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { FormGroup } from '../components/ui/FormGroup';
import { useFunnelStore } from '../store/useFunnelStore';
import { getLeads, getClients } from '../services/storage';
import { executeStageAutomations } from '../services/automationService';
import { useAuthStore } from '../store/useAuthStore';
import { FUNNEL_STAGES } from '../types/funnelTypes';
import { fetchHtml, runClientAudit } from './Analytics';
import type { FunnelPipeline as PipelineType, FunnelStage, PipelineAuditResult } from '../types/funnelTypes';
import type { Lead, Client, Page, BrandingData } from '../types/branding';

interface FunnelProps {
  onNavigate?: (p: Page) => void;
}

/* ── Mini Score Ring (compact for deal detail) ── */
const MiniScore: React.FC<{ value: number; label: string; color: string }> = ({ value, label, color }) => (
  <div style={{ textAlign: 'center' }}>
    <div style={{ position: 'relative', width: 52, height: 52, margin: '0 auto 4px' }}>
      <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="2.5" />
        <circle cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={`${value} ${100 - value}`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color }}>{value}</div>
    </div>
    <div style={{ fontSize: '0.6rem', color: '#a3a3a3', fontWeight: 600 }}>{label}</div>
  </div>
);

const scoreColor = (s: number) => s >= 80 ? '#4ADE80' : s >= 50 ? '#FACC15' : '#F87171';

/* ── Deal Detail Tab Button ── */
const TabBtn: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string; badge?: string }> = ({ active, onClick, icon, label, badge }) => (
  <button onClick={onClick} style={{
    padding: '0.5rem 0.85rem', borderRadius: 8, border: 'none', cursor: 'pointer',
    background: active ? '#1a1a1a' : 'transparent',
    color: active ? '#fff' : '#737373', fontSize: '0.75rem', fontWeight: 600,
    display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  }}>
    {icon}{label}
    {badge && <span style={{ fontSize: '0.6rem', background: active ? '#333' : '#1a1a1a', padding: '1px 6px', borderRadius: 4, color: '#a3a3a3' }}>{badge}</span>}
  </button>
);

export const FunnelPipeline: React.FC<FunnelProps> = ({ onNavigate }) => {
  const { user } = useAuthStore();
  const {
    pipelines, createPipeline, updatePipeline, deletePipeline,
    setStage, attachBranding, setActivePipeline, saveAuditResult, loadPipelines,
  } = useFunnelStore();

  useEffect(() => { loadPipelines(); }, []);

  const [modal, setModal] = useState(false);
  const [detailPipeline, setDetailPipeline] = useState<PipelineType | null>(null);
  const [form, setForm] = useState({ name: '', leadId: '', revenue: '' });
  const [detailTab, setDetailTab] = useState<'overview' | 'audit' | 'branding' | 'components' | 'website' | 'launch'>('overview');

  // Audit state (inline in deal detail)
  const [auditUrl, setAuditUrl] = useState('');
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState('');

  const leads = getLeads() as Lead[];
  const clients = (getClients() as Client[]).filter((c: Client) => c.brandingData);

  const totalRevenue = pipelines.reduce((sum, p) => sum + (p.revenue || 0), 0);

  // Sync detailPipeline with store when pipelines change
  useEffect(() => {
    if (detailPipeline) {
      const updated = pipelines.find(p => p.id === detailPipeline.id);
      if (updated) setDetailPipeline(updated);
    }
  }, [pipelines]);

  // Pre-fill audit URL from pipeline
  useEffect(() => {
    if (detailPipeline?.targetUrl) setAuditUrl(detailPipeline.targetUrl);
    else setAuditUrl('');
  }, [detailPipeline?.id]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    createPipeline(form.name.trim(), form.leadId || undefined, form.revenue ? Number(form.revenue) : undefined);
    if (form.leadId) {
      const lead = leads.find(l => l.id === form.leadId);
      if (lead) {
        const latest = useFunnelStore.getState().pipelines[0];
        if (latest) updatePipeline(latest.id, { notes: `Client: ${lead.name} (${lead.company}) — ${lead.email}` });
      }
    }
    setModal(false);
    setForm({ name: '', leadId: '', revenue: '' });
  };

  const handleStageChange = async (pipeline: PipelineType, newStage: FunnelStage) => {
    const previousStage = pipeline.stage;
    setStage(pipeline.id, newStage);
    const lead = pipeline.leadId ? leads.find(l => l.id === pipeline.leadId) : undefined;
    try {
      await executeStageAutomations({
        pipeline: { ...pipeline, stage: newStage }, previousStage, newStage,
        recipientEmail: lead?.email, recipientName: lead?.name,
        actorName: user?.name || 'System', actorId: user?.id || '0',
      });
    } catch (err) { console.error('Automation error:', err); }
  };

  const manualSendEmail = async (pipeline: PipelineType) => {
    const lead = pipeline.leadId ? leads.find(l => l.id === pipeline.leadId) : undefined;
    if (!lead?.email) return alert('Lead hat keine Email-Adresse.');
    try {
      await executeStageAutomations({
        pipeline, previousStage: pipeline.stage, newStage: pipeline.stage,
        recipientEmail: lead.email, recipientName: lead.name, actorName: user?.name || 'System', actorId: user?.id || '0'
      });
      alert('E-Mail Sequenz ausgelöst!');
    } catch { alert('E-Mail Versand fehlgeschlagen.'); }
  };

  const handleAttachBranding = (pipelineId: string, clientId: string) => {
    const client = clients.find((c: Client) => c.id === clientId);
    if (client?.brandingData) attachBranding(pipelineId, clientId, client.brandingData);
  };

  const openDetail = (p: PipelineType) => {
    setDetailPipeline(p);
    setActivePipeline(p.id);
    setDetailTab('overview');
  };

  // ── Inline Audit ──
  const runInlineAudit = async () => {
    if (!auditUrl.trim() || !detailPipeline) return;
    let cleanUrl = auditUrl.trim();
    if (!cleanUrl.startsWith('http')) cleanUrl = 'https://' + cleanUrl;
    setAuditLoading(true);
    setAuditError('');
    try {
      const { html, loadTime } = await fetchHtml(cleanUrl);
      const result = runClientAudit(cleanUrl, html, loadTime);
      const auditData: PipelineAuditResult = {
        scores: result.scores,
        items: result.items.map(i => ({ title: i.title, status: i.status, detail: i.detail, category: i.category })),
        meta: result.meta,
        pageTitle: result.title,
        checkedAt: new Date().toISOString(),
      };
      saveAuditResult(detailPipeline.id, cleanUrl, auditData);
      setAuditUrl(cleanUrl);
    } catch (err: any) {
      setAuditError(err.message || 'Analyse fehlgeschlagen.');
    } finally {
      setAuditLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ padding: '0 1rem' }}>
      {/* ── Header ── */}
      <div className="page-header" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-1)', paddingBottom: '1.5rem' }}>
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem', color: 'var(--text-3)' }}>Nile Flow · Enterprise Pipeline</p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.5rem' }}>
            <Briefcase size={24} color="var(--text-1)" /> Sales Pipeline
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ padding: '0.75rem 1.25rem', background: '#0a0a0a', border: '1px solid var(--border-1)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Euro size={16} color="#ffffff" className="opacity-50" />
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', lineHeight: 1 }}>€{totalRevenue.toLocaleString('de-DE')}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>Total Pipeline Value</div>
            </div>
          </div>
          <button style={{
            background: '#ffffff', color: '#000', border: 'none', padding: '0.75rem 1.25rem',
            borderRadius: 8, fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
          }} onClick={() => setModal(true)}>
            <Plus size={16} /> New Deal
          </button>
        </div>
      </div>

      {/* ── Kanban Columns ── */}
      <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '2rem', minHeight: '75vh' }}>
        {FUNNEL_STAGES.map(stage => {
          const stagePipelines = pipelines.filter(p => p.stage === stage.id);
          const stageValue = stagePipelines.reduce((acc, p) => acc + (p.revenue || 0), 0);
          return (
            <div key={stage.id} style={{ flex: '1 0 280px', minWidth: 280, background: '#0d0d0d', borderRadius: 12, border: '1px solid #1a1a1a', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: 4, background: stage.color || '#fff' }} />
                  <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#e5e5e5' }}>{stage.label}</span>
                  <span style={{ background: '#1a1a1a', color: '#a3a3a3', padding: '2px 8px', borderRadius: 12, fontSize: '0.7rem', fontWeight: 600 }}>{stagePipelines.length}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#737373', fontWeight: 500 }}>€{stageValue.toLocaleString('de-DE')}</div>
              </div>
              <div style={{ padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', flex: 1, overflowY: 'auto' }}>
                {stagePipelines.map(pipeline => {
                  const lead = pipeline.leadId ? leads.find(l => l.id === pipeline.leadId) : null;
                  const hasAudit = !!pipeline.auditResult;
                  const hasBrand = !!pipeline.brandingJson;
                  return (
                    <motion.div key={pipeline.id} layout initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                      style={{ background: '#141414', border: '1px solid #262626', borderRadius: 8, padding: '0.85rem', cursor: 'pointer', transition: 'border-color 0.2s' }}
                      onClick={() => openDetail(pipeline)}
                      whileHover={{ borderColor: '#404040' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#fff', lineHeight: 1.3, flex: 1, minWidth: 0 }}>{pipeline.name}</div>
                        <div onClick={(e) => { e.stopPropagation(); manualSendEmail(pipeline); }} style={{ cursor: 'pointer', color: '#737373', flexShrink: 0, marginLeft: 8 }} title="E-Mail senden">
                          <Send size={13} />
                        </div>
                      </div>
                      {lead && (
                        <div style={{ fontSize: '0.72rem', color: '#a3a3a3', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Briefcase size={11} /> {lead.company}
                        </div>
                      )}
                      {/* Status Badges */}
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                        {hasAudit && <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: 4, background: 'rgba(96,165,250,0.1)', color: '#60A5FA', fontWeight: 600 }}>🔍 SEO {pipeline.auditResult!.scores.seo}</span>}
                        {hasBrand && <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: 4, background: 'rgba(245,158,11,0.1)', color: '#F59E0B', fontWeight: 600 }}>🎨 CI</span>}
                        {pipeline.selectedComponents.length > 0 && <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: 4, background: 'rgba(6,182,212,0.1)', color: '#06B6D4', fontWeight: 600 }}>🧩 {pipeline.selectedComponents.length}</span>}
                        {pipeline.targetUrl && <span style={{ fontSize: '0.6rem', padding: '2px 6px', borderRadius: 4, background: 'rgba(255,255,255,0.03)', color: '#525252', fontWeight: 600 }}>🌐</span>}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4ADE80' }}>€{pipeline.revenue ? pipeline.revenue.toLocaleString('de-DE') : '0'}</div>
                        {stage.id !== 'upsell' && (
                          <button onClick={(e) => {
                            e.stopPropagation();
                            const nextIdx = FUNNEL_STAGES.findIndex(s => s.id === stage.id) + 1;
                            if (nextIdx < FUNNEL_STAGES.length) handleStageChange(pipeline, FUNNEL_STAGES[nextIdx].id);
                          }} style={{
                            background: 'transparent', border: '1px solid #333', color: '#a3a3a3',
                            borderRadius: 6, padding: '3px 8px', fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer'
                          }}>
                            Next <ArrowRight size={10} />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Create Deal Modal ── */}
      {modal && (
        <Modal isOpen={modal} title="Deal erstellen" onClose={() => setModal(false)}>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <FormGroup label="Deal Name">
              <input autoFocus className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Kundenprojekt 2026" required />
            </FormGroup>
            <FormGroup label="Erwarteter Umsatz (€)">
              <input type="number" className="form-input" value={form.revenue} onChange={e => setForm({ ...form, revenue: e.target.value })} placeholder="5000" />
            </FormGroup>
            <FormGroup label="Kunde verknüpfen (Lead)">
              <select className="form-select" value={form.leadId} onChange={e => setForm({ ...form, leadId: e.target.value })}>
                <option value="">-- Keiner --</option>
                {leads.map(l => <option key={l.id} value={l.id}>{l.name} ({l.company})</option>)}
              </select>
            </FormGroup>
            <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>Deal erstellen</button>
          </form>
        </Modal>
      )}

      {/* ══════════════════════════════════════════════════════════ */}
      {/* ═══ DEAL DETAIL MODAL — THE COMMAND CENTER ═══════════ */}
      {/* ══════════════════════════════════════════════════════════ */}
      {detailPipeline && (
        <Modal isOpen={!!detailPipeline} title="" onClose={() => { setDetailPipeline(null); setActivePipeline(null); }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', color: '#e5e5e5', minHeight: 400 }}>

            {/* Deal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, lineHeight: 1.2 }}>{detailPipeline.name}</h2>
                {detailPipeline.targetUrl && (
                  <a href={detailPipeline.targetUrl} target="_blank" rel="noreferrer"
                    style={{ fontSize: '0.72rem', color: '#60A5FA', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                    <Globe size={11} /> {detailPipeline.targetUrl} <ExternalLink size={9} />
                  </a>
                )}
              </div>
              <span style={{ color: '#4ADE80', fontWeight: 700, fontSize: '1.15rem', flexShrink: 0 }}>€{detailPipeline.revenue?.toLocaleString('de-DE') || 0}</span>
            </div>

            {/* Stage Buttons */}
            <div style={{ background: '#0a0a0a', padding: '0.85rem', borderRadius: 10, border: '1px solid #1a1a1a' }}>
              <div style={{ fontWeight: 600, fontSize: '0.7rem', color: '#525252', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: 1 }}>Pipeline Stage</div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {FUNNEL_STAGES.map(s => (
                  <button key={s.id} onClick={() => handleStageChange(detailPipeline, s.id)}
                    style={{
                      background: detailPipeline.stage === s.id ? s.color : 'transparent',
                      color: detailPipeline.stage === s.id ? '#fff' : '#737373',
                      border: `1px solid ${detailPipeline.stage === s.id ? s.color : '#262626'}`,
                      borderRadius: 6, padding: '5px 10px', fontSize: '0.72rem', cursor: 'pointer', transition: 'all 0.2s',
                      fontWeight: detailPipeline.stage === s.id ? 700 : 500,
                    }}>
                    {s.icon} {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', background: '#0a0a0a', padding: '0.35rem', borderRadius: 10, border: '1px solid #1a1a1a' }}>
              <TabBtn active={detailTab === 'overview'} onClick={() => setDetailTab('overview')} icon={<Eye size={13} />} label="Übersicht" />
              <TabBtn active={detailTab === 'audit'} onClick={() => setDetailTab('audit')} icon={<Search size={13} />} label="SEO Audit" badge={detailPipeline.auditResult ? `${detailPipeline.auditResult.scores.seo}` : undefined} />
              <TabBtn active={detailTab === 'branding'} onClick={() => setDetailTab('branding')} icon={<Palette size={13} />} label="Branding" badge={detailPipeline.brandingJson ? '✓' : undefined} />
              <TabBtn active={detailTab === 'website'} onClick={() => setDetailTab('website')} icon={<LayoutTemplate size={13} />} label="Website" badge={detailPipeline.websitePages.length > 0 ? `${detailPipeline.websitePages.length}` : undefined} />
              <TabBtn active={detailTab === 'launch'} onClick={() => setDetailTab('launch')} icon={<Rocket size={13} />} label="Launch" />
            </div>

            {/* ══ Tab Content ══ */}
            <div style={{ background: '#0d0d0d', borderRadius: 10, border: '1px solid #1a1a1a', padding: '1.25rem', flex: 1 }}>

              {/* Overview Tab */}
              {detailTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {/* Quick Stats */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '0.75rem' }}>
                    <div style={{ background: '#141414', border: '1px solid #1a1a1a', borderRadius: 8, padding: '0.85rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: '#525252', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Stage</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: FUNNEL_STAGES.find(s => s.id === detailPipeline.stage)?.color }}>{FUNNEL_STAGES.find(s => s.id === detailPipeline.stage)?.label}</div>
                    </div>
                    <div style={{ background: '#141414', border: '1px solid #1a1a1a', borderRadius: 8, padding: '0.85rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: '#525252', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>SEO</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: detailPipeline.auditResult ? scoreColor(detailPipeline.auditResult.scores.seo) : '#333' }}>{detailPipeline.auditResult ? detailPipeline.auditResult.scores.seo : '—'}</div>
                    </div>
                    <div style={{ background: '#141414', border: '1px solid #1a1a1a', borderRadius: 8, padding: '0.85rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: '#525252', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>CI</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: detailPipeline.brandingJson ? '#F59E0B' : '#333' }}>{detailPipeline.brandingJson ? '✓' : '—'}</div>
                    </div>
                    <div style={{ background: '#141414', border: '1px solid #1a1a1a', borderRadius: 8, padding: '0.85rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.6rem', color: '#525252', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Pages</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: detailPipeline.websitePages.length > 0 ? '#10B981' : '#333' }}>{detailPipeline.websitePages.length || '—'}</div>
                    </div>
                  </div>

                  {/* Branding Colors Preview */}
                  {detailPipeline.brandingJson && (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.7rem', color: '#525252', fontWeight: 600 }}>CI:</span>
                      {detailPipeline.brandingJson.colors.map(c => (
                        <div key={c.hex} style={{ width: 20, height: 20, borderRadius: 4, background: c.hex, border: '1px solid #333' }} title={`${c.name} · ${c.hex}`} />
                      ))}
                      <span style={{ fontSize: '0.7rem', color: '#525252', marginLeft: 8 }}>{detailPipeline.brandingJson.typography.primary}</span>
                    </div>
                  )}

                  {/* Notes */}
                  <div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#525252', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>Notizen</div>
                    <textarea
                      className="form-textarea"
                      value={detailPipeline.notes || ''}
                      onChange={e => updatePipeline(detailPipeline.id, { notes: e.target.value })}
                      placeholder="Notizen zum Deal — werden automatisch gespeichert..."
                      style={{ minHeight: 80, background: '#141414', borderColor: '#262626', color: '#e5e5e5', fontSize: '0.8rem', resize: 'vertical', width: '100%', borderRadius: 8, padding: '0.75rem', border: '1px solid #262626', fontFamily: 'var(--font)' }}
                    />
                  </div>

                  {/* Quick Navigation */}
                  {onNavigate && (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
                      <button onClick={() => { setDetailPipeline(null); onNavigate('website-builder'); }} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        <LayoutTemplate size={13} /> Builder
                      </button>
                      <button onClick={() => { setDetailPipeline(null); onNavigate('component-library'); }} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        <Layers size={13} /> Components
                      </button>
                      <button onClick={() => { setDetailPipeline(null); onNavigate('branding-engine'); }} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        <Palette size={13} /> Branding Engine
                      </button>
                      <button onClick={() => { setDetailPipeline(null); onNavigate('analytics'); }} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}>
                        <Search size={13} /> SEO Checker
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ════ Audit Tab ════ */}
              {detailTab === 'audit' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', color: '#525252', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>🔍 Website Discovery — SEO Audit</div>

                  {/* URL Input + Trigger */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 250px', position: 'relative' }}>
                      <Globe size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#525252', pointerEvents: 'none' }} />
                      <input className="form-input" placeholder="kunden-website.de"
                        value={auditUrl} onChange={e => setAuditUrl(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && runInlineAudit()}
                        disabled={auditLoading}
                        style={{ paddingLeft: 32, background: '#141414', borderColor: '#262626', color: '#e5e5e5' }} />
                    </div>
                    <button className="btn-primary" onClick={runInlineAudit} disabled={auditLoading || !auditUrl.trim()}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
                      {auditLoading ? <><Loader2 size={13} className="spin" /> Analysiere...</> : <><Search size={13} /> Audit starten</>}
                    </button>
                  </div>

                  {auditError && (
                    <div style={{ padding: '0.75rem', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 8, color: '#F87171', fontSize: '0.78rem' }}>⚠️ {auditError}</div>
                  )}

                  {/* Audit Results */}
                  {detailPipeline.auditResult && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {/* Score Rings */}
                      <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', padding: '0.75rem 0' }}>
                        <MiniScore value={detailPipeline.auditResult.scores.seo} label="SEO" color={scoreColor(detailPipeline.auditResult.scores.seo)} />
                        <MiniScore value={detailPipeline.auditResult.scores.perf} label="Speed" color={scoreColor(detailPipeline.auditResult.scores.perf)} />
                        <MiniScore value={detailPipeline.auditResult.scores.access} label="A11Y" color={scoreColor(detailPipeline.auditResult.scores.access)} />
                        <MiniScore value={detailPipeline.auditResult.scores.best} label="Best" color={scoreColor(detailPipeline.auditResult.scores.best)} />
                      </div>

                      {/* Meta Stats */}
                      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.72rem', color: '#737373', justifyContent: 'center' }}>
                        <span>⏱ {detailPipeline.auditResult.meta.loadTime}ms</span>
                        <span>📄 {detailPipeline.auditResult.meta.size}</span>
                        <span>🔗 {detailPipeline.auditResult.meta.links} Links</span>
                        <span>🖼 {detailPipeline.auditResult.meta.images} Bilder</span>
                      </div>

                      {/* Issues List (compact) */}
                      <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                        {detailPipeline.auditResult.items.filter(i => i.status !== 'pass').slice(0, 8).map((item, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0', borderBottom: '1px solid #1a1a1a', fontSize: '0.75rem' }}>
                            <span>{item.status === 'fail' ? '❌' : '⚠️'}</span>
                            <span style={{ color: '#e5e5e5', flex: 1, minWidth: 0 }}>{item.title}</span>
                            <span style={{ fontSize: '0.6rem', color: '#525252', textTransform: 'uppercase', flexShrink: 0 }}>{item.category}</span>
                          </div>
                        ))}
                      </div>

                      <div style={{ fontSize: '0.65rem', color: '#525252', textAlign: 'center' }}>
                        Geprüft: {new Date(detailPipeline.auditResult.checkedAt).toLocaleString('de-DE')}
                      </div>
                    </motion.div>
                  )}

                  {!detailPipeline.auditResult && !auditLoading && (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#333' }}>
                      <Search size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                      <p style={{ fontSize: '0.78rem', color: '#525252' }}>Kunden-URL eingeben und Audit starten um die Ist-Situation zu analysieren.</p>
                    </div>
                  )}
                </div>
              )}

              {/* ════ Branding Tab ════ */}
              {detailTab === 'branding' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', color: '#525252', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>🎨 Corporate Identity</div>

                  {detailPipeline.brandingJson ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {/* Color Palette */}
                      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {detailPipeline.brandingJson.colors.map(c => (
                          <div key={c.hex} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                            <div style={{ width: 40, height: 40, borderRadius: 8, background: c.hex, border: '1px solid #333' }} />
                            <span style={{ fontSize: '0.6rem', color: '#737373', fontWeight: 600 }}>{c.role}</span>
                            <span style={{ fontSize: '0.58rem', color: '#525252', fontFamily: 'monospace' }}>{c.hex}</span>
                          </div>
                        ))}
                      </div>

                      {/* Typography */}
                      <div style={{ background: '#141414', padding: '0.85rem', borderRadius: 8, border: '1px solid #1a1a1a' }}>
                        <div style={{ fontSize: '0.65rem', color: '#525252', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Typografie</div>
                        <div style={{ fontSize: '0.82rem', color: '#e5e5e5' }}>
                          <strong>Heading:</strong> {detailPipeline.brandingJson.typography.primary}<br />
                          <strong>Body:</strong> {detailPipeline.brandingJson.typography.secondary}
                        </div>
                      </div>

                      {/* Brand Voice */}
                      {detailPipeline.brandingJson.brandVoice.adjectives.length > 0 && (
                        <div style={{ background: '#141414', padding: '0.85rem', borderRadius: 8, border: '1px solid #1a1a1a' }}>
                          <div style={{ fontSize: '0.65rem', color: '#525252', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Brand Voice</div>
                          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                            {detailPipeline.brandingJson.brandVoice.adjectives.map(a => (
                              <span key={a} style={{ padding: '2px 8px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 4, fontSize: '0.7rem', color: '#F59E0B' }}>{a}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Taglines */}
                      {detailPipeline.brandingJson.taglines.length > 0 && (
                        <div style={{ background: '#141414', padding: '0.85rem', borderRadius: 8, border: '1px solid #1a1a1a' }}>
                          <div style={{ fontSize: '0.65rem', color: '#525252', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Taglines</div>
                          {detailPipeline.brandingJson.taglines.map((t, i) => (
                            <div key={i} style={{ fontSize: '0.8rem', color: '#e5e5e5', padding: '0.3rem 0', borderBottom: i < detailPipeline.brandingJson!.taglines.length - 1 ? '1px solid #1a1a1a' : 'none' }}>„{t}"</div>
                          ))}
                        </div>
                      )}

                      <button onClick={() => { if (onNavigate) { setDetailPipeline(null); onNavigate('branding-engine'); }}}
                        className="btn-secondary" style={{ fontSize: '0.75rem', alignSelf: 'flex-start' }}>
                        <Palette size={13} /> In Branding Engine bearbeiten
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p style={{ fontSize: '0.78rem', color: '#737373', marginBottom: '0.75rem' }}>Branding aus einem bestehenden Projekt verknüpfen:</p>
                      {clients.length > 0 ? (
                        <select className="form-select" onChange={e => handleAttachBranding(detailPipeline.id, e.target.value)} defaultValue=""
                          style={{ background: '#141414', borderColor: '#262626', color: '#e5e5e5', maxWidth: 300 }}>
                          <option value="" disabled>-- Branding auswählen --</option>
                          {clients.map(c => <option key={c.id} value={c.id}>{c.clientInfo.name}</option>)}
                        </select>
                      ) : (
                        <div style={{ padding: '1.5rem', textAlign: 'center', color: '#525252', fontSize: '0.8rem' }}>
                          <Palette size={28} style={{ opacity: 0.2, marginBottom: 8 }} />
                          <p>Noch keine Brandings. Erstelle eines im Branding Wizard oder der Branding Engine.</p>
                          {onNavigate && (
                            <button onClick={() => { setDetailPipeline(null); onNavigate('branding-engine'); }}
                              className="btn-primary" style={{ marginTop: '0.75rem', fontSize: '0.78rem' }}>
                              <Palette size={14} /> Branding Engine öffnen
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ════ Website Tab ════ */}
              {detailTab === 'website' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', color: '#525252', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>🏗️ Website Builder</div>

                  {detailPipeline.websitePages.length > 0 ? (
                    <div>
                      <p style={{ fontSize: '0.78rem', color: '#a3a3a3', marginBottom: '0.5rem' }}>{detailPipeline.websitePages.length} Seite(n) angelegt</p>
                      {detailPipeline.websitePages.map(page => (
                        <div key={page.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#141414', borderRadius: 6, border: '1px solid #1a1a1a', marginBottom: '0.3rem' }}>
                          <FileText size={13} color="#525252" />
                          <span style={{ fontSize: '0.8rem', color: '#e5e5e5', flex: 1 }}>{page.name}</span>
                          <span style={{ fontSize: '0.65rem', color: '#525252' }}>/{page.slug}</span>
                          <span style={{ fontSize: '0.6rem', color: '#333' }}>{page.sections.length} Sektionen</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '1.5rem', color: '#525252' }}>
                      <LayoutTemplate size={32} style={{ opacity: 0.2, marginBottom: 8 }} />
                      <p style={{ fontSize: '0.8rem' }}>Noch keine Website-Seiten angelegt.</p>
                    </div>
                  )}

                  {onNavigate && (
                    <button onClick={() => { setDetailPipeline(null); onNavigate('website-builder'); }}
                      className="btn-primary" style={{ fontSize: '0.78rem', alignSelf: 'flex-start' }}>
                      <LayoutTemplate size={14} /> Im Website Builder öffnen
                    </button>
                  )}
                </div>
              )}

              {/* ════ Launch Tab ════ */}
              {detailTab === 'launch' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ fontSize: '0.7rem', color: '#525252', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>🚀 Launch & Automations</div>

                  <button onClick={() => manualSendEmail(detailPipeline)}
                    style={{ background: '#fff', color: '#000', border: 'none', padding: '8px 16px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', alignSelf: 'flex-start' }}>
                    <Mail size={14} /> Check-In Email senden
                  </button>

                  {detailPipeline.automations.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <div style={{ fontSize: '0.65rem', color: '#525252', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Ausgeführte Automations</div>
                      {detailPipeline.automations.map(a => (
                        <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.45rem 0', borderBottom: '1px solid #1a1a1a', fontSize: '0.75rem', color: '#a3a3a3' }}>
                          <CheckCircle size={12} color="#4ADE80" />
                          <span style={{ flex: 1 }}>{a.type}: {a.subject || a.trigger}</span>
                          <span style={{ fontSize: '0.65rem', color: '#525252' }}>{new Date(a.executedAt || a.scheduledAt).toLocaleDateString('de-DE')}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {detailPipeline.automations.length === 0 && (
                    <div style={{ fontSize: '0.78rem', color: '#525252', padding: '1rem 0' }}>
                      Noch keine Automations ausgeführt. Verschiebe den Deal durch die Stages um E-Mail-Sequenzen und Tasks auszulösen.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Delete Button */}
            <button onClick={() => { deletePipeline(detailPipeline.id); setDetailPipeline(null); setActivePipeline(null); }}
              className="btn-ghost" style={{ color: '#ef4444', width: 'fit-content', fontSize: '0.75rem', alignSelf: 'flex-end' }}>
              <Trash2 size={13} /> Deal löschen
            </button>
          </div>
        </Modal>
      )}

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
};
