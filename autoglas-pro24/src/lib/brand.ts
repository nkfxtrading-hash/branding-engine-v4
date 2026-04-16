export const brand = {
  name: 'Autoglas Pro24',
  tagline: 'Steinschlag reparieren, bevor daraus ein Riss wird.',
  description:
    'Autoglas Pro24 ist Ihr Fachbetrieb in Oberhausen für Steinschlagreparatur, Scheibentausch, ADAS-Kalibrierung und schnelle Versicherungsabwicklung.',
  location: 'Oberhausen',
  colors: {
    primary: '#1d4ed8',
    secondary: '#ff7a00',
    accent: '#d7ebff',
    background: '#f4f7fb',
    surface: 'rgba(255, 255, 255, 0.8)',
    text: '#101828',
    textMuted: '#566277',
  },
  fonts: {
    heading: 'Sora',
    body: 'Manrope',
    headingWeight: '700',
    style: 'automotive-editorial',
  },
  contact: {
    mobileDisplay: '0151 652 642 72',
    mobileHref: 'tel:+4915165264272',
    phoneDisplay: '0208 782 620 50',
    phoneHref: 'tel:+4920878262050',
    whatsappHref: 'https://wa.me/4915165264272',
    email: 'info@autoglaspro24.de',
    emailHref: 'mailto:info@autoglaspro24.de',
    address: 'Heinestr. 53, 46117 Oberhausen',
    mapsHref:
      'https://www.google.com/maps/search/?api=1&query=Heinestra%C3%9Fe+53%2C+46117+Oberhausen',
    website: 'https://www.autoglaspro24.de/',
    legal: {
      impressum: 'https://www.autoglaspro24.de/impressum/',
      datenschutz: 'https://www.autoglaspro24.de/datenschutz',
    },
  },
} as const;

export type Brand = typeof brand;
