/**
 * Archetype Review Gate — Modal zur Bestätigung oder Korrektur der
 * automatischen Archetype-Klassifikation (Stage 2 Output).
 *
 * Zweck: Pipeline kann bei niedriger Confidence NICHT einfach
 * durchrauschen — das Team muss aktiv Ja sagen oder eine Alternative
 * wählen. Das ist der zentrale Qualitäts-Gate der PoC.
 */
import React, { useMemo, useState } from 'react';
import {
  Sparkles, ShieldCheck, AlertTriangle, ChevronDown, ChevronRight, CheckCircle2,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { ClassificationResult } from '../../pipeline/types';
import { listArchetypes, getArchetype } from '../../archetypes/registry';
import type { ArchetypeConfig } from '../../archetypes/types';

interface Props {
  isOpen: boolean;
  classification: ClassificationResult | null;
  onConfirm: () => void;
  onOverride: (archetypeId: string) => void;
  onClose: () => void;
}

export const ArchetypeReviewGate: React.FC<Props> = ({
  isOpen, classification, onConfirm, onOverride, onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string>('');
  const [showAllArchetypes, setShowAllArchetypes] = useState(false);

  const archetype = useMemo<ArchetypeConfig | null>(() => {
    if (!classification) return null;
    const id = selectedId || classification.archetypeId;
    try { return getArchetype(id); } catch { return null; }
  }, [classification, selectedId]);

  if (!classification || !archetype) return null;

  const isOverridden = selectedId && selectedId !== classification.archetypeId;

  const handleConfirm = () => {
    if (isOverridden) onOverride(selectedId);
    else onConfirm();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Archetype-Review (Gate 1)"
      icon={ShieldCheck}
      maxWidth={720}
    >
      {/* ── Klassifikations-Summary ──────────────────────── */}
      <ClassificationSummary classification={classification} />

      {/* ── LLM-Reasoning ────────────────────────────────── */}
      <ReasoningBox reasoning={classification.reasoning} />

      {/* ── Alternativen ─────────────────────────────────── */}
      {classification.alternatives.length > 0 && (
        <AlternativesPanel
          classification={classification}
          selectedId={selectedId || classification.archetypeId}
          onSelect={setSelectedId}
        />
      )}

      {/* ── Override-Dropdown (alle Archetypes) ─────────── */}
      <OverrideDropdown
        currentId={selectedId || classification.archetypeId}
        onChange={setSelectedId}
        open={showAllArchetypes}
        onToggle={() => setShowAllArchetypes(v => !v)}
      />

      {/* ── Constraints-Preview ──────────────────────────── */}
      <ConstraintsPreview archetype={archetype} />

      {/* ── Action-Buttons ───────────────────────────────── */}
      <div style={{
        display: 'flex', gap: '0.5rem', justifyContent: 'flex-end',
        paddingTop: '0.5rem', borderTop: '1px solid var(--border-1)',
        marginTop: '0.5rem',
      }}>
        <button className="btn-ghost" onClick={onClose}>Abbrechen</button>
        <button className="btn-primary" onClick={handleConfirm} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <CheckCircle2 size={14} />
          {isOverridden ? `"${archetype.name}" übernehmen` : 'Bestätigen und fortfahren'}
        </button>
      </div>
    </Modal>
  );
};

// ══════════════════════════════════════════════════════════════════
// Subcomponents
// ══════════════════════════════════════════════════════════════════

const ClassificationSummary: React.FC<{ classification: ClassificationResult }> = ({ classification }) => {
  const pct = Math.round(classification.confidence * 100);
  const color = classification.confidence >= 0.8
    ? '#22c55e'
    : classification.confidence >= 0.6
    ? '#f59e0b'
    : '#ef4444';
  const label = classification.confidence >= 0.8
    ? 'Hohe Konfidenz'
    : classification.confidence >= 0.6
    ? 'Mittlere Konfidenz — bitte prüfen'
    : 'Niedrige Konfidenz — manuelle Wahl empfohlen';

  return (
    <div style={{
      padding: '1rem', borderRadius: 12,
      background: 'var(--bg-raised)',
      border: `1px solid ${color}40`,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 4 }}>
            Auto-Klassifikation
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={16} color="var(--accent-text)" />
            {classification.archetypeName}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 4, fontFamily: 'monospace' }}>
            {classification.archetypeId}
          </div>
        </div>
        <div style={{ textAlign: 'right', minWidth: 120 }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color, lineHeight: 1 }}>{pct}%</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginTop: 4 }}>{label}</div>
        </div>
      </div>
      {/* Confidence-Bar */}
      <div style={{
        marginTop: '0.9rem', height: 6, borderRadius: 999,
        background: 'rgba(255,255,255,0.06)', overflow: 'hidden',
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, transition: 'width .25s' }} />
      </div>
    </div>
  );
};

const ReasoningBox: React.FC<{ reasoning: string }> = ({ reasoning }) => {
  const [open, setOpen] = useState(true);
  if (!reasoning) return null;
  return (
    <div style={{ borderRadius: 10, border: '1px solid var(--border-1)', overflow: 'hidden' }}>
      <button
        onClick={() => setOpen(v => !v)}
        className="btn-ghost"
        style={{
          width: '100%', justifyContent: 'space-between',
          padding: '0.6rem 0.9rem', fontSize: '0.8rem', fontWeight: 600,
          borderRadius: 0,
        }}
      >
        <span>Begründung des Classifiers</span>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {open && (
        <div style={{
          padding: '0.75rem 0.9rem', background: 'var(--bg-overlay)',
          fontSize: '0.82rem', color: 'var(--text-2)', lineHeight: 1.55,
          borderTop: '1px solid var(--border-1)',
        }}>
          {reasoning}
        </div>
      )}
    </div>
  );
};

const AlternativesPanel: React.FC<{
  classification: ClassificationResult;
  selectedId: string;
  onSelect: (id: string) => void;
}> = ({ classification, selectedId, onSelect }) => (
  <div>
    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
      Alternativen (bei Bedarf wechseln)
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <AlternativeRow
        id={classification.archetypeId}
        label={classification.archetypeName}
        confidence={classification.confidence}
        reasoning="(primäre Wahl des Classifiers)"
        selected={selectedId === classification.archetypeId}
        onSelect={() => onSelect(classification.archetypeId)}
      />
      {classification.alternatives.map(alt => (
        <AlternativeRow
          key={alt.archetypeId}
          id={alt.archetypeId}
          label={alt.archetypeName}
          confidence={alt.confidence}
          reasoning={alt.reasoning}
          selected={selectedId === alt.archetypeId}
          onSelect={() => onSelect(alt.archetypeId)}
        />
      ))}
    </div>
  </div>
);

const AlternativeRow: React.FC<{
  id: string;
  label: string;
  confidence: number;
  reasoning: string;
  selected: boolean;
  onSelect: () => void;
}> = ({ id, label, confidence, reasoning, selected, onSelect }) => {
  const pct = Math.round(confidence * 100);
  return (
    <button
      onClick={onSelect}
      style={{
        textAlign: 'left', cursor: 'pointer',
        padding: '0.75rem 0.9rem', borderRadius: 10,
        background: selected ? 'var(--accent-dim)' : 'var(--bg-raised)',
        border: `1px solid ${selected ? 'var(--accent)' : 'var(--border-1)'}`,
        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
        transition: 'all .12s',
        color: 'var(--text-1)',
      }}
    >
      <input
        type="radio"
        checked={selected}
        onChange={() => onSelect()}
        style={{ marginTop: 3, accentColor: 'var(--accent)' }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '1rem' }}>
          <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{label}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>{pct}%</div>
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', fontFamily: 'monospace', marginTop: 2 }}>{id}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 6, lineHeight: 1.45 }}>{reasoning}</div>
      </div>
    </button>
  );
};

const OverrideDropdown: React.FC<{
  currentId: string;
  onChange: (id: string) => void;
  open: boolean;
  onToggle: () => void;
}> = ({ currentId, onChange, open, onToggle }) => {
  const all = listArchetypes();
  return (
    <div style={{ borderRadius: 10, border: '1px dashed var(--border-2)', padding: '0.75rem 0.9rem', background: 'var(--bg-overlay)' }}>
      <button
        onClick={onToggle}
        className="btn-ghost"
        style={{ padding: 0, fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)' }}
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        Manueller Override (alle Archetypes)
      </button>
      {open && (
        <div style={{ marginTop: '0.6rem' }}>
          <select
            className="form-select"
            value={currentId}
            onChange={e => onChange(e.target.value)}
            style={{ width: '100%' }}
          >
            {all.map(a => (
              <option key={a.id} value={a.id}>{a.name} — {a.id}</option>
            ))}
          </select>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 6 }}>
            Wähle hier, wenn keine der Alternativen passt. Die Brand wird dann mit Confidence 100% überschrieben.
          </div>
        </div>
      )}
    </div>
  );
};

const ConstraintsPreview: React.FC<{ archetype: ArchetypeConfig }> = ({ archetype }) => {
  const [openTab, setOpenTab] = useState<'visual' | 'layout' | 'content' | 'trust'>('visual');
  const tabs: Array<{ id: typeof openTab; label: string }> = [
    { id: 'visual', label: 'Visual' },
    { id: 'layout', label: 'Layout' },
    { id: 'content', label: 'Content' },
    { id: 'trust', label: 'Trust' },
  ];

  return (
    <div>
      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
        Design-Constraints die geladen werden
      </div>
      <div style={{ display: 'flex', gap: 4, marginBottom: '0.5rem' }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setOpenTab(t.id)}
            style={{
              padding: '0.4rem 0.8rem', borderRadius: 8, cursor: 'pointer',
              background: openTab === t.id ? 'var(--accent-dim)' : 'transparent',
              border: `1px solid ${openTab === t.id ? 'var(--accent)' : 'var(--border-1)'}`,
              color: openTab === t.id ? 'var(--accent-text)' : 'var(--text-2)',
              fontSize: '0.75rem', fontWeight: 600,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div style={{
        padding: '0.75rem 0.9rem', borderRadius: 10, background: 'var(--bg-raised)',
        border: '1px solid var(--border-1)', fontSize: '0.78rem', color: 'var(--text-2)', lineHeight: 1.6,
      }}>
        {openTab === 'visual' && <VisualTab archetype={archetype} />}
        {openTab === 'layout' && <LayoutTab archetype={archetype} />}
        {openTab === 'content' && <ContentTab archetype={archetype} />}
        {openTab === 'trust' && <TrustTab archetype={archetype} />}
      </div>
    </div>
  );
};

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.5rem', marginBottom: 4 }}>
    <div style={{ color: 'var(--text-3)' }}>{label}</div>
    <div style={{ color: 'var(--text-1)' }}>{children}</div>
  </div>
);

const VisualTab: React.FC<{ archetype: ArchetypeConfig }> = ({ archetype }) => {
  const v = archetype.visualRules;
  return (
    <>
      <Row label="Palette-Strategie">{v.colorPalette.paletteStrategy}</Row>
      <Row label="Primary-Rolle">{v.colorPalette.primaryRole}</Row>
      <Row label="Primary-Hues">{v.colorPalette.primaryHueRange.join(', ')}</Row>
      <Row label="Verbotene Hues">{v.colorPalette.forbiddenHues.join(', ') || '—'}</Row>
      <Row label="Typografie">{v.typography.recommendedFonts.slice(0, 3).join(' · ')}</Row>
      <Row label="Spacing">{v.spacing.density} / {v.spacing.sectionGapMin}–{v.spacing.sectionGapMax}px</Row>
      <Row label="Kontrast">{v.colorPalette.contrastMinimum}</Row>
      <Row label="Elevation">{v.elevation}</Row>
    </>
  );
};

const LayoutTab: React.FC<{ archetype: ArchetypeConfig }> = ({ archetype }) => {
  const l = archetype.layoutRules;
  return (
    <>
      <Row label="Hero-Variante">{l.heroVariant}</Row>
      <Row label="Pricing-Variante">{l.pricingVariant}</Row>
      <Row label="Pflicht-Sections">{l.requiredSections.join(', ')}</Row>
      <Row label="Optional">{l.optionalSections.join(', ') || '—'}</Row>
      <Row label="Reihenfolge">{l.sectionOrder}</Row>
      <Row label="Social Proof">{l.socialProofPosition}</Row>
    </>
  );
};

const ContentTab: React.FC<{ archetype: ArchetypeConfig }> = ({ archetype }) => {
  const c = archetype.contentRules;
  return (
    <>
      <Row label="Headline-Stil">{c.headlineStyle} · max {c.headlineMaxChars} Zeichen</Row>
      <Row label="Headline-Regeln">
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {c.headlineRules.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
      </Row>
      <Row label="Subheadline">max {c.subheadlineMaxChars} Zeichen</Row>
      <Row label="CTA-Pattern">{c.ctaRules.primaryPattern}</Row>
      <Row label="CTA-Verboten">{c.ctaRules.forbiddenPhrases.join(', ') || '—'}</Row>
      <Row label="Tonalität">{c.tonalityRules.join(', ')}</Row>
    </>
  );
};

const TrustTab: React.FC<{ archetype: ArchetypeConfig }> = ({ archetype }) => {
  const t = archetype.trustElements;
  return (
    <>
      <Row label="Pflicht-Trust">
        {t.required.length ? (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {t.required.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        ) : '—'}
      </Row>
      <Row label="Empfohlen">
        {t.recommended.length ? (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {t.recommended.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        ) : '—'}
      </Row>
      <Row label="Verboten">
        {archetype.forbiddenPatterns.length ? (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {archetype.forbiddenPatterns.slice(0, 6).map((r, i) => (
              <li key={i} style={{ color: '#fca5a5' }}>
                <AlertTriangle size={10} style={{ display: 'inline', marginRight: 4 }} />
                {r}
              </li>
            ))}
          </ul>
        ) : '—'}
      </Row>
    </>
  );
};
