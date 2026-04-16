import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, FileText, Send, Check, X, ChevronRight, ChevronLeft, Building2, ShoppingBag, Euro, Download } from 'lucide-react';
import { getQuotes, getQuotesAsync, createQuote, updateQuote, deleteQuote, createTask, logActivity, uid } from '../services/storage';
import { useAuthStore } from '../store/useAuthStore';
import { Quote, QuoteItem } from '../types/branding';
import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

const SERVICES = [
  { label: 'KI Website Starter', price: 1990 },
  { label: 'KI Enterprise Web-OS', price: 4990 },
  { label: 'Automated AI Copywriting', price: 890 },
  { label: 'Framer Motion UI Animations', price: 1200 },
  { label: 'KI Branding Blueprint', price: 990 },
  { label: 'Make.com Automation Setup', price: 1500 },
  { label: 'Headless CMS Integration', price: 900 },
  { label: 'KI Chatbot Integration', price: 790 },
];

const statusColors: Record<string, string> = { draft: '#5A5270', sent: '#7EC8E3', accepted: '#7BCB8B', rejected: '#FF9B8A' };
const statusLabels: Record<string, string> = { draft: 'Entwurf', sent: 'Gesendet', accepted: 'Akzeptiert', rejected: 'Abgelehnt' };

function calcTotal(items: QuoteItem[], discount = 0) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  return subtotal * (1 - discount / 100);
}

export const QuoteGenerator: React.FC = () => {
  const { user } = useAuthStore();
  const [quotes, setQuotes] = useState<Quote[]>(getQuotes());
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  // WIZARD STATE
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0); // 0=Client, 1=Items, 2=Config, 3=Preview
  
  // Edit Quote ID (if editing existing)
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [discount, setDiscount] = useState('0');
  const [validUntil, setValidUntil] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    getQuotesAsync().then(d => { if (d.length) setQuotes(d); });
  }, []);

  const refresh = () => setQuotes(getQuotes());

  const openWizard = (q?: Quote) => {
    if (q) {
      setEditingId(q.id);
      setClientName(q.clientName);
      setClientEmail(q.clientEmail || '');
      setItems(q.items);
      setDiscount(q.discount?.toString() || '0');
      setValidUntil(q.validUntil || '');
      setNotes(q.notes || '');
    } else {
      setEditingId(null);
      setClientName('');
      setClientEmail('');
      setItems([]);
      setDiscount('0');
      setValidUntil('');
      setNotes('');
    }
    setWizardStep(0);
    setIsWizardOpen(true);
  };

  const closeWizard = () => {
    setIsWizardOpen(false);
  };

  const saveQuoteToDb = () => {
    if (!clientName.trim() || items.length === 0) return;
    const data = {
      clientName, clientEmail, items, 
      discount: parseFloat(discount) || 0, 
      validUntil, notes, 
      status: 'draft' as const 
    };

    if (editingId) {
      const existing = quotes.find(q => q.id === editingId);
      if (existing) updateQuote({ ...existing, ...data });
    } else {
      createQuote(data);
    }
    refresh();
  };

  // Real PDF download using html2canvas + jsPDF
  const handleDownloadPDF = async () => {
    if (!canvasRef.current) return;
    setIsDownloading(true);

    try {
      const el = canvasRef.current;
      
      // Save originals
      const origTransform = el.style.transform;
      const origDisplay = el.parentElement?.style.display;
      const previewPanel = el.closest('.qg-preview') as HTMLElement | null;
      const origPanelDisplay = previewPanel?.style.display;

      // Force-show and un-scale for clean capture
      if (previewPanel) previewPanel.style.display = 'flex';
      el.style.transform = 'none';
      // Also ensure wrapper doesn't clip
      if (el.parentElement) {
        el.parentElement.style.width = 'auto';
        el.parentElement.style.height = 'auto';
      }

      // Small delay for layout recalc
      await new Promise(r => setTimeout(r, 100));

      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        width: el.scrollWidth,
        height: el.scrollHeight,
      });

      // Restore originals
      el.style.transform = origTransform;
      if (previewPanel && origPanelDisplay !== undefined) previewPanel.style.display = origPanelDisplay;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      
      const pdfW = 210;
      const pdfH = 297;
      const canvasW = canvas.width;
      const canvasH = canvas.height;
      
      // Calculate how many A4 pages worth of content we have
      const pageHeightInCanvas = (pdfH / pdfW) * canvasW;
      const totalPages = Math.ceil(canvasH / pageHeightInCanvas);

      for (let page = 0; page < totalPages; page++) {
        if (page > 0) pdf.addPage();
        
        const pageCanvas = document.createElement('canvas');
        pageCanvas.width = canvasW;
        pageCanvas.height = pageHeightInCanvas;
        const ctx = pageCanvas.getContext('2d')!;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(canvas, 0, page * pageHeightInCanvas, canvasW, pageHeightInCanvas, 0, 0, canvasW, pageHeightInCanvas);
        
        const pageImgData = pageCanvas.toDataURL('image/png');
        pdf.addImage(pageImgData, 'PNG', 0, 0, pdfW, pdfH);
      }

      pdf.save(`Angebot_${clientName.replace(/\s+/g, '_') || 'Entwurf'}_${new Date().toISOString().slice(0,10)}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      // Last-resort fallback
      alert('PDF konnte nicht erstellt werden. Bitte versuche es erneut.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFinish = () => {
    saveQuoteToDb();
    handleDownloadPDF();
  };

  const addItem = (label: string, price: number) => {
    setItems(prev => [...prev, { id: uid(), description: label, quantity: 1, unitPrice: price }]);
  };

  const updateItem = (id: string, field: keyof QuoteItem, value: string | number) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const total = calcTotal(items, parseFloat(discount) || 0);
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  const stepLabels = ['Kunden-Daten', 'Leistungen', 'Konditionen', 'Vorschau & Export'];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Finanzen</p>
          <h1 className="heading-lg">Angebote <span className="text-gradient">Manager</span></h1>
        </div>
        <button className="btn-primary" onClick={() => openWizard()}><Plus size={16} /> Neues Angebot</button>
      </div>

      <div className="page-content">
        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--gap-md)', marginBottom: 'var(--gap-md)' }}>
          {(['draft', 'sent', 'accepted', 'rejected'] as const).map((s) => {
            const filtered = quotes.filter(q => q.status === s);
            const val = filtered.reduce((sum, q) => sum + calcTotal(q.items, q.discount), 0);
            return (
              <div key={s} className="glass-panel stat-card" style={{ padding: 'var(--p-panel)' }}>
                <div className="stat-value" style={{ color: statusColors[s], fontSize: '1.5rem' }}>{filtered.length}</div>
                <div className="stat-label">{statusLabels[s]}</div>
                {val > 0 && <div style={{ fontSize: '0.75rem', color: statusColors[s], fontWeight: 700 }}>€{val.toLocaleString('de-DE', { maximumFractionDigits: 0 })}</div>}
              </div>
            );
          })}
        </div>

        {/* LIST */}
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <table className="clients-table">
            <thead>
              <tr>
                <th>Kunde</th>
                <th>Leistungen</th>
                <th>Gesamt</th>
                <th>Status</th>
                <th>Erstellt</th>
                <th style={{ width: 120 }}></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {quotes.map(q => (
                  <motion.tr key={q.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{q.clientName}</div>
                      {q.clientEmail && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{q.clientEmail}</div>}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{q.items.length} Positionen</td>
                    <td style={{ fontWeight: 700, color: '#7BCB8B', fontSize: '1rem' }}>
                      €{calcTotal(q.items, q.discount).toLocaleString('de-DE', { maximumFractionDigits: 0 })}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ width: 'auto', padding: '0.25rem 1.75rem 0.25rem 0.6rem', fontSize: '0.75rem', height: 'auto', color: statusColors[q.status] }}
                        value={q.status}
                        onChange={e => {
                          const newStatus = e.target.value as any;
                          updateQuote({ ...q, status: newStatus });
                          if (newStatus === 'accepted') {
                            createTask({
                              title: `🚀 Projekt: ${q.clientName}`,
                              description: `Angebot akzeptiert (€${calcTotal(q.items, q.discount).toFixed(0)}). Projekt starten.`,
                              assignee: user?.name || 'Manager',
                              priority: 'high', status: 'backlog', tags: ['projekt', 'accepted'], linkedQuoteId: q.id,
                            });
                          }
                          refresh();
                        }}
                      >
                        {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(q.createdAt).toLocaleDateString('de-DE')}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button className="btn-ghost" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => openWizard(q)}>✏️</button>
                        <button className="btn-ghost" style={{ padding: '0.25rem', color: '#ff4d4d' }} onClick={() => { deleteQuote(q.id); refresh(); }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {quotes.length === 0 && (
                   <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-3)' }}>Keine Angebote vorhanden.</td></tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* ========== WIZARD OVERLAY ========== */}
      <AnimatePresence>
        {isWizardOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: '#0b0b10',
              display: 'flex', flexDirection: 'column',
              color: '#fff',
            }}
          >
            {/* ── HEADER ── */}
            <div style={{
              height: 64, flexShrink: 0,
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0 1.5rem', background: '#08080d',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, var(--accent), #6366f1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={18} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.2 }}>Angebot Creator</div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{stepLabels[wizardStep]}</div>
                </div>
              </div>
              <button
                onClick={closeWizard}
                style={{ background: 'rgba(255,255,255,0.06)', border: 'none', color: '#fff', width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* ── PROGRESS BAR ── */}
            <div style={{ height: 3, flexShrink: 0, background: 'rgba(255,255,255,0.04)' }}>
              <div style={{ height: '100%', width: `${(wizardStep + 1) * 25}%`, background: 'var(--accent)', transition: 'width 0.4s ease' }} />
            </div>

            {/* ── BODY ── */}
            <div className="qg-body" style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>

              {/* LEFT: Form */}
              <div className="qg-form" style={{ flex: 1, overflowY: 'auto', padding: '2rem 2.5rem' }}>

                {/* Step 0 */}
                {wizardStep === 0 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key="s0">
                    <div style={{ display: 'inline-flex', padding: '0.6rem', background: 'rgba(138,79,255,0.1)', borderRadius: 10, marginBottom: '1.25rem' }}>
                      <Building2 size={24} color="var(--accent)" />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Kunden-Daten</h2>
                    <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '2rem', fontSize: '0.95rem' }}>Für wen ist das Angebot? Diese Daten erscheinen auf der Titelseite.</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 420 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', color: 'var(--accent)' }}>Firmenname *</label>
                        <input className="form-input" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', height: 48, fontSize: '1rem', padding: '0 1.25rem', borderRadius: 10 }} value={clientName} onChange={e => setClientName(e.target.value)} placeholder="z.B. Tesla Inc." autoFocus />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.4)' }}>E-Mail</label>
                        <input className="form-input" type="email" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', height: 48, fontSize: '1rem', padding: '0 1.25rem', borderRadius: 10 }} value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="email@beispiel.de" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 1 */}
                {wizardStep === 1 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key="s1">
                    <div style={{ display: 'inline-flex', padding: '0.6rem', background: 'rgba(138,79,255,0.1)', borderRadius: 10, marginBottom: '1.25rem' }}>
                      <ShoppingBag size={24} color="var(--accent)" />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Leistungsumfang</h2>
                    <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>Wähle Bausteine oder erstelle eigene Positionen.</p>

                    {/* Presets */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
                      {SERVICES.map(s => (
                        <button key={s.label} style={{ fontSize: '0.78rem', padding: '0.5rem 0.9rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#fff', cursor: 'pointer', transition: 'all 0.2s' }} onClick={() => addItem(s.label, s.price)}
                          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(138,79,255,0.15)'; e.currentTarget.style.borderColor = 'rgba(138,79,255,0.4)'; }}
                          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                        >+ {s.label}</button>
                      ))}
                      <button style={{ fontSize: '0.78rem', padding: '0.5rem 0.9rem', background: 'var(--accent)', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }} onClick={() => addItem('Individuelle Leistung', 0)}><Plus size={14} /> Eigene</button>
                    </div>

                    {/* Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <AnimatePresence>
                        {items.map((item) => (
                          <motion.div key={item.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            style={{ display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)', alignItems: 'center' }}
                          >
                            <input className="form-input" style={{ flex: 1, background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', borderRadius: 0, padding: '0.2rem 0', fontSize: '0.9rem', height: 'auto', color: '#fff' }} value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)} />
                            <input className="form-input" type="number" min="1" style={{ width: 55, background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', borderRadius: 0, padding: '0.2rem 0', fontSize: '0.9rem', textAlign: 'center', height: 'auto', color: '#fff' }} value={item.quantity} onChange={e => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)} />
                            <input className="form-input" type="number" style={{ width: 90, background: 'transparent', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)', borderRadius: 0, padding: '0.2rem 0', fontSize: '0.9rem', textAlign: 'right', height: 'auto', color: '#fff' }} value={item.unitPrice} onChange={e => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)} placeholder="€" />
                            <button style={{ background: 'none', border: 'none', color: '#ff6b6b', cursor: 'pointer', padding: '0.3rem' }} onClick={() => removeItem(item.id)}><Trash2 size={14} /></button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {items.length === 0 && (
                        <div style={{ padding: '2.5rem 1.5rem', border: '2px dashed rgba(255,255,255,0.06)', borderRadius: 14, textAlign: 'center', color: 'rgba(255,255,255,0.25)', fontSize: '0.9rem' }}>
                          Klicke oben auf eine Leistung, um zu starten.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Step 2 */}
                {wizardStep === 2 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key="s2">
                    <div style={{ display: 'inline-flex', padding: '0.6rem', background: 'rgba(138,79,255,0.1)', borderRadius: 10, marginBottom: '1.25rem' }}>
                      <Euro size={24} color="var(--accent)" />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Konditionen</h2>
                    <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '2rem', fontSize: '0.95rem' }}>Rabatte & persönliche Nachricht.</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 420 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.4)' }}>Rabatt (%)</label>
                        <input className="form-input" type="number" min="0" max="100" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', height: 48, fontSize: '1rem', padding: '0 1.25rem', borderRadius: 10 }} value={discount} onChange={e => setDiscount(e.target.value)} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.4)' }}>Gültig bis</label>
                        <input className="form-input" type="date" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', height: 48, fontSize: '1rem', padding: '0 1.25rem', borderRadius: 10, colorScheme: 'dark' }} value={validUntil} onChange={e => setValidUntil(e.target.value)} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', color: 'rgba(255,255,255,0.4)' }}>Persönliche Notiz</label>
                        <textarea className="form-textarea" rows={4} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', fontSize: '1rem', padding: '1rem', borderRadius: 10 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Nachricht an den Kunden..." />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3 */}
                {wizardStep === 3 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key="s3">
                    <div style={{ display: 'inline-flex', padding: '0.6rem', background: 'rgba(123,203,139,0.1)', borderRadius: 10, marginBottom: '1.25rem' }}>
                      <Check size={24} color="#7BCB8B" />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>Vorschau & Export</h2>
                    <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '2rem', fontSize: '0.95rem' }}>Dein Angebot ist fertig. Lade es als PDF herunter.</p>

                    <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: 12, marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>Netto</span>
                        <span style={{ fontWeight: 700 }}>€{subtotal.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                      </div>
                      {parseFloat(discount) > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ color: '#EF4444', fontSize: '0.85rem' }}>Rabatt ({discount}%)</span>
                          <span style={{ color: '#EF4444', fontWeight: 600 }}>−€{(subtotal * parseFloat(discount) / 100).toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '0.5rem' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>Brutto (inkl. 19%)</span>
                        <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#7BCB8B' }}>€{(total * 1.19).toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleFinish}
                      disabled={isDownloading}
                      style={{
                        width: '100%', padding: '1rem', fontSize: '1rem', fontWeight: 700,
                        background: isDownloading ? 'rgba(123,203,139,0.3)' : '#7BCB8B',
                        color: '#000', border: 'none', borderRadius: 12, cursor: isDownloading ? 'wait' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                        transition: 'all 0.2s',
                      }}
                    >
                      {isDownloading ? 'PDF wird erstellt...' : <><Download size={18} /> PDF herunterladen</>}
                    </button>
                    <p style={{ marginTop: '0.75rem', fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>
                      Das Angebot wird als hochauflösendes A4-PDF heruntergeladen.
                    </p>
                  </motion.div>
                )}
              </div>

              {/* RIGHT: Live Preview (hidden on mobile) */}
              <div className="qg-preview" style={{ flex: 1, background: '#050508', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '1.5rem', overflowY: 'auto', borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="qg-preview-wrapper">
                  <div ref={canvasRef} className="proposal-canvas" style={{
                    width: '210mm', minHeight: '297mm', background: '#fff',
                    color: '#1a1a1a', position: 'relative', transformOrigin: 'top left',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                  }}>
                    {/* PAGE 1: Cover */}
                    <div className="proposal-hero">
                      <div style={{ position: 'absolute', top: '20mm', left: '25mm' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: 900, letterSpacing: '-0.05em' }}>MEDIENTRUPP<span style={{ color: '#8A4FFF' }}>.OS</span></div>
                      </div>
                      <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: '#8A4FFF', fontWeight: 700, marginBottom: '2rem' }}>Digitales Projekt-Angebot</div>
                        <h1 style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '2rem', letterSpacing: '-0.03em' }}>
                          {clientName || 'Kunde'}
                        </h1>
                        <div style={{ width: 80, height: 4, background: '#8A4FFF', borderRadius: 2, marginBottom: '2rem' }}></div>
                        <p style={{ fontSize: '1.2rem', color: '#94A3B8', maxWidth: 600, lineHeight: 1.6 }}>Digitale Exzellenz. Dieses Dokument skizziert unsere strategische und technische Lösung für Ihr Wachstum.</p>
                      </div>
                      <div style={{ position: 'absolute', bottom: '20mm', left: '25mm', display: 'flex', gap: '4rem', color: '#64748B', fontSize: '0.85rem' }}>
                        <div><strong style={{ color: '#fff', display: 'block', marginBottom: '0.2rem' }}>NR</strong>QT-{new Date().getFullYear()}-{(quotes.length + 1).toString().padStart(3, '0')}</div>
                        <div><strong style={{ color: '#fff', display: 'block', marginBottom: '0.2rem' }}>DATUM</strong>{new Date().toLocaleDateString('de-DE')}</div>
                        {validUntil && <div><strong style={{ color: '#fff', display: 'block', marginBottom: '0.2rem' }}>BIS</strong>{new Date(validUntil).toLocaleDateString('de-DE')}</div>}
                      </div>
                    </div>

                    <div className="page-break"></div>

                    {/* PAGE 2: Scope */}
                    <div className="proposal-content">
                      <div style={{ marginBottom: '3rem' }}>
                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#8A4FFF', fontWeight: 700, marginBottom: '0.5rem' }}>Executive Summary</div>
                        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: '#0f1115', letterSpacing: '-0.02em' }}>Projektumfang</h2>
                      </div>
                      <div style={{ fontSize: '1.1rem', color: '#475569', lineHeight: 1.8, marginBottom: '4rem' }}>
                        Gemäß unseren initialen Gesprächen haben wir ein zielgerichtetes Setup entworfen, um Ihre Online-Präsenz und betrieblichen Abläufe auf ein Enterprise-Level zu skalieren.
                        {notes && (
                          <div style={{ marginTop: '1.5rem', background: '#F8FAFC', padding: '1.5rem', borderLeft: '4px solid #8A4FFF', borderRadius: '0 8px 8px 0', fontSize: '1rem', fontStyle: 'italic' }}>
                            "{notes}"
                          </div>
                        )}
                      </div>

                      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '4rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #E2E8F0' }}>
                            <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.85rem', color: '#64748B', textTransform: 'uppercase' }}>Position</th>
                            <th style={{ textAlign: 'center', padding: '1rem', fontSize: '0.85rem', color: '#64748B', textTransform: 'uppercase' }}>Menge</th>
                            <th style={{ textAlign: 'right', padding: '1rem', fontSize: '0.85rem', color: '#64748B', textTransform: 'uppercase' }}>Einzelpreis</th>
                            <th style={{ textAlign: 'right', padding: '1rem', fontSize: '0.85rem', color: '#64748B', textTransform: 'uppercase' }}>Gesamt</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.length === 0 && <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: '#94A3B8' }}>Keine Leistungen</td></tr>}
                          {items.map((it) => (
                            <tr key={it.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                              <td style={{ padding: '1.25rem 1rem', fontSize: '1.05rem', fontWeight: 600, color: '#0f1115' }}>{it.description || 'Position'}</td>
                              <td style={{ padding: '1.25rem 1rem', textAlign: 'center', fontSize: '1rem', color: '#475569' }}>{it.quantity}</td>
                              <td style={{ padding: '1.25rem 1rem', textAlign: 'right', fontSize: '1rem', color: '#475569' }}>€{(it.unitPrice || 0).toLocaleString('de-DE')}</td>
                              <td style={{ padding: '1.25rem 1rem', textAlign: 'right', fontSize: '1.1rem', fontWeight: 700, color: '#0f1115' }}>€{(it.quantity * (it.unitPrice || 0)).toLocaleString('de-DE')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {items.length > 0 && (
                        <div style={{ width: '50%', marginLeft: 'auto', background: '#F8FAFC', borderRadius: 12, padding: '2rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1rem', color: '#64748B' }}>
                            <span>Netto</span>
                            <span>€{subtotal.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                          </div>
                          {parseFloat(discount) > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1rem', color: '#EF4444' }}>
                              <span>Rabatt ({discount}%)</span>
                              <span>−€{(subtotal * (parseFloat(discount) / 100)).toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                            </div>
                          )}
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1rem', color: '#64748B' }}>
                            <span>MwSt. (19%)</span>
                            <span>€{(total * 0.19).toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px solid #E2E8F0', fontSize: '1.5rem', fontWeight: 800, color: '#0f1115' }}>
                            <span>Brutto</span>
                            <span>€{(total * 1.19).toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                          </div>
                        </div>
                      )}

                      <div style={{ marginTop: '8rem', display: 'flex', justifyContent: 'space-between' }}>
                        <div style={{ width: '40%' }}>
                          <div style={{ borderBottom: '1px solid #CBD5E1', paddingBottom: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Auftragnehmer</div>
                          <div style={{ fontWeight: 800, color: '#0f1115' }}>Medientrupp</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748B' }}>{user?.name || 'Geschäftsleitung'}</div>
                        </div>
                        <div style={{ width: '40%' }}>
                          <div style={{ borderBottom: '1px solid #CBD5E1', paddingBottom: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>Auftraggeber</div>
                          <div style={{ fontWeight: 800, color: '#0f1115' }}>{clientName || 'Kunde'}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748B' }}>Ort / Datum / Unterschrift</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── FOOTER NAV ── */}
            <div className="qg-footer" style={{
              height: 64, flexShrink: 0,
              borderTop: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0 1.5rem', background: '#08080d',
            }}>
              <button
                onClick={() => setWizardStep(s => Math.max(0, s - 1))}
                style={{
                  background: 'rgba(255,255,255,0.06)', border: 'none', color: '#fff',
                  padding: '0.5rem 1.25rem', borderRadius: 10, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600,
                  opacity: wizardStep === 0 ? 0.3 : 1,
                  pointerEvents: wizardStep === 0 ? 'none' : 'auto',
                  transition: 'all 0.2s',
                }}
              >
                <ChevronLeft size={16} /> Zurück
              </button>

              <div style={{ display: 'flex', gap: '6px' }}>
                {[0, 1, 2, 3].map(i => (
                  <div key={i} style={{
                    width: i === wizardStep ? 20 : 8, height: 8, borderRadius: 4,
                    background: i === wizardStep ? 'var(--accent)' : i < wizardStep ? 'rgba(138,79,255,0.4)' : 'rgba(255,255,255,0.1)',
                    transition: 'all 0.3s ease',
                  }} />
                ))}
              </div>

              {wizardStep < 3 ? (
                <button
                  onClick={() => setWizardStep(s => Math.min(3, s + 1))}
                  disabled={(wizardStep === 0 && !clientName.trim()) || (wizardStep === 1 && items.length === 0)}
                  style={{
                    background: 'var(--accent)', border: 'none', color: '#fff',
                    padding: '0.5rem 1.5rem', borderRadius: 10, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700,
                    opacity: ((wizardStep === 0 && !clientName.trim()) || (wizardStep === 1 && items.length === 0)) ? 0.4 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  Weiter <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleFinish}
                  disabled={isDownloading}
                  style={{
                    background: '#7BCB8B', border: 'none', color: '#000',
                    padding: '0.5rem 1.5rem', borderRadius: 10, cursor: isDownloading ? 'wait' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 700,
                    transition: 'all 0.2s',
                  }}
                >
                  <Download size={16} /> {isDownloading ? 'Lädt...' : 'PDF laden'}
                </button>
              )}
            </div>

            {/* ── SCOPED STYLES ── */}
            <style>{`
              .proposal-content { padding: 40mm 25mm; font-family: 'Inter', sans-serif; }
              .proposal-hero { height: 297mm; display: flex; flex-direction: column; justify-content: center; padding: 0 25mm; position: relative; overflow: hidden; background: #0a0b0d; color: #fff; }
              .proposal-hero::before { content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(138,79,255,0.2) 0%, transparent 60%); pointer-events: none; }

              /* Scale the canvas to fit the preview panel */
              .proposal-canvas { transform: scale(0.48); }
              .qg-preview-wrapper { width: calc(210mm * 0.48); height: calc(297mm * 0.48); position: relative; }

              @media (min-height: 900px) {
                .proposal-canvas { transform: scale(0.55); }
                .qg-preview-wrapper { width: calc(210mm * 0.55); height: calc(297mm * 0.55); }
              }

              @media (min-height: 1000px) {
                .proposal-canvas { transform: scale(0.62); }
                .qg-preview-wrapper { width: calc(210mm * 0.62); height: calc(297mm * 0.62); }
              }

              /* Hide preview on mobile, form takes full width */
              @media (max-width: 900px) {
                .qg-preview { display: none !important; }
                .qg-form { padding: 1.5rem !important; }
              }

              @media print {
                @page { size: A4; margin: 0; }
                body * { visibility: hidden !important; }
                .proposal-canvas, .proposal-canvas * { visibility: visible !important; }
                .proposal-canvas {
                  position: absolute !important; left: 0 !important; top: 0 !important;
                  width: 210mm !important; min-height: 297mm !important;
                  transform: none !important; box-shadow: none !important;
                  margin: 0 !important; padding: 0 !important;
                }
              }
            `}</style>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
