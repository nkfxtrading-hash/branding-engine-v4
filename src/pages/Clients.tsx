import React, { useState } from 'react';
import { Client, Page } from '../types/branding';
import { getClients, deleteClient, saveClient } from '../services/storage';
import { downloadBrandGuide } from '../services/brandGuide';
import { Trash2, Download, ExternalLink, RefreshCw, GitBranch, Eye, Layers, LayoutTemplate, Palette, Copy, Check, Code2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFunnelStore } from '../store/useFunnelStore';

interface Props {
  onNavigate: (page: Page) => void;
  refreshKey: number;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  progress: { label: 'In Arbeit', color: '#FACC15' },
  done:     { label: 'Fertig',    color: '#4ADE80' },
  live:     { label: 'Live',      color: '#06B6D4' },
};

export const Clients: React.FC<Props> = ({ onNavigate, refreshKey }) => {
  const [clients, setClients] = useState<Client[]>(getClients);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    deleteClient(id);
    setClients(getClients());
    setConfirmDelete(null);
  };

  const setLive = (client: Client) => {
    saveClient({ ...client, status: 'live' });
    setClients(getClients());
  };

  const createPipeline = (client: Client) => {
    const { createPipeline, attachBranding } = useFunnelStore.getState();
    const pipeline = createPipeline(`Website: ${client.clientInfo.name}`, undefined, undefined);
    if (client.brandingData) {
      attachBranding(pipeline.id, client.id, client.brandingData);
    }
  };

  const copyBrandingJSON = (client: Client) => {
    if (!client.brandingData) return;
    navigator.clipboard.writeText(JSON.stringify(client.brandingData, null, 2));
    setCopiedId(client.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Verwaltung</p>
          <h1 className="heading-lg" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Palette size={20} color="var(--accent)" /> Branding <span className="text-gradient">& Projekte</span>
          </h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn-ghost" onClick={() => setClients(getClients())}>
            <RefreshCw size={14} />
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('component-library')}>
            <Layers size={14} /> Library
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('component-builder')}>
            <Code2 size={14} /> Dev Builder
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('website-builder')}>
            <LayoutTemplate size={14} /> Page Builder
          </button>
          <button className="btn-primary" onClick={() => onNavigate('new-project')}>
            + Neues Branding
          </button>
        </div>
      </div>

      <div className="page-content">
        {clients.length === 0 ? (
          <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📂</div>
            <h3 className="heading-md">Keine Kunden vorhanden</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: '0.5rem 0 1rem' }}>
              Erstelle dein erstes KI-Branding auf Knopfdruck.
            </p>
            <button className="btn-primary" onClick={() => onNavigate('new-project')}>
              Jetzt starten
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '0.875rem' }}>
            <AnimatePresence>
              {clients.map((client, i) => {
                const status = STATUS_LABELS[client.status] || STATUS_LABELS.progress;
                const hasBranding = !!client.brandingData;
                const isExpanded = expandedId === client.id;

                return (
                  <motion.div
                    key={client.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.04 }}
                    className="glass-panel"
                    style={{ padding: 0, overflow: 'hidden' }}
                  >
                    {/* Color bar */}
                    {hasBranding && (
                      <div style={{ height: 3, display: 'flex' }}>
                        {client.brandingData!.colors.map(c => (
                          <div key={c.hex} style={{ flex: 1, background: c.hex }} />
                        ))}
                      </div>
                    )}

                    <div style={{ padding: '1.25rem' }}>
                      {/* Header */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <div style={{ minWidth: 0 }}>
                          <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.15rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {client?.clientInfo?.name || 'Unbenannt'}
                          </h3>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
                            {client?.clientInfo?.industry || 'Branche'} · {client?.clientInfo?.audience || ''}
                          </div>
                        </div>
                        <span style={{
                          padding: '3px 10px', borderRadius: 8,
                          background: `${status.color}15`, border: `1px solid ${status.color}25`,
                          fontSize: '0.65rem', fontWeight: 700, color: status.color,
                          flexShrink: 0,
                        }}>
                          {status.label}
                        </span>
                      </div>

                      {/* Branding Preview */}
                      {hasBranding && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', gap: 3 }}>
                            {client.brandingData!.colors.map(c => (
                              <div key={c.hex} title={`${c.name} (${c.role})`} style={{
                                width: 20, height: 20, borderRadius: 6,
                                background: c.hex, border: '1px solid rgba(255,255,255,0.1)',
                              }} />
                            ))}
                          </div>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>
                            {client.brandingData!.typography.primary} / {client.brandingData!.typography.secondary}
                          </span>
                        </div>
                      )}

                      {/* Tagline */}
                      {hasBranding && client.brandingData!.taglines?.[0] && (
                        <div style={{
                          padding: '0.5rem 0.75rem', borderRadius: 8,
                          background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                          fontSize: '0.78rem', color: 'var(--text-2)',
                          fontStyle: 'italic', marginBottom: '0.75rem',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}>
                          "{client.brandingData!.taglines[0]}"
                        </div>
                      )}

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {hasBranding && (
                          <>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => createPipeline(client)} title="In Funnel Pipeline">
                              <GitBranch size={13} color="var(--accent)" /> Pipeline
                            </button>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => onNavigate('component-builder')} title="React Snippets designen">
                              <Code2 size={13} /> Snippets
                            </button>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => onNavigate('website-builder')} title="Im Page Builder öffnen">
                              <LayoutTemplate size={13} /> Website
                            </button>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => copyBrandingJSON(client)} title="JSON kopieren">
                              {copiedId === client.id ? <><Check size={13} color="#4ADE80" /> Kopiert</> : <><Copy size={13} /> JSON</>}
                            </button>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => downloadBrandGuide(client)} title="Brand Guide PDF">
                              <Download size={13} />
                            </button>
                          </>
                        )}
                        {client.status === 'done' && (
                          <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => setLive(client)} title="Live schalten">
                            <ExternalLink size={13} /> Live
                          </button>
                        )}
                        {confirmDelete === client.id ? (
                          <>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', color: '#fca5a5', fontSize: '0.72rem' }} onClick={() => handleDelete(client.id)}>✓ Ja</button>
                            <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem' }} onClick={() => setConfirmDelete(null)}>✕</button>
                          </>
                        ) : (
                          <button className="btn-ghost" style={{ padding: '0.35rem 0.6rem', fontSize: '0.72rem', marginLeft: 'auto' }} onClick={() => setConfirmDelete(client.id)} title="Löschen">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>

                      {/* Date */}
                      <div style={{ fontSize: '0.62rem', color: 'var(--text-3)', marginTop: '0.5rem' }}>
                        Erstellt: {new Date(client.createdAt).toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
