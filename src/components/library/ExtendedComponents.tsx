import React from 'react';
import type { BrandingData } from '../../types/branding';

// Component Wrapper for basic injected styles
const wrap = (children: React.ReactNode, branding: BrandingData, bgMode: 'bg' | 'neutral' = 'bg') => {
  return (
    <section 
      style={{
        background: bgMode === 'bg' ? 'var(--background)' : 'var(--neutral)',
        color: bgMode === 'bg' ? '#ffffff' : 'var(--background)',
        fontFamily: 'var(--font-primary)'
      }}
      className="relative w-full overflow-hidden"
    >
      {children}
    </section>
  );
};

export const HeroVideo: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="min-h-[80vh] flex items-center justify-center relative px-6 py-24 text-center">
    <div className="absolute inset-0 bg-black/60 z-10" />
    <video autoPlay loop muted className="absolute inset-0 w-full h-full object-cover z-0">
      <source src="https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4" type="video/mp4" />
    </video>
    <div className="relative z-20 max-w-4xl mx-auto space-y-8">
      <span className="inline-block px-4 py-1.5 rounded-full text-sm font-bold tracking-wider" style={{ background: 'var(--primary)', color: '#fff' }}>PREMIUM ENTWICKLUNG</span>
      <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
        Next-Gen Experience
      </h1>
      <p className="text-xl text-gray-300 max-w-2xl mx-auto" style={{ fontFamily: 'var(--font-secondary)' }}>
        {branding.taglines[0]}
      </p>
      <div className="flex flex-wrap justify-center gap-4 pt-4">
        <button className="px-8 py-4 rounded-lg font-bold text-lg hover:opacity-90 transition-all shadow-xl" style={{ background: 'var(--accent)', color: '#fff' }}>Start Now</button>
        <button className="px-8 py-4 rounded-lg font-bold text-lg border-2 hover:bg-white/10 transition-all" style={{ borderColor: 'var(--secondary)', color: '#fff' }}>Learn More</button>
      </div>
    </div>
  </div>
, branding);

export const HeroSplit: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="grid md:grid-cols-2 min-h-[70vh]">
    <div className="flex flex-col justify-center p-12 lg:p-24 space-y-6" style={{ background: 'var(--background)' }}>
      <h1 className="text-5xl font-extrabold leading-tight">
        Wir bauen <span style={{ color: 'var(--primary)' }}>Erfolg</span>.
      </h1>
      <p className="text-lg opacity-80" style={{ fontFamily: 'var(--font-secondary)' }}>{branding.taglines[0]}</p>
      <div className="pt-6">
        <button className="px-8 py-4 rounded-xl font-bold shadow-lg" style={{ background: 'var(--primary)', color: '#fff' }}>Termin vereinbaren</button>
      </div>
    </div>
    <div className="bg-cover bg-center min-h-[400px]" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80)' }} />
  </div>
, branding);

export const TrustTicker: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-8 border-y border-white/10" style={{ background: 'var(--background)' }}>
    <div className="max-w-7xl mx-auto px-6 overflow-hidden">
      <p className="text-center text-sm font-semibold tracking-widest uppercase mb-6" style={{ color: 'var(--neutral)' }}>Vertraut von Top Unternehmen</p>
      <div className="flex justify-center gap-12 md:gap-24 opacity-50 grayscale flex-wrap">
        <div className="text-xl font-bold">Acme Corp</div>
        <div className="text-xl font-bold">Global Inc</div>
        <div className="text-xl font-bold">Stark Ind.</div>
        <div className="text-xl font-bold">Wayne Ent.</div>
      </div>
    </div>
  </div>
, branding);

export const BentoGridFeatures: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-7xl mx-auto">
    <div className="mb-16 text-center">
      <h2 className="text-4xl font-bold mb-4">Warum wir?</h2>
      <p className="text-lg opacity-75">{branding.taglines[0]}</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[250px]">
      <div className="md:col-span-2 p-8 rounded-3xl flex flex-col justify-end relative overflow-hidden" style={{ background: 'var(--secondary)' }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
        <div className="relative z-20">
          <h3 className="text-2xl font-bold text-white mb-2">High Performance</h3>
          <p className="text-white/80">Technik auf höchstem Niveau.</p>
        </div>
      </div>
      <div className="p-8 rounded-3xl flex flex-col justify-end" style={{ background: 'var(--neutral)' }}>
        <h3 className="text-xl font-bold text-black mb-2">24/7 Support</h3>
        <p className="text-black/70">Immer für Sie da.</p>
      </div>
      <div className="p-8 rounded-3xl flex flex-col justify-end" style={{ background: 'var(--accent)' }}>
        <h3 className="text-xl font-bold text-white mb-2">SSL Security</h3>
        <p className="text-white/80">Sicherheit zuerst.</p>
      </div>
      <div className="md:col-span-2 p-8 rounded-3xl flex flex-col justify-end border border-white/10" style={{ background: 'var(--background)' }}>
        <h3 className="text-2xl font-bold mb-2">Analytics & SEO</h3>
        <p className="opacity-70">Werde von deinen Kunden gefunden.</p>
      </div>
    </div>
  </div>
, branding);

export const MinimalistFeatures: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-5xl mx-auto">
    <div className="grid md:grid-cols-2 gap-16 items-center">
      <div>
        <h2 className="text-4xl font-bold mb-6">Reduziert auf das <span style={{ color: 'var(--primary)' }}>Verwesentliche.</span></h2>
        <ul className="space-y-6">
          {[1,2,3].map(i => (
            <li key={i} className="flex gap-4">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: 'var(--primary)', color: '#fff' }}>✓</div>
              <div>
                <h4 className="font-bold text-lg mb-1">Qualität #{i}</h4>
                <p className="opacity-70">Unsere Prozesse garantieren fehlerfreie Ergebnisse on time.</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="aspect-square rounded-full overflow-hidden border-8" style={{ borderColor: 'var(--secondary)' }}>
        <img src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80" alt="Minimal" className="w-full h-full object-cover" />
      </div>
    </div>
  </div>
, branding);

export const HoverCards: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-7xl mx-auto">
    <h2 className="text-4xl font-bold text-center mb-16">Leistungen</h2>
    <div className="grid md:grid-cols-3 gap-8">
      {['Consulting', 'Development', 'Marketing'].map((t, i) => (
        <div key={t} className="group p-8 rounded-2xl border border-white/10 hover:border-transparent transition-all cursor-pointer relative overflow-hidden h-64 flex flex-col justify-end" style={{ background: 'var(--background)' }}>
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity z-0" style={{ background: i%2===0?'var(--primary)':'var(--secondary)' }} />
          <div className="relative z-10 group-hover:translate-y-0 transition-transform">
            <h3 className="text-2xl font-bold mb-3">{t}</h3>
            <p className="opacity-70 group-hover:opacity-100">Wir bieten professionelle {t} Dienstleistungen auf höchstem Niveau an.</p>
          </div>
        </div>
      ))}
    </div>
  </div>
, branding);

export const StatCounters: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-20 px-6 border-y border-white/10" style={{ background: 'var(--background)' }}>
    <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
      <div><div className="text-5xl font-extrabold mb-2" style={{ color: 'var(--primary)' }}>500+</div><div className="font-semibold uppercase tracking-wider text-sm opacity-70">Projekte</div></div>
      <div><div className="text-5xl font-extrabold mb-2" style={{ color: 'var(--accent)' }}>99%</div><div className="font-semibold uppercase tracking-wider text-sm opacity-70">Zufriedenheit</div></div>
      <div><div className="text-5xl font-extrabold mb-2" style={{ color: 'var(--secondary)' }}>24/7</div><div className="font-semibold uppercase tracking-wider text-sm opacity-70">Support</div></div>
      <div><div className="text-5xl font-extrabold mb-2" style={{ color: 'var(--neutral)' }}>15</div><div className="font-semibold uppercase tracking-wider text-sm opacity-70">Awards</div></div>
    </div>
  </div>
, branding);

export const PricingTiers: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-7xl mx-auto">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold mb-4">Transparente Preise</h2>
      <p className="text-lg opacity-75">Keine versteckten Kosten.</p>
    </div>
    <div className="grid md:grid-cols-3 gap-8 items-center">
      <div className="p-8 rounded-3xl border border-white/10 space-y-6" style={{ background: 'var(--background)' }}>
        <h3 className="text-xl font-bold">Basic</h3>
        <div className="text-4xl font-bold">€999</div>
        <ul className="space-y-3 opacity-80 text-sm"><li>✔ 5 Pages</li><li>✔ Basic SEO</li><li>✔ Hosting 1 Jahr</li></ul>
        <button className="w-full py-3 rounded-lg border-2 font-bold hover:bg-white/5 transition-all" style={{ borderColor: 'var(--primary)' }}>Auswählen</button>
      </div>
      <div className="p-8 rounded-3xl shadow-2xl relative transform md:-translate-y-4 space-y-6 border-2" style={{ background: 'var(--primary)', borderColor: 'var(--accent)' }}>
        <div className="absolute top-0 right-8 transform -translate-y-1/2 px-4 py-1 rounded-full text-xs font-bold" style={{ background: 'var(--accent)' }}>POPULAR</div>
        <h3 className="text-xl font-bold text-white">Pro</h3>
        <div className="text-4xl font-bold text-white">€2,499</div>
        <ul className="space-y-3 text-white/90 text-sm"><li>✔ 15 Pages</li><li>✔ Advanced SEO</li><li>✔ CMS Integration</li><li>✔ Priority Support</li></ul>
        <button className="w-full py-3 rounded-lg font-bold transition-all text-black bg-white hover:bg-gray-100">Auswählen</button>
      </div>
      <div className="p-8 rounded-3xl border border-white/10 space-y-6" style={{ background: 'var(--background)' }}>
        <h3 className="text-xl font-bold">Enterprise</h3>
        <div className="text-4xl font-bold">Custom</div>
        <ul className="space-y-3 opacity-80 text-sm"><li>✔ Unlimited Pages</li><li>✔ Custom Tech Stack</li><li>✔ Dedicated Server</li></ul>
        <button className="w-full py-3 rounded-lg border-2 font-bold hover:bg-white/5 transition-all" style={{ borderColor: 'var(--primary)' }}>Kontakt</button>
      </div>
    </div>
  </div>
, branding);

export const RosterTeam: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-6xl mx-auto">
    <h2 className="text-4xl font-bold text-center mb-16">Das Team</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {[1,2,3,4].map(i => (
        <div key={i} className="text-center group cursor-pointer">
          <div className="aspect-square rounded-2xl overflow-hidden mb-4 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <img src={`https://i.pravatar.cc/300?img=${i+10}`} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" alt="Team" />
          </div>
          <h3 className="font-bold text-lg mb-1">Mitarbeiter {i}</h3>
          <p className="text-sm" style={{ color: 'var(--primary)' }}>Experte</p>
        </div>
      ))}
    </div>
  </div>
, branding);

export const WhatsAppButton: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-12 text-center" style={{ background: 'var(--background)' }}>
    <h3 className="text-2xl font-bold mb-6">Schnelle Fragen? Schreib uns auf WhatsApp!</h3>
    <a href="#" className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-lg text-white shadow-lg shadow-green-500/20 hover:-translate-y-1 transition-transform" style={{ background: '#25D366' }}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="m15.4 15.8-5.3-5.3"/></svg>
      Chat starten
    </a>
  </div>
, branding);

export const OpeningHours: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-16 px-6 max-w-4xl mx-auto flex flex-col md:flex-row gap-12 items-center">
    <div className="flex-1">
      <h2 className="text-3xl font-bold mb-4">Öffnungszeiten</h2>
      <p className="opacity-70 mb-6">Besuchen Sie uns in unserer Filiale. Wir freuen uns auf Sie.</p>
    </div>
    <div className="w-full md:w-80 rounded-2xl p-6 border border-white/10 shadow-xl" style={{ background: 'var(--secondary)' }}>
      <ul className="space-y-3 text-sm">
        <li className="flex justify-between border-b border-white/10 pb-2"><span>Montag - Freitag</span> <strong>08:00 - 18:00</strong></li>
        <li className="flex justify-between border-b border-white/10 pb-2"><span>Samstag</span> <strong>09:00 - 14:00</strong></li>
        <li className="flex justify-between text-red-400"><span>Sonntag</span> <strong>Geschlossen</strong></li>
      </ul>
    </div>
  </div>
, branding);

export const VideoTeaser: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-7xl mx-auto">
    <div className="aspect-[16/9] w-full rounded-3xl overflow-hidden relative group cursor-pointer border-2" style={{ borderColor: 'var(--primary)' }}>
      <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Video" />
      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110" style={{ background: 'var(--accent)' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </div>
      </div>
    </div>
  </div>
, branding);

export const AccordionFAQ2: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-24 px-6 max-w-3xl mx-auto">
    <h2 className="text-3xl font-bold text-center mb-10">Oft gefragt</h2>
    <div className="space-y-4">
      {[1,2,3,4].map(i => (
        <details key={i} className="group border border-white/10 rounded-xl overflow-hidden" style={{ background: 'var(--background)' }}>
          <summary className="p-5 font-bold cursor-pointer group-open:bg-white/5 transition-colors">Frage {i}?</summary>
          <div className="p-5 pt-0 opacity-70 border-t border-white/5 mt-2">Wir bieten individuelle Lösungen an, die genau auf dein Problem zugeschnitten sind.</div>
        </details>
      ))}
    </div>
  </div>
, branding);

export const ContactMap: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="w-full h-96 bg-gray-200 relative">
    <iframe width="100%" height="100%" frameBorder="0" style={{ border:0, filter: 'grayscale(1) contrast(1.2)' }} src="https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=Berlin" allowFullScreen></iframe>
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/90 text-white p-8 rounded-2xl shadow-2xl border-t-4" style={{ borderColor: 'var(--primary)', backdropFilter: 'blur(10px)' }}>
      <h3 className="text-xl font-bold mb-2">Unser Office</h3>
      <p className="opacity-80">Musterstraße 123<br/>10115 Berlin</p>
    </div>
  </div>
, branding);

export const FooterMinimal: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <footer className="py-12 border-t border-white/10" style={{ background: 'var(--background)' }}>
    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
      <div className="text-2xl font-black">{branding.taglines[0].split(' ')[0] || 'Brand'}<span style={{ color: 'var(--primary)' }}>.</span></div>
      <div className="flex gap-6 text-sm opacity-70">
        <a href="#" className="hover:text-white transition-colors">Impressum</a>
        <a href="#" className="hover:text-white transition-colors">Datenschutz</a>
        <a href="#" className="hover:text-white transition-colors">AGB</a>
      </div>
    </div>
  </footer>
, branding);

export const CTACompact: React.FC<{ branding: BrandingData }> = ({ branding }) => wrap(
  <div className="py-12 px-6">
    <div className="max-w-5xl mx-auto p-12 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left" style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))' }}>
      <div>
        <h2 className="text-3xl font-bold mb-2 text-white">Bereit durchzustarten?</h2>
        <p className="text-white/80">Kontaktiere uns noch heute.</p>
      </div>
      <button className="px-8 py-3 bg-white text-black font-bold rounded-xl shadow-xl hover:scale-105 transition-transform whitespace-nowrap">Let's go</button>
    </div>
  </div>
, branding);

export const defaultMap = {
  'hero-video': HeroVideo,
  'hero-split': HeroSplit,
  'trust-ticker': TrustTicker,
  'bento-features': BentoGridFeatures,
  'minimal-features': MinimalistFeatures,
  'hover-cards': HoverCards,
  'stat-counters': StatCounters,
  'pricing-tiers': PricingTiers,
  'roster-team': RosterTeam,
  'whatsapp-btn': WhatsAppButton,
  'opening-hours': OpeningHours,
  'video-teaser': VideoTeaser,
  'faq-two': AccordionFAQ2,
  'contact-map': ContactMap,
  'footer-minimal': FooterMinimal,
  'cta-compact': CTACompact,
};
