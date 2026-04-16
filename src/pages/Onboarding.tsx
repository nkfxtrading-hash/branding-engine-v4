import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  ChevronLeft,
  Compass,
  LayoutTemplate,
  Palette,
  Shield,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { Page } from '../types/branding';
import { useAuthStore } from '../store/useAuthStore';

interface OnboardingProps {
  onNavigate: (p: Page) => void;
  onComplete: () => void;
}

interface OnboardingStep {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  tint: string;
  gradient: string;
  spotlight: string;
  bullets: string[];
  panels: Array<{ label: string; title: string; body: string }>;
  action?: { label: string; page: Page };
  note: string;
}

const STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    eyebrow: 'Welcome Aboard',
    title: 'Ein Betriebssystem für Agenturen, nicht nur ein Dashboard.',
    subtitle: 'Alles Wichtige lebt in einer Oberfläche: Sales, Branding, Websites, Übergaben und Team-Fokus.',
    icon: Sparkles,
    tint: '#8db8ff',
    gradient: 'linear-gradient(145deg, rgba(91,140,255,0.45), rgba(7,10,16,0.8) 55%, rgba(255,255,255,0.06))',
    spotlight: 'radial-gradient(circle at 20% 20%, rgba(141,184,255,0.25), transparent 32%)',
    bullets: [
      'Weniger Kontextwechsel, weniger Tool-Chaos, weniger Reibung im Delivery-Flow.',
      'Branding, Funnel und Builder greifen ineinander statt nebeneinander zu laufen.',
      'Das OS ist auf Geschwindigkeit, Klarheit und hochwertige Übergaben gebaut.',
    ],
    panels: [
      { label: 'Sales', title: 'Lead bis Abschluss', body: 'CRM, Quotes und Funnel arbeiten in einem zusammenhängenden Revenue-Flow.' },
      { label: 'Delivery', title: 'Von Branding zu Build', body: 'Kunden-Branding wird direkt in Builder, Komponenten und Exporte übergeben.' },
      { label: 'Ops', title: 'Team mit System', body: 'Tasks, Activity Feed und Automationen halten den Status sichtbar und anschlussfähig.' },
    ],
    action: { label: 'Dashboard ansehen', page: 'dashboard' },
    note: 'Apple-Style heißt hier nicht nur cleanes Glas, sondern vor allem: Klarheit bei Prioritäten und Interaktionen.',
  },
  {
    id: 'creation',
    eyebrow: 'Core Flow',
    title: 'Creation God ist dein schnellster Weg vom Briefing zur lieferbaren Website.',
    subtitle: 'Projekt beschreiben, Branding generieren, Template anwenden, exportieren. Ohne Medienbruch.',
    icon: Wand2,
    tint: '#b2a5ff',
    gradient: 'linear-gradient(145deg, rgba(132,101,255,0.42), rgba(7,10,16,0.8) 55%, rgba(255,255,255,0.06))',
    spotlight: 'radial-gradient(circle at 80% 20%, rgba(178,165,255,0.24), transparent 28%)',
    bullets: [
      'Creation God startet Projekte, die später in Deliverables sauber landen.',
      'Branding und Website-Bau bleiben nicht lose Dateien, sondern lebende Objekte im OS.',
      'Der beste erste Test ist: fikitiver Kunde rein, Branding generieren, Website bauen, Export ziehen.',
    ],
    panels: [
      { label: '1', title: 'Prompt → Branding', body: 'Aus einer Beschreibung entsteht eine erste Markenlogik mit Farben, Voice und Typografie.' },
      { label: '2', title: 'Branding → Website', body: 'Dein Designsystem fließt in Components und Builder, statt manuell neu gebaut zu werden.' },
      { label: '3', title: 'Export → Deliverable', body: 'Am Ende landet das Ergebnis nicht im Nirgendwo, sondern in einem klaren Ausgabepunkt.' },
    ],
    action: { label: 'Creation God öffnen', page: 'creation-god' },
    note: 'Wenn du nur einen Flow heute lernen willst, dann diesen. Er ist das Herz des OS.',
  },
  {
    id: 'branding',
    eyebrow: 'Design Intelligence',
    title: 'Branding ist hier ein System, kein schöner Einzelfall.',
    subtitle: 'Die Engine erzeugt Daten, die wiederverwendbar bleiben und nicht bei einer PDF enden.',
    icon: Palette,
    tint: '#ffcb87',
    gradient: 'linear-gradient(145deg, rgba(255,182,92,0.38), rgba(7,10,16,0.82) 58%, rgba(255,255,255,0.06))',
    spotlight: 'radial-gradient(circle at 24% 24%, rgba(255,203,135,0.22), transparent 30%)',
    bullets: [
      'PDF-Guidelines können importiert und in strukturierte Brand-Daten übersetzt werden.',
      'Der Builder und andere Module können dieselbe Brand-Quelle direkt konsumieren.',
      'Das macht Übergaben robuster und reduziert “wir bauen es nochmal schnell nach”.',
    ],
    panels: [
      { label: 'Import', title: 'PDF oder Client', body: 'Bestehende Kunden oder neue PDFs werden in denselben Branding-Flow überführt.' },
      { label: 'Automation', title: 'Figma & Code', body: 'Branding kann auf Figma-Templates und Export-Pipelines angewendet werden.' },
      { label: 'Handoff', title: 'Weiter in den Builder', body: 'Ein erfolgreicher Branding-Job landet direkt in der nächsten produktiven Oberfläche.' },
    ],
    action: { label: 'Branding Engine öffnen', page: 'branding-engine' },
    note: 'Das Ziel ist Konsistenz. Ein gutes Brand-System reduziert Diskussionen im gesamten Projektverlauf.',
  },
  {
    id: 'team',
    eyebrow: 'Team Operating Layer',
    title: 'Jeder sieht, was gerade heiß ist: Delivery, Sales, Activity.',
    subtitle: 'Das Dashboard und die Team-Flows sind absichtlich auf Priorisierung gebaut, nicht auf Deko.',
    icon: Users,
    tint: '#8ee6c0',
    gradient: 'linear-gradient(145deg, rgba(102,214,170,0.32), rgba(7,10,16,0.82) 58%, rgba(255,255,255,0.06))',
    spotlight: 'radial-gradient(circle at 75% 25%, rgba(142,230,192,0.24), transparent 28%)',
    bullets: [
      'Sales Radar und Delivery Radar zeigen sofort, wo heute Hebel liegen.',
      'Activity Feed sorgt dafür, dass niemand blind in denselben Kontext springt.',
      'Quick Actions verkürzen den Weg in die produktiven Screens.',
    ],
    panels: [
      { label: 'Dashboard', title: 'Fokus statt Lärm', body: 'Große Prioritäten, weniger irrelevante Widgets, bessere nächste Aktionen.' },
      { label: 'Tasks', title: 'Klare Delivery', body: 'Offene Sprint-Tasks und Reviews werden nicht in Untermenüs versteckt.' },
      { label: 'CRM', title: 'Sales im Blick', body: 'Heiße Leads und Angebotsphasen bleiben nicht vom Build getrennt.' },
    ],
    action: { label: 'Team Board öffnen', page: 'team' },
    note: 'Wenn das Team das Dashboard nicht ernst nimmt, ist es kein Dashboard. Deshalb ist Fokus hier wichtiger als Vollständigkeit.',
  },
  {
    id: 'integrations',
    eyebrow: 'Integrations',
    title: 'Supabase, Webhooks und Mail sind Teil des Systems, nicht Beifang.',
    subtitle: 'Die besten Flows funktionieren nur, wenn Daten, Automationen und Kommunikation sauber verbunden sind.',
    icon: Brain,
    tint: '#9bd4ff',
    gradient: 'linear-gradient(145deg, rgba(95,173,255,0.34), rgba(7,10,16,0.82) 58%, rgba(255,255,255,0.06))',
    spotlight: 'radial-gradient(circle at 30% 70%, rgba(155,212,255,0.24), transparent 28%)',
    bullets: [
      'Supabase speichert gemeinsame Daten und macht teamfähige Module erst wirklich nützlich.',
      'Make/Webhooks beschleunigen Übergaben, Benachrichtigungen und Follow-up-Sequenzen.',
      'Resend gehört im echten Betrieb hinter einen sicheren Server- oder Edge-Proxy, nicht direkt in den Browser.',
    ],
    panels: [
      { label: 'Data', title: 'Supabase als Backbone', body: 'Tables, Storage und spätere Policies geben dem OS eine belastbare Datengrundlage.' },
      { label: 'Mail', title: 'Resend für Trigger-Mails', body: 'Willkommens-, Branding- und Launch-Mails werden planbar und automatisierbar.' },
      { label: 'Research', title: 'API Layer', body: 'Gemini, Tavily und weitere Dienste erweitern Recherche, Text und Designlogik.' },
    ],
    action: { label: 'Einstellungen öffnen', page: 'settings' },
    note: 'Im letzten Schritt bekommst du von mir die konkreten SQL-Statements und das Setup, damit das nicht abstrakt bleibt.',
  },
  {
    id: 'ready',
    eyebrow: 'Ready To Ship',
    title: 'Du musst nicht alles gleichzeitig lernen. Nur den nächsten perfekten Flow.',
    subtitle: 'Starte mit einem Testprojekt, baue die Kette einmal durch und nutze das OS dann mit echter Ruhe.',
    icon: CheckCircle2,
    tint: '#99ecb9',
    gradient: 'linear-gradient(145deg, rgba(89,218,145,0.32), rgba(7,10,16,0.82) 58%, rgba(255,255,255,0.06))',
    spotlight: 'radial-gradient(circle at 50% 15%, rgba(153,236,185,0.24), transparent 28%)',
    bullets: [
      '1. Testkunde anlegen oder mit Creation God starten.',
      '2. Branding prüfen und in den Builder weitergeben.',
      '3. Export und Deliverable einmal sauber durchziehen.',
    ],
    panels: [
      { label: 'Start', title: 'Erstes Projekt', body: 'Beginne mit einem realistischen Testcase statt mit reinem Klick-Durchlauf.' },
      { label: 'Polish', title: 'Workspace feinjustieren', body: 'Accent, Widgets und Navigation kannst du danach gezielt personalisieren.' },
      { label: 'Scale', title: 'Automationen ergänzen', body: 'Sobald der Kernflow sitzt, lohnen sich Mail- und Webhook-Automationen richtig.' },
    ],
    action: { label: 'OS starten', page: 'dashboard' },
    note: 'Das Ziel ist nicht, alle Features zu kennen. Das Ziel ist, dass du dich auf das System verlassen kannst.',
  },
];

export const Onboarding: React.FC<OnboardingProps> = ({ onNavigate, onComplete }) => {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const { user } = useAuthStore();

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const progress = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  const finish = (page?: Page) => {
    if (user) {
      localStorage.setItem(`mt_onboarding_done_${user.id}`, 'true');
    }

    if (page) {
      onNavigate(page);
      return;
    }

    onComplete();
  };

  const next = () => {
    if (isLast) {
      finish('dashboard');
      return;
    }

    setDirection(1);
    setStep((value) => value + 1);
  };

  const prev = () => {
    setDirection(-1);
    setStep((value) => Math.max(0, value - 1));
  };

  const Icon = current.icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'stretch',
        background: 'rgba(3, 5, 8, 0.92)',
        backdropFilter: 'blur(18px)',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '100vh',
          overflow: 'hidden',
          background: current.gradient,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: current.spotlight,
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            minHeight: '100vh',
            display: 'grid',
            gridTemplateColumns: '1.1fr 0.9fr',
          }}
        >
          <div
            style={{
              padding: 'clamp(1.2rem, 2vw, 2rem)',
              display: 'flex',
              flexDirection: 'column',
              borderRight: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 18,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: current.tint,
                  }}
                >
                  <Icon size={22} />
                </div>
                <div>
                  <div className="label-sm" style={{ color: current.tint, marginBottom: 6 }}>{current.eyebrow}</div>
                  <div style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>Schritt {step + 1} von {STEPS.length}</div>
                </div>
              </div>

              <button
                onClick={() => finish('dashboard')}
                className="btn-ghost"
                style={{ color: 'var(--text-2)' }}
              >
                Überspringen
              </button>
            </div>

            <div
              style={{
                height: 6,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.08)',
                overflow: 'hidden',
                marginBottom: '1.4rem',
              }}
            >
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: '100%', background: `linear-gradient(90deg, ${current.tint}, white)` }}
              />
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 44 : -44 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -44 : 44 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', flex: 1, minHeight: 0 }}
              >
                <div>
                  <h2
                    style={{
                      fontSize: 'clamp(2rem, 4.5vw, 4rem)',
                      fontWeight: 800,
                      letterSpacing: '-0.06em',
                      lineHeight: 0.98,
                      maxWidth: 820,
                      marginBottom: '0.95rem',
                    }}
                  >
                    {current.title}
                  </h2>
                  <p
                    style={{
                      color: 'var(--text-2)',
                      fontSize: '1.02rem',
                      lineHeight: 1.8,
                      maxWidth: 760,
                    }}
                  >
                    {current.subtitle}
                  </p>
                </div>

                <div style={{ display: 'grid', gap: '0.7rem' }}>
                  {current.bullets.map((item) => (
                    <div
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.75rem',
                        padding: '0.95rem 1rem',
                        borderRadius: 20,
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.07)',
                      }}
                    >
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 12,
                          display: 'grid',
                          placeItems: 'center',
                          background: 'rgba(255,255,255,0.08)',
                          color: current.tint,
                          flexShrink: 0,
                        }}
                      >
                        <CheckCircle2 size={14} />
                      </div>
                      <div style={{ color: 'var(--text-1)', fontSize: '0.94rem', lineHeight: 1.7 }}>{item}</div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    display: 'flex',
                    gap: '0.65rem',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  <button onClick={prev} className="btn-secondary" disabled={step === 0} style={{ opacity: step === 0 ? 0.45 : 1 }}>
                    <ChevronLeft size={14} /> Zurück
                  </button>

                  {current.action && (
                    <button onClick={() => onNavigate(current.action!.page)} className="btn-secondary">
                      <Compass size={14} /> {current.action.label}
                    </button>
                  )}

                  <button onClick={next} className="btn-primary">
                    {isLast ? 'OS starten' : 'Weiter'} <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div
            style={{
              padding: 'clamp(1.2rem, 2vw, 2rem)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.015))',
            }}
          >
            <div className="glass-panel" style={{ padding: '1.15rem', background: 'rgba(255,255,255,0.05)' }}>
              <div className="label-sm" style={{ color: current.tint, marginBottom: '0.55rem' }}>Focus Panels</div>
              <div style={{ display: 'grid', gap: '0.7rem' }}>
                {current.panels.map((panel) => (
                  <div
                    key={panel.title}
                    style={{
                      borderRadius: 20,
                      padding: '1rem',
                      background: 'rgba(255,255,255,0.035)',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: current.tint, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
                      {panel.label}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 6 }}>{panel.title}</div>
                    <div style={{ color: 'var(--text-3)', fontSize: '0.84rem', lineHeight: 1.7 }}>{panel.body}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.15rem', background: 'rgba(255,255,255,0.05)' }}>
              <div className="label-sm" style={{ color: current.tint, marginBottom: '0.55rem' }}>Operating Principles</div>
              <div style={{ display: 'grid', gap: '0.7rem' }}>
                {[
                  { icon: LayoutTemplate, title: 'Builder first', body: 'Die produktivsten Flows sind mit wenigen Klicks erreichbar und nicht hinter komplexen Menüs versteckt.' },
                  { icon: Bot, title: 'Automation ready', body: 'Workflows sollen später automatisierbar sein. Deshalb denken Module schon jetzt in Übergaben und Zuständen.' },
                  { icon: Shield, title: 'Sauber statt nur spektakulär', body: 'Gute Oberflächen reduzieren Fehler und erklären den nächsten Schritt besser als jede Schulung.' },
                ].map((item) => {
                  const PanelIcon = item.icon;
                  return (
                    <div key={item.title} style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 14,
                          display: 'grid',
                          placeItems: 'center',
                          background: 'rgba(255,255,255,0.05)',
                          color: current.tint,
                          flexShrink: 0,
                        }}
                      >
                        <PanelIcon size={16} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, marginBottom: 4 }}>{item.title}</div>
                        <div style={{ color: 'var(--text-3)', fontSize: '0.8rem', lineHeight: 1.65 }}>{item.body}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                marginTop: 'auto',
                padding: '1rem 1.05rem',
                borderRadius: 22,
                border: '1px solid rgba(255,255,255,0.07)',
                background: 'rgba(255,255,255,0.035)',
              }}
            >
              <div className="label-sm" style={{ color: current.tint, marginBottom: '0.5rem' }}>Takeaway</div>
              <div style={{ color: 'var(--text-2)', fontSize: '0.9rem', lineHeight: 1.75 }}>{current.note}</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
