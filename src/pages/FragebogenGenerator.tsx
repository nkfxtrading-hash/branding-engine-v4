import React, { useState, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Copy, Check, Download, Shuffle, X, FileText, Sparkles, Palette, Megaphone, Smartphone, ShoppingCart, Globe, Cpu, Brain, Bot, Target, Camera } from 'lucide-react';
import { QUESTION_DATABASE, QuestionCategory } from '../data/questionDatabase';
import { jsPDF } from 'jspdf';

// Category → distinct icon mapping
const CATEGORY_ICONS: Record<string, React.ElementType> = {
  webdesign: Palette,
  branding: Sparkles,
  marketing: Megaphone,
  socialmedia: Smartphone,
  ecommerce: ShoppingCart,
  seo: Globe,
  technologie: Cpu,
  ux: Brain,
  automation: Bot,
  strategie: Target,
  fotovideo: Camera,
};

const CATEGORY_COLORS: Record<string, string> = {
  webdesign: '#8A4FFF',
  branding: '#E879F9',
  marketing: '#38BDF8',
  socialmedia: '#4ADE80',
  ecommerce: '#F59E0B',
  seo: '#F43F5E',
  technologie: '#06B6D4',
  ux: '#A78BFA',
  automation: '#FB923C',
  strategie: '#34D399',
  fotovideo: '#FACC15',
};

export const FragebogenGenerator: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const totalQuestions = QUESTION_DATABASE.reduce((s, c) => s + c.questions.length, 0);

  const filteredCategories = useMemo(() => {
    return QUESTION_DATABASE
      .filter(cat => selectedCategories.length === 0 || selectedCategories.includes(cat.slug))
      .map(cat => ({
        ...cat,
        questions: cat.questions.filter(q =>
          !searchQuery || q.toLowerCase().includes(searchQuery.toLowerCase())
        ),
      }))
      .filter(cat => cat.questions.length > 0);
  }, [searchQuery, selectedCategories]);

  const filteredCount = filteredCategories.reduce((s, c) => s + c.questions.length, 0);

  const toggleCategory = (slug: string) => {
    setSelectedCategories(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
  };

  const toggleExpand = (slug: string) => {
    setExpandedCategories(prev =>
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
  };

  const toggleQuestion = (q: string) => {
    setSelectedQuestions(prev =>
      prev.includes(q) ? prev.filter(x => x !== q) : [...prev, q]
    );
  };

  const selectCategoryAll = (slug: string) => {
    const cat = filteredCategories.find(c => c.slug === slug);
    if (!cat) return;
    setSelectedQuestions(prev => {
      const newSet = new Set(prev);
      cat.questions.forEach(q => newSet.add(q));
      return Array.from(newSet);
    });
  };

  const clearSelection = () => setSelectedQuestions([]);

  const randomize = (count: number) => {
    const pool = filteredCategories.flatMap(c => c.questions);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setSelectedQuestions(shuffled.slice(0, Math.min(count, shuffled.length)));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const copyAllSelected = () => {
    const text = selectedQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedId('all');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Pure jsPDF text-based PDF generation — no html2canvas needed.
  const handleExportPDF = useCallback(async () => {
    if (selectedQuestions.length === 0) return;
    setIsDownloading(true);

    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const W = 210;
      const H = 297;
      const marginL = 25;
      const marginR = 25;
      const contentW = W - marginL - marginR;
      let y = 0;

      // ─── PAGE 1: Cover ───
      pdf.setFillColor(10, 11, 13);
      pdf.rect(0, 0, W, H, 'F');

      // Branding
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      pdf.text('MEDIENTRUPP', marginL, 30);
      pdf.setTextColor(138, 79, 255);
      pdf.text('.OS', marginL + pdf.getTextWidth('MEDIENTRUPP'), 30);

      // Label
      pdf.setFontSize(11);
      pdf.setTextColor(138, 79, 255);
      pdf.text('FRAGEBOGEN', marginL, 100);

      // Title
      pdf.setFontSize(36);
      pdf.setTextColor(255, 255, 255);
      const title = projectName || 'Projekt-Analyse';
      const titleLines = pdf.splitTextToSize(title, contentW);
      pdf.text(titleLines, marginL, 120);

      // Accent line
      pdf.setFillColor(138, 79, 255);
      pdf.rect(marginL, 120 + titleLines.length * 14 + 5, 30, 2, 'F');

      // Sub text
      pdf.setFontSize(13);
      pdf.setTextColor(148, 163, 184);
      pdf.text(`${selectedQuestions.length} Fragen für eine fundierte Projektanalyse.`, marginL, 120 + titleLines.length * 14 + 20);

      // Date
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Datum: ${new Date().toLocaleDateString('de-DE')}`, marginL, H - 20);

      // ─── PAGE 2+: Questions ───
      pdf.addPage();
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, W, H, 'F');

      // Header
      pdf.setTextColor(15, 17, 21);
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Fragenkatalog', marginL, 25);

      pdf.setFontSize(10);
      pdf.setTextColor(148, 163, 184);
      pdf.text(`${selectedQuestions.length} Fragen · Generiert am ${new Date().toLocaleDateString('de-DE')}`, marginL, 33);

      // Separator
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.5);
      pdf.line(marginL, 38, W - marginR, 38);

      y = 48;

      selectedQuestions.forEach((q, i) => {
        // Check if we need a new page
        if (y > H - 30) {
          // Footer on current page
          pdf.setFontSize(8);
          pdf.setTextColor(148, 163, 184);
          pdf.text('Medientrupp Agency OS', marginL, H - 10);
          pdf.text(`Seite ${pdf.getNumberOfPages() - 1}`, W - marginR, H - 10, { align: 'right' });

          pdf.addPage();
          pdf.setFillColor(255, 255, 255);
          pdf.rect(0, 0, W, H, 'F');
          y = 20;
        }

        // Number
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.setTextColor(138, 79, 255);
        pdf.text(String(i + 1).padStart(2, '0'), marginL, y);

        // Question text
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(11);
        pdf.setTextColor(15, 17, 21);
        const qLines = pdf.splitTextToSize(q, contentW - 15);
        pdf.text(qLines, marginL + 12, y);

        y += qLines.length * 5.5 + 3;

        // Answer line
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.3);
        pdf.line(marginL + 12, y, W - marginR, y);

        y += 10;
      });

      // Final footer
      pdf.setFontSize(8);
      pdf.setTextColor(148, 163, 184);
      pdf.text('Medientrupp Agency OS · Digital Excellence', marginL, H - 10);
      pdf.text(`Seite ${pdf.getNumberOfPages() - 1}`, W - marginR, H - 10, { align: 'right' });

      pdf.save(`Fragebogen_${projectName.replace(/\s+/g, '_') || 'Export'}_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      alert('PDF konnte nicht erstellt werden.');
    } finally {
      setIsDownloading(false);
    }
  }, [selectedQuestions, projectName]);

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Vertrieb / Consulting</p>
          <h1 className="heading-lg">Fragebogen <span className="text-gradient">Generator</span></h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{totalQuestions} Fragen · {QUESTION_DATABASE.length} Kategorien</span>
          {selectedQuestions.length > 0 && (
            <button className="btn-primary" onClick={() => setShowExport(true)} style={{ fontSize: '0.82rem' }}>
              <FileText size={14} /> {selectedQuestions.length} exportieren
            </button>
          )}
        </div>
      </div>

      <div className="page-content">
        {/* Search + Actions */}
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: 'var(--gap-md)', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <div style={{ flex: '1 1 220px', position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
            <input
              className="form-input"
              placeholder="Fragen durchsuchen..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ paddingLeft: 34, height: 40, fontSize: '0.85rem' }}
            />
          </div>
          <button className="btn-secondary" style={{ fontSize: '0.78rem', padding: '0.4rem 0.9rem' }} onClick={() => randomize(15)}>
            <Shuffle size={13} /> 15 Zufällige
          </button>
          {selectedQuestions.length > 0 && (
            <>
              <button className="btn-secondary" style={{ fontSize: '0.78rem', padding: '0.4rem 0.9rem' }} onClick={copyAllSelected}>
                {copiedId === 'all' ? <Check size={13} /> : <Copy size={13} />} {copiedId === 'all' ? 'Kopiert!' : 'Kopieren'}
              </button>
              <button className="btn-ghost" style={{ fontSize: '0.78rem', padding: '0.4rem 0.9rem', color: '#ff6b6b' }} onClick={clearSelection}>
                <X size={13} /> Löschen ({selectedQuestions.length})
              </button>
            </>
          )}
        </div>

        {/* Category Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.6rem', marginBottom: 'var(--gap-md)' }}>
          {QUESTION_DATABASE.map(cat => {
            const isActive = selectedCategories.includes(cat.slug);
            const CatIcon = CATEGORY_ICONS[cat.slug] || FileText;
            const color = CATEGORY_COLORS[cat.slug] || '#8A4FFF';
            const selectedInCat = cat.questions.filter(q => selectedQuestions.includes(q)).length;
            return (
              <button
                key={cat.slug}
                onClick={() => toggleCategory(cat.slug)}
                style={{
                  padding: '0.8rem 0.75rem',
                  borderRadius: 14,
                  border: `1px solid ${isActive ? color + '50' : 'rgba(255,255,255,0.06)'}`,
                  background: isActive ? color + '12' : 'rgba(255,255,255,0.02)',
                  color: isActive ? color : 'rgba(255,255,255,0.7)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem',
                  textAlign: 'center', position: 'relative',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: isActive ? color + '25' : 'rgba(255,255,255,0.04)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                }}>
                  <CatIcon size={18} color={isActive ? color : 'rgba(255,255,255,0.4)'} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: isActive ? 700 : 500, lineHeight: 1.2 }}>
                  {cat.label}
                </span>
                <span style={{ fontSize: '0.62rem', opacity: 0.5 }}>{cat.questions.length}</span>
                {selectedInCat > 0 && (
                  <div style={{
                    position: 'absolute', top: 6, right: 6,
                    width: 18, height: 18, borderRadius: '50%',
                    background: color, color: '#fff',
                    fontSize: '0.6rem', fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{selectedInCat}</div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Banner */}
        {selectedQuestions.length > 0 && (
          <div style={{
            padding: '0.65rem 1.1rem', marginBottom: 'var(--gap-md)',
            background: 'rgba(138,79,255,0.06)', borderRadius: 10, border: '1px solid rgba(138,79,255,0.15)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem',
          }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 700 }}>
              <Sparkles size={13} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />
              {selectedQuestions.length} Fragen ausgewählt
            </span>
            <button className="btn-primary" style={{ padding: '0.35rem 0.9rem', fontSize: '0.78rem' }} onClick={() => setShowExport(true)}>
              <Download size={13} /> PDF exportieren
            </button>
          </div>
        )}

        {/* Question Categories */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filteredCategories.map(cat => {
            const CatIcon = CATEGORY_ICONS[cat.slug] || FileText;
            const color = CATEGORY_COLORS[cat.slug] || '#8A4FFF';
            const isExpanded = expandedCategories.includes(cat.slug) || searchQuery.length > 0;
            const selectedInCat = cat.questions.filter(q => selectedQuestions.includes(q)).length;

            return (
              <div key={cat.slug} className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Category Header — always visible */}
                <div
                  onClick={() => toggleExpand(cat.slug)}
                  style={{
                    padding: '1rem 1.25rem',
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    cursor: 'pointer', userSelect: 'none',
                    borderBottom: isExpanded ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: color + '15', border: `1px solid ${color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <CatIcon size={20} color={color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{cat.emoji} {cat.label}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>
                      {cat.questions.length} Fragen{selectedInCat > 0 && <span style={{ color, fontWeight: 700 }}> · {selectedInCat} ausgewählt</span>}
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); selectCategoryAll(cat.slug); }}
                    style={{
                      background: color + '10', border: `1px solid ${color}30`,
                      color, cursor: 'pointer', fontSize: '0.7rem', fontWeight: 700,
                      padding: '0.3rem 0.7rem', borderRadius: 8,
                    }}
                  >
                    Alle
                  </button>
                  <div style={{
                    transform: `rotate(${isExpanded ? '180deg' : '0deg'})`,
                    transition: 'transform 0.2s', color: 'var(--text-3)',
                  }}>▾</div>
                </div>

                {/* Questions — collapsible */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ padding: '0.5rem 0.75rem 0.75rem' }}>
                        {cat.questions.map((q, idx) => {
                          const isSelected = selectedQuestions.includes(q);
                          const qId = `${cat.slug}-${idx}`;
                          return (
                            <div
                              key={qId}
                              onClick={() => toggleQuestion(q)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: '0.6rem',
                                padding: '0.5rem 0.6rem', borderRadius: 8, cursor: 'pointer',
                                background: isSelected ? color + '0D' : 'transparent',
                                transition: 'all 0.12s',
                              }}
                              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                            >
                              <div style={{
                                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                                border: `2px solid ${isSelected ? color : 'rgba(255,255,255,0.12)'}`,
                                background: isSelected ? color : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.15s',
                              }}>
                                {isSelected && <Check size={11} color="#fff" strokeWidth={3} />}
                              </div>
                              <span style={{ flex: 1, fontSize: '0.83rem', color: isSelected ? '#fff' : 'rgba(255,255,255,0.65)' }}>{q}</span>
                              <button
                                onClick={(e) => { e.stopPropagation(); copyToClipboard(q, qId); }}
                                style={{
                                  background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer',
                                  padding: '0.2rem', borderRadius: 4, opacity: 0.3, transition: 'opacity 0.2s', flexShrink: 0,
                                }}
                                onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                                onMouseLeave={e => e.currentTarget.style.opacity = '0.3'}
                              >
                                {copiedId === qId ? <Check size={13} color="#7BCB8B" /> : <Copy size={13} />}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <div className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <Search size={40} color="var(--text-3)" style={{ marginBottom: '1rem', opacity: 0.3 }} />
            <p style={{ color: 'var(--text-3)', fontSize: '0.95rem' }}>Keine Fragen gefunden für "{searchQuery}"</p>
          </div>
        )}
      </div>

      {/* Export Modal */}
      <AnimatePresence>
        {showExport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem',
            }}
            onClick={() => setShowExport(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#13131a', borderRadius: 18, padding: '2rem',
                maxWidth: 500, width: '100%', border: '1px solid rgba(255,255,255,0.06)',
                maxHeight: '90vh', display: 'flex', flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>📄 Fragebogen exportieren</h2>
                <button onClick={() => setShowExport(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={14} />
                </button>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem', color: 'rgba(255,255,255,0.4)' }}>Projektname</label>
                <input className="form-input" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="z.B. Kunde XY — Webdesign Audit" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', height: 44, borderRadius: 10, fontSize: '0.9rem' }} autoFocus />
              </div>

              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 12, marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.04)' }}>
                {selectedQuestions.map((q, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.6rem', padding: '0.35rem 0', borderBottom: i < selectedQuestions.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', minWidth: 22 }}>{i + 1}.</span>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{q}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button onClick={copyAllSelected} className="btn-secondary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.82rem' }}>
                  {copiedId === 'all' ? <Check size={14} /> : <Copy size={14} />} {copiedId === 'all' ? 'Kopiert!' : 'Text kopieren'}
                </button>
                <button onClick={handleExportPDF} disabled={isDownloading} className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontSize: '0.82rem' }}>
                  <Download size={14} /> {isDownloading ? 'Erstellt...' : 'PDF laden'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
