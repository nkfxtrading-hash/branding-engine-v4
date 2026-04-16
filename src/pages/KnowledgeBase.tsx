import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Search, Zap, Globe, Palette, Users, Code2, FileText, MessageSquare, Star, Filter } from 'lucide-react';

type PromptCat = 'sales' | 'design' | 'dev' | 'content' | 'seo' | 'email';

interface Prompt {
  id: string;
  title: string;
  category: PromptCat;
  description: string;
  prompt: string;
  tags: string[];
  starred?: boolean;
}

const CAT_META: Record<PromptCat, { emoji: string; label: string; color: string }> = {
  sales:   { emoji: '🚀', label: 'Sales',    color: '#4ADE80' },
  design:  { emoji: '🎨', label: 'Design',   color: '#C084FC' },
  dev:     { emoji: '⚙️', label: 'Dev',       color: '#60A5FA' },
  content: { emoji: '✍️', label: 'Content',   color: '#FACC15' },
  seo:     { emoji: '🔍', label: 'SEO',       color: '#F87171' },
  email:   { emoji: '📧', label: 'E-Mail',    color: '#06B6D4' },
};

const PROMPTS: Prompt[] = [
  {
    id: '1', category: 'sales', title: 'Cold Outreach — Website Redesign',
    description: 'Generiert eine personalisierte Kaltakquise-Nachricht für potenzielle Web-Kunden.',
    prompt: `Du bist ein Sales-Experte für die Agentur "Medientrupp". Schreibe eine personalisierte Kaltakquise-Nachricht an einen potenziellen Kunden.

Kontext:
- Firmenname: [FIRMA]
- Branche: [BRANCHE]
- Aktuelle Website: [URL]

Die Nachricht soll:
1. Einen konkreten Schwachpunkt der aktuellen Website erwähnen (z.B. nicht mobil-optimiert, langsame Ladezeit, veraltetes Design)
2. Eine konkrete Lösung mit KI-gestütztem Webdesign anbieten
3. Einen klaren CTA mit "kostenlosem 15-Minuten Audit Call" enthalten
4. Maximal 150 Wörter lang sein
5. Professionell aber persönlich klingen — kein Marketing-Blabla

Ton: Direkt, wertschöpfend, auf Augenhöhe.`,
    tags: ['akquise', 'kaltakquise', 'outreach'],
  },
  {
    id: '2', category: 'sales', title: 'Einwandbehandlung — "Zu teuer"',
    description: 'Argumentationshilfe wenn der Kunde den Preis bemängelt.',
    prompt: `Der Kunde sagt: "Das ist mir zu teuer."

Erstelle 5 verschiedene Antwort-Strategien für diesen Einwand. Kontext: Wir verkaufen KI-gestützte Websites ab 1.990€.

Für jede Strategie:
1. Name der Technik (z.B. "Wert-Reframing", "ROI-Kalkulation")
2. Exakter Wortlaut der Antwort (2-3 Sätze)
3. Warum diese Technik funktioniert (1 Satz)

Wichtig: Nie defensiv werden. Immer den Mehrwert in den Vordergrund stellen. Vergleiche mit Alternativen (Freelancer = 5.000€+, Agentur = 10.000€+).`,
    tags: ['einwand', 'preis', 'verhandlung'],
  },
  {
    id: '3', category: 'design', title: 'Landingpage Wireframe Generator',
    description: 'Generiert Sektionen + Copy für eine High-Converting Landingpage.',
    prompt: `Erstelle ein vollständiges Landingpage-Wireframe für:
- Branche: [BRANCHE]
- Zielgruppe: [ZIELGRUPPE]
- Hauptangebot: [ANGEBOT]

Liefere für JEDE Sektion:
1. Sektionsname & Typ (Hero, Social Proof, Features, etc.)
2. Headline (max 8 Wörter, emotional)
3. Subheadline (1 Satz, Nutzenversprechen)
4. CTA-Button Text
5. Visueller Hinweis (welches Bild/Element)

Sektionen: Hero → Pain Points → Lösung → Features (3-4) → Social Proof → Preise → FAQ → Final CTA

Stil: Modern, premium, conversion-optimiert. Kein Buzzword-Bingo.`,
    tags: ['landingpage', 'wireframe', 'conversion'],
  },
  {
    id: '4', category: 'design', title: 'Farbpalette aus Branche ableiten',
    description: 'Erstellt eine professionelle Farbpalette basierend auf Branchen-Psychologie.',
    prompt: `Erstelle eine professionelle Farbpalette für eine Website.

Branche: [BRANCHE]
Gewünschte Wirkung: [WIRKUNG: z.B. "vertrauenswürdig und modern" oder "mutig und innovativ"]
Zielgruppe: [ALTER, GESCHLECHT, INTERESSEN]

Liefere:
1. Primary Color (HEX + Name + Begründung warum)
2. Secondary Color (HEX + Name + Begründung)
3. Accent Color (HEX + für CTAs und Highlights)
4. Background (dunkel oder hell + HEX)
5. Text Color (HEX)
6. Gradient-Vorschlag (2 Farben + CSS-Code)

Begründe jede Farbwahl mit Farb-Psychologie. Nenne 2 erfolgreiche Marken die ähnliche Farben nutzen.`,
    tags: ['farben', 'branding', 'psychologie'],
  },
  {
    id: '5', category: 'dev', title: 'React Komponente aus Beschreibung',
    description: 'Generiert eine production-ready React/TypeScript Komponente.',
    prompt: `Erstelle eine React + TypeScript Komponente.

Name: [KOMPONENTENNAME]
Beschreibung: [WAS SOLL SIE TUN]

Anforderungen:
- TypeScript mit sauberen Interfaces
- Framer Motion Animationen (fade, slide, scale)
- Responsive (mobile-first)
- Inline Styles (kein externes CSS)
- Props klar dokumentiert
- Event Handler wo sinnvoll
- Loading & Empty States
- Error Boundary berücksichtigen

Code-Stil: Clean, functional components, Hooks. Keine Klassen-Komponenten. Nutze useState, useEffect, useRef wo nötig.

Liefere den kompletten Code, copy-paste ready.`,
    tags: ['react', 'typescript', 'component'],
  },
  {
    id: '6', category: 'dev', title: 'Supabase Schema Generator',
    description: 'Generiert SQL Schema + RLS Policies für Supabase Projekte.',
    prompt: `Erstelle ein vollständiges Supabase (PostgreSQL) Datenbankschema.

Projekt: [PROJEKTNAME]
Tabellen benötigt: [TABELLE1, TABELLE2, ...]
Beschreibung: [WAS SOLL DAS PROJEKT KÖNNEN]

Liefere für jede Tabelle:
1. CREATE TABLE Statement mit sinnvollen Datentypen
2. Indexes für Performance
3. Foreign Keys und Referenzen
4. RLS (Row Level Security) Policies
5. Realtime-Aktivierung

Zusätzlich:
- Seed Data (5 Beispielzeilen pro Tabelle)
- TypeScript Interface für jede Tabelle
- Supabase Client Beispiel-Queries (Insert, Select, Update, Delete)

Alles in einem SQL-Block, direkt ausführbar im Supabase SQL Editor.`,
    tags: ['supabase', 'sql', 'database'],
  },
  {
    id: '7', category: 'content', title: 'LinkedIn Post — Thought Leadership',
    description: 'Generiert einen viralen LinkedIn Post für Agency-Positioning.',
    prompt: `Schreibe einen LinkedIn Post der viral gehen kann.

Thema: [THEMA, z.B. "Warum 90% der Unternehmenswebsites Geld verbrennen"]
Perspektive: Agentur-CEO / Webdesign-Experte
Ton: Provokant aber fundiert, mit persönlicher Note

Format:
1. Hook (erste Zeile, MUSS Aufmerksamkeit fangen — max 10 Wörter)
2. Problem darstellen (3-4 kurze Zeilen mit Zeilenumbrüchen)
3. Persönliche Erfahrung / Beispiel (2-3 Zeilen)
4. Lösung / Learnings (3 nummerierte Punkte)
5. CTA (Frage an die Community)
6. 3-5 relevante Hashtags

Wichtig: Kurze Absätze, viele Zeilenumbrüche, keine Emojis am Zeilenanfang.`,
    tags: ['linkedin', 'social', 'viral'],
  },
  {
    id: '8', category: 'content', title: 'Instagram Carousel Script',
    description: 'Erstellt ein 10-Slide Carousel Script mit Copy für jede Slide.',
    prompt: `Erstelle ein Instagram Carousel (10 Slides) zum Thema:
"[THEMA]"

Zielgruppe: [ZIELGRUPPE]

Für jede Slide liefere:
1. Slide-Nummer
2. Headline (max 5 Wörter, groß & bold)
3. Body Text (max 20 Wörter)
4. Visueller Hinweis (Hintergrundfarbe, Icon/Bild)
5. Design-Tipp

Slide 1 = Hook (muss zum Stoppen bringen)
Slide 2-8 = Inhalt (Educational/Storytelling)
Slide 9 = Zusammenfassung
Slide 10 = CTA ("Speichern & Folgen")

Caption: 150 Wörter, mit Hook + 5 Hashtags + CTA`,
    tags: ['instagram', 'carousel', 'social'],
  },
  {
    id: '9', category: 'seo', title: 'SEO-Audit Checkliste für Kunden',
    description: 'Generiert einen detaillierten SEO-Report als Akquise-Tool.',
    prompt: `Führe einen SEO-Quick-Audit durch für: [URL]

Prüfe folgende Bereiche und bewerte jeweils mit ✅ ⚠️ ❌:

1. **Technisches SEO**: HTTPS, Robots.txt, Sitemap, Canonical Tags, Strukturierte Daten
2. **On-Page SEO**: Title Tags, Meta Descriptions, H1-Struktur, Alt-Texte, Internal Linking
3. **Content**: Wortanzahl, Keyword-Dichte, Lesbarkeit, Aktualität
4. **Mobile**: Responsive Design, Touch-Targets, Font-Größen
5. **Speed**: LCP, FID, CLS (Core Web Vitals)
6. **Local SEO**: Google Business Profil, NAP-Konsistenz

Für jeden ❌ und ⚠️ Punkt:
- Was ist das Problem?
- Wie behebt man es? (1-2 Sätze)
- Geschätzter Impact (niedrig/mittel/hoch)

Am Ende: Gesamtbewertung /100 und Top 3 Quick Wins.`,
    tags: ['seo', 'audit', 'report'],
  },
  {
    id: '10', category: 'email', title: 'Follow-Up nach Demo Call',
    description: 'Professionelle Follow-Up E-Mail nach dem Erstgespräch.',
    prompt: `Schreibe eine Follow-Up E-Mail nach einem Demo-Call.

Kontext:
- Kundenname: [NAME]
- Firma: [FIRMA]
- Besprochenes Projekt: [PROJEKT]
- Budget-Range: [BUDGET]
- Nächster Schritt: [z.B. "Angebot senden" oder "Zweiter Call nächste Woche"]

Die E-Mail soll:
1. Sich für die Zeit bedanken (1 Satz)
2. Die 3 wichtigsten besprochenen Punkte zusammenfassen
3. Den konkreten nächsten Schritt benennen
4. Einen Zeitrahmen setzen
5. Mit einem persönlichen Touch enden

Betreffzeile: Kurz, spezifisch, kein "Follow-Up" im Betreff.
Länge: Max 120 Wörter. Professionell aber warm.`,
    tags: ['followup', 'email', 'sales'],
  },
  {
    id: '11', category: 'email', title: 'Angebotsversand — Warm E-Mail',
    description: 'E-Mail zum Versand eines Angebots an einen warmen Lead.',
    prompt: `Schreibe eine E-Mail für den Angebotsversand.

Details:
- Empfänger: [NAME], [FIRMA]
- Projekttyp: [TYP: z.B. "KI-Website Redesign"]
- Investition: [SUMME]€
- Angebots-Link: [wird angehängt]

Struktur:
1. Persönliche Anrede mit Bezug auf letztes Gespräch
2. Was im Angebot enthalten ist (3 Bullet Points)
3. Warum jetzt der richtige Zeitpunkt ist (1-2 Sätze, Urgency)
4. CTA: "Sollen wir nächste Woche den Starttermin festlegen?"
5. PS: Ein kleiner Mehrwert-Bonus ("PS: Ich habe noch X für euch vorbereitet...")

Ton: Selbstbewusst, nicht bittend. Der Preis ist fair.`,
    tags: ['angebot', 'email', 'abschluss'],
  },
  {
    id: '12', category: 'seo', title: 'Keyword Strategie erstellen',
    description: 'Generiert eine vollständige Keyword-Strategie für lokale Dienstleister.',
    prompt: `Erstelle eine Keyword Strategie für:
- Branche: [BRANCHE]
- Standort: [STADT/REGION]
- Zielgruppe: [ZIELGRUPPE]
- Wettbewerber: [2-3 Wettbewerber URLs]

Liefere:
1. **Money Keywords** (5): Hohe Kaufabsicht, z.B. "[branche] [stadt]"
2. **Informational Keywords** (10): Blog-Content Ideen
3. **Long-Tail Keywords** (10): Spezifische Suchanfragen
4. **Local Keywords** (5): Für Google Maps & Local Pack

Für jedes Keyword:
- Geschätzte Schwierigkeit (leicht/mittel/schwer)
- Empfohlener Content-Typ (Landingpage, Blog, FAQ)
- Beispiel Title Tag

Am Ende: Content-Kalender Vorschlag für die nächsten 3 Monate (12 Artikel-Ideen).`,
    tags: ['keyword', 'strategie', 'local'],
  },
  {
    id: '13', category: 'sales', title: 'Angebots-Präsentation — Pitch Deck',
    description: 'Generiert eine Pitch-Struktur für ein Kundengespräch.',
    prompt: `Erstelle eine Pitch-Präsentationsstruktur für ein Kundengespräch.

Kunde: [FIRMA]
Branche: [BRANCHE]
Budget: [BUDGET]€
Projekt: [PROJEKTBESCHREIBUNG]

Erstelle 8 Slides:
1. **Titelslide**: Power-Headline + Unterzeile
2. **Problem**: 3 Pain Points des Kunden (spezifisch für die Branche)
3. **Lösung**: Was wir anders machen (USP + KI-Edge)
4. **Prozess**: 4-Schritte Timeline (Kickoff → Design → Dev → Launch)
5. **Ergebnisse**: 3 Metriken die wir verbessern (z.B. Conversion +40%)
6. **Case Study**: Ähnliches Projekt (Vorher/Nachher)
7. **Investition**: Paket-Aufschlüsselung + ROI-Rechnung
8. **Next Steps**: Konkreter CTA + Timeline

Für jede Slide: Headline, 3-4 Bullet Points, Speaker Notes (was sagen).`,
    tags: ['pitch', 'präsentation', 'sales'],
  },
  {
    id: '14', category: 'content', title: 'Video Script — YouTube/TikTok',
    description: 'Generiert ein fertiges Skript für ein Kurzformat-Video.',
    prompt: `Erstelle ein Video-Skript für ein [PLATTFORM: YouTube Short / TikTok / Reel].

Thema: [THEMA]
Ziel: [ZIEL: z.B. "Leads generieren" oder "Expertise zeigen"]
Dauer: [30s / 60s / 90s]

Struktur:
1. **Hook** (0-3s): Erster Satz der zum Stoppen bringt
2. **Problem** (3-10s): Relatables Szenario aufbauen
3. **Wendung** (10-15s): "Aber was wenn..."
4. **Lösung** (15-40s): Konkrete Steps oder Demo
5. **CTA** (letzte 5s): Was soll der Zuschauer tun?

Zusätzlich liefere:
- 3 Vorschläge für den Hook
- Empfohlene Texteinblendungen (On-Screen Text)
- Hashtags (5-7)
- Beschreibungstext für die Caption`,
    tags: ['video', 'tiktok', 'youtube', 'script'],
  },
  {
    id: '15', category: 'dev', title: 'Make.com Automation Blueprint',
    description: 'Generiert ein vollständiges Make.com Automatisierungs-Szenario.',
    prompt: `Erstelle einen detaillierten Make.com Automation Blueprint.

Ziel: [WAS SOLL AUTOMATISIERT WERDEN]
Trigger: [z.B. "Neuer Lead in CRM" oder "Formular-Eingang"]
Gewünschte Aktionen: [z.B. "E-Mail senden + Task erstellen + Slack Notification"]

Liefere:
1. **Szenario-Übersicht**: Flowchart als Text (Module 1 → Module 2 → ...)
2. **Module im Detail**: Für jedes Modul:
   - App/Service
   - Action Type (Watch/Search/Create/Update)
   - Wichtige Felder & Mappings
   - Filter/Router Bedingungen
3. **Error Handling**: Was passiert wenn ein Step fehlschlägt
4. **Scheduling**: Empfohlenes Intervall
5. **Variablen**: Welche Variablen werden durchgereicht
6. **Testplan**: Wie man das Szenario testet

Wichtig: Nutze nur gängige Apps (Google, Slack, Notion, Airtable, Supabase, OpenAI).`,
    tags: ['make', 'automation', 'workflow'],
  },
  {
    id: '16', category: 'sales', title: 'Wettbewerbsanalyse — Positionierung',
    description: 'Analysiert die Wettbewerber und findet die perfekte Positionierung.',
    prompt: `Führe eine Wettbewerbsanalyse durch.

Unser Unternehmen: Medientrupp (KI-gestützte Webdesign-Agentur)
Wettbewerber: [URL1], [URL2], [URL3]

Analysiere für jeden Wettbewerber:
1. **Positionierung**: Wie positionieren sie sich? (USP, Tagline)
2. **Preismodell**: Was kosten ihre Services? (geschätzt)
3. **Stärken**: Was machen sie gut? (3 Punkte)
4. **Schwächen**: Wo sind sie verwundbar? (3 Punkte)
5. **Tech Stack**: Welche Tools/Technologien nutzen sie?
6. **Content Strategie**: Wo sind sie aktiv? (Social, Blog, etc.)

Am Ende:
- **Positionierungs-Map**: 2x2 Matrix (Preis vs. Qualität)
- **Unsere Nische**: Wo ist die größte Lücke im Markt?
- **3 Differenzierungs-Strategien**: Wie heben wir uns ab?`,
    tags: ['wettbewerb', 'analyse', 'strategie'],
  },
  {
    id: '17', category: 'email', title: 'Case Study anfragen',
    description: 'E-Mail um einen Kunden nach einer Case Study / Testimonial zu fragen.',
    prompt: `Schreibe eine E-Mail an einen bestehenden Kunden, um eine Case Study / Testimonial anzufragen.

Kundenname: [NAME]
Firma: [FIRMA]
Abgeschlossenes Projekt: [PROJEKT]
Ergebnis/Erfolg: [z.B. "+60% Conversion Rate" oder "3x mehr Anfragen"]

Die E-Mail soll:
1. Wertschätzung zeigen für die bisherige Zusammenarbeit
2. Den konkreten Erfolg ansprechen
3. Erklären was eine Case Study beinhaltet (kurzes Interview, 15 Min)
4. Den Mehrwert für DEN KUNDEN betonen (kostenlose Publicity, Backlink)
5. Einfach machen: Link zum Calendly / konkrete Zeitvorschläge
6. Optional: Angebot für einen Preisnachlass auf das nächste Projekt als Dankeschön

Ton: Persönlich, nicht fordernd. Max 100 Wörter.`,
    tags: ['casestudy', 'testimonial', 'bestandskunde'],
  },
  {
    id: '18', category: 'content', title: 'Website Copy — Über Uns Seite',
    description: 'Generiert professionelle Copy für eine Agentur "Über Uns" Seite.',
    prompt: `Schreibe die komplette Website-Copy für eine "Über Uns" Seite.

Agentur: [AGENTURNAME]
Gründungsjahr: [JAHR]
Team-Größe: [ANZAHL]
Spezialisierung: [z.B. "KI-gestützte Websites für Mittelständler"]
Werte: [3 Kernwerte]

Sektionen:
1. **Hero**: Headline (max 8 Wörter) + Subheadline (1 Satz) + CTA
2. **Story**: Woher kommen wir? (3 Absätze, persönlich, keine Floskeln)
3. **Zahlen**: 4 KPIs mit Beschreibung (z.B. "150+ Projekte abgeschlossen")
4. **Werte**: 3 Werte-Karten mit Icons, Headline und 2 Sätzen
5. **Team**: Vorlage für Teammitglieder (Name, Rolle, Fun-Fact)
6. **CTA**: Finaler Call-to-Action Abschnitt

Stil: Modern, authentisch, kein Corporate-Speak. Kurze Sätze.`,
    tags: ['website', 'copy', 'about'],
  },
  {
    id: '19', category: 'dev', title: 'API Endpoint Dokumentation',
    description: 'Generiert eine professionelle API-Dokumentation im OpenAPI-Stil.',
    prompt: `Erstelle eine API-Dokumentation.

API Name: [NAME]
Base URL: [BASE_URL]
Auth: [z.B. "Bearer Token" oder "API Key"]
Endpoints: [ENDPOINT1, ENDPOINT2, ...]

Für jeden Endpoint:
1. **Method + Path**: z.B. POST /api/v1/users
2. **Beschreibung**: Was tut der Endpoint?
3. **Request Headers**: Benötigte Header
4. **Request Body**: JSON Schema mit Beispiel
5. **Response**: Success (200) + Error Cases (400, 401, 404)
6. **Code-Beispiel**: cURL + JavaScript fetch

Zusätzlich:
- Rate Limits
- Pagination Pattern
- Error Response Format
- TypeScript Interfaces für Request/Response`,
    tags: ['api', 'docs', 'rest'],
  },
  {
    id: '20', category: 'seo', title: 'Google Business Profil optimieren',
    description: 'Erstellt eine Optimierungs-Checkliste für das Google Unternehmensprofil.',
    prompt: `Optimiere ein Google Business Profil für maximale lokale Sichtbarkeit.

Unternehmen: [FIRMA]
Branche: [BRANCHE]
Standort: [STADT]
Aktuelle Bewertung: [STERNE] ([ANZAHL] Bewertungen)

Liefere:
1. **Profil-Optimierung**: Checklist für alle Felder (Name, Kategorie, Beschreibung, Attribute)
2. **Beschreibung**: 750 Zeichen, keyword-optimiert, mit USP
3. **Services**: 10 empfohlene Service-Einträge mit Beschreibung
4. **FAQ**: 5 häufig gestellte Fragen + optimale Antworten
5. **Posts**: 4 Google Post Vorlagen (Angebot, Event, Update, Produkt)
6. **Bewertungs-Strategie**: 
   - Antwort-Vorlagen für 5-Sterne, 3-Sterne, 1-Stern Bewertungen
   - 3 Methoden um mehr Bewertungen zu bekommen
7. **Fotos**: Welche 10 Foto-Typen sollten hochgeladen werden?

Am Ende: Wöchentlicher Optimierungsplan (15 Min/Woche).`,
    tags: ['google', 'local', 'gmb'],
  },
];

const DEFAULT_PROMPTS = PROMPTS;

export const KnowledgeBase: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<PromptCat | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [modal, setModal] = useState(false);
  const [prompts, setPrompts] = useState<Prompt[]>(() => {
    const raw = localStorage.getItem('mt_custom_prompts');
    return raw ? JSON.parse(raw) : DEFAULT_PROMPTS;
  });

  const [form, setForm] = useState<Partial<Prompt>>({
    title: '', description: '', prompt: '', category: 'sales', tags: []
  });

  const handleSave = () => {
    if (!form.title || !form.prompt) return;
    const newPrompt: Prompt = {
      id: Math.random().toString(36).substring(7),
      title: form.title,
      description: form.description || '',
      category: form.category as PromptCat || 'sales',
      prompt: form.prompt,
      tags: form.tags || [],
    };
    const next = [newPrompt, ...prompts];
    setPrompts(next);
    localStorage.setItem('mt_custom_prompts', JSON.stringify(next));
    setModal(false);
    setForm({ title: '', description: '', prompt: '', category: 'sales', tags: [] });
  };

  const filtered = prompts.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.title.toLowerCase().includes(q) || p.tags.some(t => t.includes(q)) || p.description.toLowerCase().includes(q);
    const matchCat = filterCat === 'all' || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const copy = (prompt: Prompt) => {
    navigator.clipboard.writeText(prompt.prompt);
    setCopiedId(prompt.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <p className="label-sm" style={{ marginBottom: '0.3rem' }}>{prompts.length} bewährte Vorlagen</p>
          <h1 className="heading-lg"><Zap size={20} color="var(--accent)" /> Prompt <span className="text-gradient">Library</span></h1>
        </div>
        <button className="btn-primary" onClick={() => setModal(true)}>+ Neuer Prompt</button>
      </div>

      <div className="page-content">
        {/* Search + Filter */}
        <div style={{ display: 'flex', gap: 'var(--gap-sm)', marginBottom: 'var(--gap-md)', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 220px' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none' }} />
            <input className="form-input" placeholder="Prompt suchen..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 38 }} />
          </div>
          <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--bg-raised)', borderRadius: 'var(--r-md)', padding: '0.2rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setFilterCat('all')}
              style={{ padding: '0.4rem 0.75rem', borderRadius: 'var(--r-sm)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: '0.72rem', fontWeight: filterCat === 'all' ? 600 : 400, background: filterCat === 'all' ? 'var(--accent)' : 'transparent', color: filterCat === 'all' ? '#fff' : 'var(--text-3)' }}
            >Alle</button>
            {(Object.entries(CAT_META) as [PromptCat, typeof CAT_META[PromptCat]][]).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setFilterCat(key)}
                style={{ padding: '0.4rem 0.75rem', borderRadius: 'var(--r-sm)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font)', fontSize: '0.72rem', fontWeight: filterCat === key ? 600 : 400, background: filterCat === key ? val.color + '30' : 'transparent', color: filterCat === key ? val.color : 'var(--text-3)' }}
              >{val.emoji} {val.label}</button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '0.875rem' }}>
          {filtered.map((prompt, i) => {
            const cat = CAT_META[prompt.category];
            const isOpen = openId === prompt.id;
            return (
              <motion.div
                key={prompt.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="glass-panel"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <div
                  onClick={() => setOpenId(isOpen ? null : prompt.id)}
                  style={{ padding: '1.125rem', cursor: 'pointer', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: cat.color + '15', border: `1px solid ${cat.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                    {cat.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{prompt.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-2)', lineHeight: 1.45 }}>{prompt.description}</div>
                    <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-muted" style={{ fontSize: '0.55rem', padding: '0.1rem 0.4rem', color: cat.color }}>{cat.label}</span>
                      {prompt.tags.slice(0, 3).map(t => (
                        <span key={t} className="badge badge-muted" style={{ fontSize: '0.55rem', padding: '0.1rem 0.4rem' }}>#{t}</span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); copy(prompt); }}
                    className="btn-ghost"
                    style={{ padding: '0.35rem', flexShrink: 0 }}
                    title="Prompt kopieren"
                  >
                    {copiedId === prompt.id ? <Check size={16} color="var(--green)" /> : <Copy size={16} />}
                  </button>
                </div>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ borderTop: '1px solid var(--border-1)', background: '#0d0c13', padding: '1rem' }}>
                        <pre style={{ margin: 0, fontSize: '0.78rem', color: '#e2e8f0', lineHeight: 1.65, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: "'Fira Code', monospace" }}>
                          {prompt.prompt}
                        </pre>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                          <button className="btn-primary" style={{ fontSize: '0.75rem', padding: '0.4rem 0.875rem' }} onClick={() => copy(prompt)}>
                            {copiedId === prompt.id ? <><Check size={13} /> Kopiert!</> : <><Copy size={13} /> Prompt kopieren</>}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-3)' }}>
            <FileText size={40} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p>Kein Prompt gefunden für "{search}"</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-panel" style={{ width: 500, maxWidth: '90%', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Neuer Prompt</h3>
            
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Titel</label>
              <input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="z.B. Outbound LinkedIn Struktur" />
            </div>
            
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Kategorie</label>
              <select className="form-select" value={form.category} onChange={e => setForm({...form, category: e.target.value as PromptCat})}>
                {Object.entries(CAT_META).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
              </select>
            </div>
            
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Beschreibung</label>
              <input className="form-input" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Kurze Erklärung, was der Prompt macht..." />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Prompt (der eigentliche Text)</label>
              <textarea 
                className="form-input" 
                rows={6}
                value={form.prompt} 
                onChange={e => setForm({...form, prompt: e.target.value})} 
                placeholder="Schreibe einen kreativen..."
                style={{ resize: 'none' }}
              />
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button className="btn-secondary" onClick={() => setModal(false)}>Abbrechen</button>
              <button className="btn-primary" onClick={handleSave} disabled={!form.title || !form.prompt}>Speichern</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
