import type { WebsiteSection } from './types';

export const sections: WebsiteSection[] = [
  {
    id: 'start',
    type: 'hero-split',
    eyebrow: 'Autoglas in Oberhausen',
    headline: 'Steinschlag reparieren, bevor daraus ein teurer Scheibenwechsel wird.',
    subheadline:
      'Autoglas Pro24 prüft den Schaden direkt, erhält wenn möglich Ihre Originalscheibe und übernimmt auf Wunsch die Versicherungsabwicklung gleich mit.',
    cta: {
      href: '#kontakt',
      text: 'Kostenlose Ersteinschätzung anfragen',
    },
    secondaryCta: {
      href: '#leistungen',
      text: 'Leistungen ansehen',
    },
    image: '/assets/hero.png',
    items: [
      {
        title: '20-30 Minuten',
        description: 'Viele reparable Steinschläge sind in kurzer Zeit erledigt.',
        icon: '20',
      },
      {
        title: 'Mit Teilkasko oft 0 EUR',
        description: 'Wir unterstützen bei der Abwicklung mit Ihrer Versicherung.',
        icon: '0€',
      },
      {
        title: 'Werkstatt in Oberhausen',
        description: 'Kurze Wege, schnelle Terminvergabe und direkte Einschätzung.',
        icon: 'OB',
      },
    ],
    stats: [
      {
        value: '1.200+',
        label: 'reparierte Frontscheiben laut offizieller Website',
      },
      {
        value: 'ADAS',
        label: 'Kalibrierung moderner Fahrassistenzsysteme',
      },
      {
        value: 'Original',
        label: 'Reparatur geht vor Austausch, wenn technisch sinnvoll',
      },
    ],
  },
  {
    id: 'vertrauen',
    type: 'trust-bar',
    headline: '',
    items: [
      {
        title: 'Versicherung direkt mitgedacht',
        description: 'Von der Schadenmeldung bis zur Abrechnung begleiten wir den Prozess.',
        icon: 'TK',
      },
      {
        title: 'Lokaler Fachbetrieb',
        description: 'Kurze Wege und persönliche Beratung statt anonymer Hotline.',
        icon: 'OB',
      },
      {
        title: 'Herstellergerechtes Arbeiten',
        description: 'Saubere Reparatur- und Austauschprozesse mit moderner Technik.',
        icon: 'HQ',
      },
      {
        title: 'ADAS inklusive gedacht',
        description: 'Nach Scheibenwechsel prüfen wir auch die Kalibrierung Ihrer Systeme.',
        icon: 'AS',
      },
    ],
    stats: [],
  },
  {
    id: 'leistungen',
    type: 'services',
    eyebrow: 'Leistungen',
    headline: 'Alles für klare Sicht und sichere Assistenzsysteme.',
    subheadline:
      'Ob schneller Steinschlag-Check, Scheibentausch oder ADAS-Kalibrierung: Sie bekommen eine ehrliche Empfehlung, die technisch sauber und wirtschaftlich sinnvoll ist.',
    items: [
      {
        title: 'Steinschlagreparatur',
        description:
          'Wir stabilisieren reparable Schäden frühzeitig, damit aus einem kleinen Einschlag kein langer Riss wird.',
        icon: 'SG',
      },
      {
        title: 'Scheibentausch',
        description:
          'Wenn eine Reparatur nicht mehr zulässig ist, tauschen wir die Scheibe fachgerecht nach Herstellervorgaben.',
        icon: 'SX',
      },
      {
        title: 'ADAS-Kalibrierung',
        description:
          'Nach dem Scheibenwechsel kalibrieren wir relevante Fahrerassistenzsysteme präzise für volle Funktion und Sicherheit.',
        icon: 'AI',
      },
      {
        title: 'Versicherungsabwicklung',
        description:
          'Wir helfen bei der Kommunikation mit Ihrer Teilkasko und halten den Aufwand für Sie so gering wie möglich.',
        icon: 'TK',
      },
    ],
    stats: [],
  },
  {
    id: 'ablauf',
    type: 'process-steps',
    eyebrow: 'Ablauf',
    headline: 'So läuft Ihre Anfrage bei Autoglas Pro24 ab.',
    subheadline:
      'Schnell, transparent und ohne unnötige Umwege: Sie wissen früh, ob repariert oder ausgetauscht werden sollte.',
    items: [
      {
        title: 'Schaden melden',
        description:
          'Rufen Sie an, schreiben Sie per WhatsApp oder senden Sie uns Ihre Anfrage mit kurzer Schadensbeschreibung.',
        icon: '01',
      },
      {
        title: 'Schaden prüfen',
        description:
          'Wir beurteilen, ob eine Reparatur technisch zulässig ist oder ein Austausch notwendig wird.',
        icon: '02',
      },
      {
        title: 'Reparieren oder tauschen',
        description:
          'Ist die Scheibe reparabel, geht es meist besonders schnell. Falls nicht, übernehmen wir auch den Austausch inklusive nötiger Kalibrierung.',
        icon: '03',
      },
    ],
    stats: [],
  },
  {
    id: 'vorteile',
    type: 'benefits',
    eyebrow: 'Reparatur statt Austausch',
    headline: 'Warum sich schnelles Handeln doppelt lohnt.',
    subheadline:
      'Je früher ein reparabler Steinschlag behandelt wird, desto größer ist die Chance, die Originalscheibe zu erhalten und Folgeaufwand zu vermeiden.',
    items: [
      {
        title: 'Originalscheibe erhalten',
        description:
          'Wenn eine Reparatur möglich ist, bleibt die werkseitige Scheibe im Fahrzeug und ein Ausbau wird vermieden.',
        icon: 'OG',
      },
      {
        title: 'Zeit sparen',
        description:
          'Viele Schäden lassen sich deutlich schneller beheben als ein kompletter Scheibentausch mit Zusatzarbeiten.',
        icon: 'ZT',
      },
      {
        title: 'Kosten im Griff behalten',
        description:
          'Mit Teilkasko ist eine Reparatur häufig ohne zusätzliche Kosten möglich, abhängig von Tarif und Schaden.',
        icon: '€€',
      },
      {
        title: 'Sicherheit früh absichern',
        description:
          'Wir bewerten den Schaden fachlich und verhindern, dass aus einem kleinen Problem ein größerer Sicherheitsfaktor wird.',
        icon: 'SV',
      },
    ],
    stats: [],
  },
  {
    id: 'zahlen',
    type: 'stats',
    eyebrow: 'Zahlen und Signale',
    headline: 'Lokal, spezialisiert und auf Autoglas fokussiert.',
    subheadline:
      'Autoglas Pro24 verbindet Werkstatt-Kompetenz mit einer klaren Empfehlung: reparieren, wenn es sinnvoll ist. Tauschen, wenn es nötig ist.',
    body:
      'So entsteht eine Landingpage, die nicht nur gut aussieht, sondern Vertrauen aufbaut, Rückfragen reduziert und die Kontaktaufnahme leichter macht.',
    items: [
      {
        title: 'Klare Empfehlung',
        description: 'Keine pauschale Austausch-Empfehlung, sondern eine echte Schadensprüfung.',
        icon: '01',
      },
      {
        title: 'Moderne Technik',
        description: 'Reparatur, Austausch und Sensorik werden mit aktuellem Equipment begleitet.',
        icon: '02',
      },
      {
        title: 'Kurze Wege',
        description: 'Standort Oberhausen, schnelle Erreichbarkeit und direkte Kommunikation.',
        icon: '03',
      },
    ],
    stats: [
      {
        value: '1.200+',
        label: 'reparierte Frontscheiben laut offizieller Website',
      },
      {
        value: '0 EUR*',
        label: 'häufige Reparaturkosten mit Teilkasko',
        note: '*abhängig von Versicherung und Schadensbild',
      },
      {
        value: 'ADAS',
        label: 'Kalibrierung für moderne Fahrassistenzsysteme',
      },
      {
        value: 'OB',
        label: 'Werkstatt- und Servicefokus in Oberhausen',
      },
    ],
  },
  {
    id: 'entscheidung',
    type: 'case-study',
    eyebrow: 'Typischer Fall',
    headline: 'Die wichtigste Frage ist nicht schnell oder langsam, sondern reparabel oder nicht.',
    subheadline:
      'Ein guter Autoglas-Service verkauft nicht reflexartig einen Austausch, sondern prüft zunächst, was technisch zulässig und wirtschaftlich sinnvoll ist.',
    body:
      'Genau diese Logik trägt die neue Seite: Sie nimmt Unsicherheit raus, erklärt die nächsten Schritte klar und führt Besucherinnen und Besucher schnell zur Kontaktaufnahme. Das stärkt Vertrauen, senkt Absprünge und passt zur lokalen Positionierung von Autoglas Pro24.',
    items: [
      {
        title: 'Reparatur zuerst',
        description:
          'Wenn der Schaden im zulässigen Bereich liegt, hat die Erhaltung der Originalscheibe Priorität.',
        icon: 'R1',
      },
      {
        title: 'Austausch nur wenn nötig',
        description:
          'Risse, Randbeschädigungen oder sensorrelevante Bereiche machen einen Scheibentausch oft unvermeidbar.',
        icon: 'R2',
      },
      {
        title: 'Kommunikation ohne Reibung',
        description:
          'Kundinnen und Kunden sehen sofort, welche Leistung sie brauchen und wie sie den Termin anfragen können.',
        icon: 'R3',
      },
    ],
    stats: [
      {
        value: '20-30 Min.',
        label: 'für viele reparable Steinschläge',
      },
      {
        value: '1 Kontakt',
        label: 'für Einschätzung, Termin und Rückmeldung',
      },
    ],
  },
  {
    id: 'faq',
    type: 'faq',
    eyebrow: 'FAQ',
    headline: 'Häufige Fragen vor der Terminbuchung.',
    items: [
      {
        title: 'Wann ist ein Steinschlag noch reparabel?',
        description:
          'Das hängt unter anderem von Größe, Tiefe und Position des Schadens ab. Wir prüfen jeden Fall individuell und sagen ehrlich, ob eine Reparatur zulässig ist.',
        icon: '01',
      },
      {
        title: 'Übernimmt meine Teilkasko die Kosten?',
        description:
          'In vielen Fällen ja. Ob und in welcher Höhe Kosten übernommen werden, hängt vom Tarif und vom Schadensbild ab.',
        icon: '02',
      },
      {
        title: 'Muss nach einem Scheibentausch kalibriert werden?',
        description:
          'Bei vielen modernen Fahrzeugen ja. Vor allem dann, wenn Kameras oder andere Assistenzsysteme an der Frontscheibe beteiligt sind.',
        icon: '03',
      },
      {
        title: 'Wie schnell bekomme ich einen Termin?',
        description:
          'Die Seite ist jetzt klar auf schnelle Kontaktaufnahme ausgerichtet. Für die konkrete Verfügbarkeit ist die direkte Anfrage per Telefon oder WhatsApp am schnellsten.',
        icon: '04',
      },
      {
        title: 'Warum ist die Seite jetzt conversionstärker?',
        description:
          'Weil sie Einwände früher beantwortet, den Nutzen klarer priorisiert, echte Kontaktwege sichtbar macht und lokal auf Oberhausen optimiert ist.',
        icon: '05',
      },
    ],
    stats: [],
  },
  {
    id: 'kontakt',
    type: 'cta',
    eyebrow: 'Kontakt',
    headline: 'Jetzt Termin anfragen und den Schaden fachgerecht prüfen lassen.',
    subheadline:
      'Telefon, WhatsApp oder E-Mail: Autoglas Pro24 ist direkt erreichbar und gibt schnell eine erste Einschätzung zum weiteren Vorgehen.',
    body:
      'Für lokale Suchanfragen rund um Steinschlagreparatur, Scheibentausch und ADAS in Oberhausen ist die Seite jetzt deutlich klarer strukturiert und handlungsorientiert.',
    cta: {
      href: 'tel:+4920878262050',
      text: 'Jetzt anrufen',
    },
    secondaryCta: {
      href: 'https://wa.me/4915165264272',
      text: 'Per WhatsApp schreiben',
    },
    items: [
      {
        title: 'Telefon',
        description: '0208 782 620 50',
        icon: 'TEL',
        href: 'tel:+4920878262050',
      },
      {
        title: 'Mobil',
        description: '0151 652 642 72',
        icon: 'MOB',
        href: 'tel:+4915165264272',
      },
      {
        title: 'E-Mail',
        description: 'info@autoglaspro24.de',
        icon: 'MAIL',
        href: 'mailto:info@autoglaspro24.de',
      },
      {
        title: 'Adresse',
        description: 'Heinestr. 53, 46117 Oberhausen',
        icon: 'MAP',
        href: 'https://www.google.com/maps/search/?api=1&query=Heinestra%C3%9Fe+53%2C+46117+Oberhausen',
      },
    ],
    stats: [],
  },
  {
    id: 'footer',
    type: 'footer',
    headline: 'Autoglas Pro24',
    subheadline:
      'Steinschlagreparatur, Scheibentausch und ADAS-Kalibrierung in Oberhausen.',
    items: [
      {
        title: 'Leistungen',
        description: '#leistungen',
      },
      {
        title: 'Ablauf',
        description: '#ablauf',
      },
      {
        title: 'FAQ',
        description: '#faq',
      },
      {
        title: 'Kontakt',
        description: '#kontakt',
      },
      {
        title: 'Impressum',
        description: 'https://www.autoglaspro24.de/impressum/',
      },
      {
        title: 'Datenschutz',
        description: 'https://www.autoglaspro24.de/datenschutz',
      },
    ],
    stats: [],
  },
];
