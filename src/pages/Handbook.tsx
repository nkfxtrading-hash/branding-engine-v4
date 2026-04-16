import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen, Users, Kanban, Calendar, FileText, Clock, Search, Palette, 
  Settings, CheckCircle2, Zap, ArrowRight, Info
} from 'lucide-react';

const SECTIONS = [
  { 
    id: 'management', 
    title: 'Agentur Management', 
    icon: Users,
    items: [
      { id: 'team', title: 'Team Board (Kanban)', desc: 'Hier verwalten wir alle internen Aufgaben. Nutze das Board, um Aufgaben zwischen Backlog, In Arbeit und Done zu verschieben.', icon: Kanban },
      { id: 'crm', title: 'CRM & Lead Pipeline', icon: Users, desc: 'Deine Schaltzentrale für neue Kunden. Erfasse Leads, setze Auftragswerte und verfolge den Status bis zum Abschluss.' },
      { id: 'calendar', title: 'Content Kalender', icon: Calendar, desc: 'Verwalte Social Media Posts für alle Plattformen in der monatlichen Übersicht.' },
    ]
  },
  {
    id: 'tools',
    title: 'Business Tools',
    icon: Zap,
    items: [
      { id: 'quotes', title: 'Angebots-Generator', icon: FileText, desc: 'Erstelle professionelle Angebote als PDF. Wähle aus Vorlagen oder erstelle eigene Positionen.' },
      { id: 'tracker', title: 'Zeit-Tracker', icon: Clock, desc: 'Nutze die Live-Stoppuhr, um Arbeitszeiten pro Projekt zu erfassen. Wichtig für die monatliche Abrechnung!' },
    ]
  },
  {
    id: 'ai',
    title: 'KI-Engines (Beta)',
    icon: Search,
    items: [
      { id: 'audit', title: 'Website Audit', icon: Search, desc: 'Analysiert Websites auf UX-Fehler und schreibt Kaltakquise-Pitches. Benötigt Make.com Webhook.' },
      { id: 'branding', title: 'Branding Engine', icon: Palette, desc: 'Generiert komplette Markenkonzepte inklusive Farben und Slogans auf Knopfdruck.' },
    ]
  }
];

export const Handbook: React.FC = () => {
  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>Dokumentation</p>
          <h1 className="heading-lg">Master OS <span className="text-gradient">Handbuch</span></h1>
        </div>
      </div>

      <div className="page-content" style={{ maxWidth: 900 }}>
        <div className="glass-panel" style={{ padding: 'var(--p-panel)', marginBottom: 'var(--gap-md)', background: 'linear-gradient(135deg, rgba(111,78,124,0.1) 0%, transparent 100%)', borderColor: 'rgba(111,78,124,0.2)' }}>
          <div style={{ display: 'flex', gap: 'var(--gap-md)', alignItems: 'flex-start' }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--lilac-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 32px rgba(111,78,124,0.4)' }}>
              <BookOpen size={28} color="#fff" />
            </div>
            <div>
              <h2 className="heading-md" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Willkommen beim Medientrupp Master-OS</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
                Dieses Handbuch erklärt dir alle Funktionen unseres Agentur-Systems. Das Tool wurde entwickelt, um unsere Workflows zu automatisieren und alle Daten an einem zentralen Ort zu bündeln.
              </p>
            </div>
          </div>
        </div>

        {SECTIONS.map((section, si) => (
          <div key={section.id} style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <section.icon size={20} color="var(--lilac-300)" />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{section.title}</h3>
              <div style={{ flex: 1, height: 1, background: 'var(--glass-border)', marginLeft: '1rem' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {section.items.map((item, ii) => (
                <motion.div 
                  key={item.id}
                  className="glass-panel"
                  style={{ padding: 'var(--p-panel)', display: 'flex', gap: 'var(--gap-md)' }}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: ii * 0.1 }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(18,16,27,0.4)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <item.icon size={20} color="var(--lilac-300)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {item.title}
                      <CheckCircle2 size={14} color="#7BCB8B" />
                    </h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}

        <div className="glass-panel" style={{ padding: 'var(--p-panel)', textAlign: 'center' }}>
          <div style={{ maxWidth: 500, margin: '0 auto' }}>
            <Info size={32} color="var(--lilac-500)" style={{ marginBottom: '1rem' }} />
            <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>Nächste Schritte</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Erkunde die einzelnen Bereiche in der Sidebar. Wenn du Fragen zur Einrichtung der KI-Schnittstellen hast, wirf einen Blick in die Einstellungen.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn-secondary">Support kontaktieren</button>
              <button className="btn-primary">Tutorial ansehen <ArrowRight size={14} /></button>
            </div>
          </div>
        </div>

        <div style={{ padding: '3rem 0', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          &copy; 2024 Medientrupp Master-OS · Dokumentation v2.0
        </div>
      </div>
    </div>
  );
};
