/**
 * Website Export Service
 * Generates complete, deployable code from builder sections + branding.
 * Two formats: Self-contained HTML (instant deploy) and React Component (dev handoff).
 */
import type { BrandingData } from '../types/branding';
import { COMPONENT_REGISTRY } from '../data/libraryRegistry';

interface ExportSection {
  componentId: string;
  order: number;
}

// ── Helper: Extract CSS variables from branding ─────────────
function brandingToCSS(b: BrandingData): string {
  const primary = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
  const secondary = b.colors.find(c => c.role === 'secondary')?.hex || '#6366f1';
  const accent = b.colors.find(c => c.role === 'accent')?.hex || '#F59E0B';
  const bg = b.colors.find(c => c.role === 'background')?.hex || '#0f0e17';
  const neutral = b.colors.find(c => c.role === 'neutral')?.hex || '#9CA3AF';

  return `
:root {
  --primary: ${primary};
  --secondary: ${secondary};
  --accent: ${accent};
  --background: ${bg};
  --neutral: ${neutral};
  --font-heading: '${b.typography.primary}', 'Inter', system-ui, sans-serif;
  --font-body: '${b.typography.secondary}', 'Inter', system-ui, sans-serif;
  --text-white: #ffffff;
  --text-muted: rgba(255,255,255,0.7);
  --text-dim: rgba(255,255,255,0.5);
  --text-faint: rgba(255,255,255,0.35);
  --glass: rgba(255,255,255,0.03);
  --glass-border: rgba(255,255,255,0.06);
  --radius: 14px;
  --radius-sm: 10px;
  --shadow-primary: 0 8px 32px ${primary}40;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  background: var(--background);
  color: var(--text-white);
  font-family: var(--font-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); }
img { max-width: 100%; display: block; }
a { color: var(--primary); text-decoration: none; }
button { cursor: pointer; font-family: var(--font-body); }
input, textarea, select { font-family: var(--font-body); }

@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

.section { width: 100%; }
.container { max-width: 1100px; margin: 0 auto; padding: 0 1.5rem; }
`;
}

// ── Component HTML generators ───────────────────────────────

const COMPONENT_HTML: Record<string, (b: BrandingData) => string> = {

  'hero-premium': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    const s = b.colors.find(c => c.role === 'secondary')?.hex || '#6366f1';
    const a = b.colors.find(c => c.role === 'accent')?.hex || '#F59E0B';
    const headline = b.taglines?.[0] || 'Digitale Exzellenz';
    return `
<!-- HERO PREMIUM -->
<section style="position:relative;width:100%;min-height:85vh;display:flex;align-items:center;padding:5rem 1.5rem;background:linear-gradient(135deg,var(--background) 0%,${p}15 50%,var(--background) 100%);overflow:hidden;">
  <div style="position:absolute;top:-20%;right:-10%;width:60%;height:60%;background:radial-gradient(circle,${p}20 0%,transparent 70%);border-radius:50%;filter:blur(80px);pointer-events:none;"></div>
  <div style="position:absolute;bottom:-15%;left:-5%;width:40%;height:40%;background:radial-gradient(circle,${s}15 0%,transparent 70%);border-radius:50%;filter:blur(60px);pointer-events:none;"></div>
  <div style="max-width:720px;position:relative;z-index:1;">
    <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:99px;background:${p}15;border:1px solid ${p}30;color:${p};font-size:0.8rem;font-weight:700;margin-bottom:1.5rem;letter-spacing:0.03em;">
      <span style="width:6px;height:6px;border-radius:50%;background:${p};animation:pulse 2s ease-in-out infinite;"></span>
      Jetzt verfügbar
    </div>
    <h1 style="font-size:clamp(2.2rem,5vw,3.8rem);font-weight:900;line-height:1.1;margin:0 0 1.25rem;letter-spacing:-0.03em;color:#fff;font-family:var(--font-heading);">
      ${headline.split('.')[0]}.
      <span style="display:block;background:linear-gradient(135deg,${p},${a});-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
        ${headline.split('.').slice(1).join('.') || 'Ohne Kompromisse.'}
      </span>
    </h1>
    <p style="font-size:clamp(1rem,2vw,1.2rem);color:rgba(255,255,255,0.7);line-height:1.7;max-width:560px;margin:0 0 2.5rem;">
      ${b.brandPersonality || 'Premium Webdesign & Branding für Ihr Unternehmen.'}
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-bottom:2.5rem;">
      <a href="#kontakt" style="display:inline-block;background:${p};color:#fff;font-weight:800;padding:16px 36px;border-radius:14px;text-decoration:none;font-size:1rem;box-shadow:0 8px 32px ${p}40;">Jetzt starten</a>
      <a href="#features" style="display:inline-block;background:rgba(255,255,255,0.06);color:#fff;font-weight:600;padding:16px 36px;border-radius:14px;border:1px solid rgba(255,255,255,0.12);text-decoration:none;font-size:1rem;backdrop-filter:blur(8px);">Mehr erfahren</a>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:1.5rem;">
      <span style="font-size:0.82rem;color:rgba(255,255,255,0.5);font-weight:600;">✓ Premium Design</span>
      <span style="font-size:0.82rem;color:rgba(255,255,255,0.5);font-weight:600;">✓ Responsive</span>
      <span style="font-size:0.82rem;color:rgba(255,255,255,0.5);font-weight:600;">✓ SEO optimiert</span>
    </div>
  </div>
</section>`;
  },

  'feature-grid': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    const features = [
      { icon: '⚡', title: 'Blitzschnell', desc: 'Ladezeiten unter 1 Sekunde durch modernste Technologie.' },
      { icon: '🎨', title: 'Premium Design', desc: 'Individuelles Branding, das Ihre Marke zum Strahlen bringt.' },
      { icon: '📱', title: 'Mobile First', desc: 'Perfekte Darstellung auf allen Geräten.' },
      { icon: '🔍', title: 'SEO Optimiert', desc: 'Gefunden werden auf Google — von Anfang an.' },
      { icon: '🔒', title: 'Sicher & Zuverlässig', desc: 'SSL, DSGVO-konform und regelmäßige Backups.' },
      { icon: '📈', title: 'Conversion-fokussiert', desc: 'Jedes Element optimiert für maximale Wirkung.' },
    ];
    return `
<!-- FEATURE GRID -->
<section id="features" style="padding:clamp(3rem,8vw,6rem) 1.5rem;background:var(--background);">
  <div style="max-width:1100px;margin:0 auto;text-align:center;">
    <h2 style="font-size:clamp(1.6rem,3.5vw,2.5rem);font-weight:800;color:#fff;margin-bottom:0.75rem;letter-spacing:-0.02em;font-family:var(--font-heading);">Was uns auszeichnet</h2>
    <p style="font-size:clamp(0.9rem,1.5vw,1.1rem);color:rgba(255,255,255,0.5);max-width:560px;margin:0 auto 3.5rem;line-height:1.7;">Alles, was Ihr digitaler Auftritt braucht — in einem Paket.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.25rem;">
      ${features.map(f => `
      <div style="padding:2rem 1.75rem;border-radius:16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);text-align:left;transition:transform 0.3s,border-color 0.3s;" onmouseover="this.style.transform='translateY(-4px)';this.style.borderColor='${p}30'" onmouseout="this.style.transform='none';this.style.borderColor='rgba(255,255,255,0.06)'">
        <div style="width:48px;height:48px;border-radius:14px;background:${p}15;border:1px solid ${p}25;display:flex;align-items:center;justify-content:center;font-size:1.4rem;margin-bottom:1.25rem;">${f.icon}</div>
        <h3 style="font-size:1.05rem;font-weight:700;color:#fff;margin-bottom:0.5rem;font-family:var(--font-heading);">${f.title}</h3>
        <p style="font-size:0.88rem;color:rgba(255,255,255,0.5);line-height:1.7;margin:0;">${f.desc}</p>
      </div>`).join('')}
    </div>
  </div>
</section>`;
  },

  'pricing-table': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    const a = b.colors.find(c => c.role === 'accent')?.hex || '#F59E0B';
    const tiers = [
      { name: 'Starter', price: '1.490', features: ['5-Seiten Website','Responsive Design','Kontaktformular','SEO Basics','1 Revision'], hl: false },
      { name: 'Professional', price: '3.490', features: ['10-Seiten Website','Custom Branding','CMS Integration','SEO Komplett','Analytics','3 Revisionen','Priority Support'], hl: true },
      { name: 'Enterprise', price: '7.990', features: ['Unbegrenzte Seiten','Full Branding Suite','API Integration','Performance Marketing','Monatliche Reports','Dedizierter PM','24/7 Support'], hl: false },
    ];
    return `
<!-- PRICING TABLE -->
<section id="pricing" style="padding:clamp(3rem,8vw,6rem) 1.5rem;background:var(--background);">
  <div style="max-width:1100px;margin:0 auto;text-align:center;">
    <h2 style="font-size:clamp(1.6rem,3.5vw,2.5rem);font-weight:800;color:#fff;margin-bottom:0.75rem;letter-spacing:-0.02em;font-family:var(--font-heading);">Transparente Preise</h2>
    <p style="font-size:clamp(0.9rem,1.5vw,1.05rem);color:rgba(255,255,255,0.5);max-width:480px;margin:0 auto 3rem;line-height:1.7;">Faire Festpreise, keine versteckten Kosten.</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.25rem;align-items:stretch;">
      ${tiers.map(t => `
      <div style="padding:2.5rem 2rem;border-radius:20px;background:${t.hl ? `linear-gradient(145deg,${p}15,rgba(255,255,255,0.04))` : 'rgba(255,255,255,0.02)'};border:1px solid ${t.hl ? p+'40' : 'rgba(255,255,255,0.06)'};position:relative;overflow:hidden;display:flex;flex-direction:column;">
        ${t.hl ? `<div style="position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,${p},${a});"></div>
        <div style="position:absolute;top:16px;right:16px;background:${p};color:#fff;font-size:0.65rem;font-weight:800;padding:4px 10px;border-radius:99px;">BELIEBT</div>` : ''}
        <div style="font-size:0.82rem;font-weight:700;color:${t.hl ? p : 'rgba(255,255,255,0.6)'};margin-bottom:0.5rem;text-transform:uppercase;letter-spacing:0.06em;">${t.name}</div>
        <div style="display:flex;align-items:baseline;gap:4px;margin-bottom:0.25rem;">
          <span style="font-size:0.95rem;color:rgba(255,255,255,0.5);">€</span>
          <span style="font-size:2.75rem;font-weight:900;color:#fff;letter-spacing:-0.03em;">${t.price}</span>
        </div>
        <div style="font-size:0.78rem;color:rgba(255,255,255,0.35);margin-bottom:2rem;">einmalig</div>
        <div style="flex:1;display:flex;flex-direction:column;gap:0.75rem;margin-bottom:2rem;text-align:left;">
          ${t.features.map(f => `<div style="display:flex;align-items:center;gap:0.6rem;font-size:0.88rem;color:rgba(255,255,255,0.7);"><span style="color:${t.hl ? p : 'rgba(255,255,255,0.3)'};font-size:0.9rem;">✓</span>${f}</div>`).join('')}
        </div>
        <a href="#kontakt" style="display:block;width:100%;padding:14px;border-radius:12px;text-align:center;font-weight:700;font-size:0.92rem;text-decoration:none;background:${t.hl ? p : 'rgba(255,255,255,0.06)'};color:${t.hl ? '#fff' : 'rgba(255,255,255,0.7)'};${t.hl ? `box-shadow:0 8px 24px ${p}30;` : ''}">${t.hl ? 'Professional wählen' : t.name + ' wählen'}</a>
      </div>`).join('')}
    </div>
  </div>
</section>`;
  },

  'testimonial-slider': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    return `
<!-- TESTIMONIALS -->
<section style="padding:clamp(3rem,8vw,6rem) 1.5rem;background:var(--background);">
  <div style="max-width:720px;margin:0 auto;text-align:center;">
    <h2 style="font-size:clamp(1.4rem,3vw,2rem);font-weight:800;color:#fff;margin-bottom:3rem;font-family:var(--font-heading);">Was unsere Kunden sagen</h2>
    <div style="position:relative;padding:2.5rem 2rem;border-radius:20px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);">
      <div style="font-size:4rem;color:${p}30;position:absolute;top:16px;left:24px;font-family:Georgia,serif;line-height:1;">"</div>
      <p style="font-size:clamp(1rem,2vw,1.2rem);color:rgba(255,255,255,0.8);line-height:1.8;font-style:italic;margin:0 0 2rem;">"Die beste Investition, die wir je in unseren digitalen Auftritt getätigt haben. Unsere Conversion Rate hat sich verdreifacht."</p>
      <div style="display:flex;align-items:center;justify-content:center;gap:0.75rem;">
        <div style="width:44px;height:44px;border-radius:50%;background:${p}20;border:2px solid ${p}30;display:flex;align-items:center;justify-content:center;font-size:1.1rem;font-weight:800;color:${p};">S</div>
        <div style="text-align:left;">
          <div style="font-weight:700;font-size:0.95rem;color:#fff;">Sarah Weber</div>
          <div style="font-size:0.78rem;color:rgba(255,255,255,0.4);">CEO, WebFlex GmbH</div>
        </div>
      </div>
    </div>
  </div>
</section>`;
  },

  'cta-banner': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    const a = b.colors.find(c => c.role === 'accent')?.hex || '#F59E0B';
    return `
<!-- CTA BANNER -->
<section style="padding:clamp(3rem,8vw,5rem) 1.5rem;background:linear-gradient(135deg,${p}18,${a}10);position:relative;overflow:hidden;">
  <div style="position:absolute;top:-50%;right:-20%;width:50%;height:200%;background:radial-gradient(circle,${p}10 0%,transparent 60%);pointer-events:none;"></div>
  <div style="max-width:800px;margin:0 auto;text-align:center;position:relative;z-index:1;">
    <h2 style="font-size:clamp(1.6rem,4vw,2.8rem);font-weight:900;color:#fff;margin-bottom:1rem;letter-spacing:-0.03em;line-height:1.15;font-family:var(--font-heading);">Bereit, Ihre digitale Präsenz zu transformieren?</h2>
    <p style="font-size:clamp(0.9rem,1.5vw,1.1rem);color:rgba(255,255,255,0.6);max-width:520px;margin:0 auto 2.5rem;line-height:1.7;">Starten Sie jetzt und erhalten Sie innerhalb von 48 Stunden ein individuelles Konzept.</p>
    <a href="#kontakt" style="display:inline-block;background:#fff;color:#000;font-weight:800;padding:18px 48px;border-radius:14px;text-decoration:none;font-size:1.05rem;box-shadow:0 12px 40px rgba(0,0,0,0.3);">Kostenloses Erstgespräch →</a>
  </div>
</section>`;
  },

  'contact-form': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    const inputStyle = `width:100%;padding:14px 16px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:0.92rem;outline:none;`;
    const labelStyle = `display:block;font-size:0.72rem;font-weight:700;color:rgba(255,255,255,0.4);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;`;
    return `
<!-- CONTACT FORM -->
<section id="kontakt" style="padding:clamp(3rem,8vw,6rem) 1.5rem;background:var(--background);">
  <div style="max-width:560px;margin:0 auto;">
    <div style="text-align:center;margin-bottom:2.5rem;">
      <h2 style="font-size:clamp(1.6rem,3.5vw,2.2rem);font-weight:800;color:#fff;margin-bottom:0.5rem;font-family:var(--font-heading);">Projekt starten</h2>
      <p style="font-size:0.95rem;color:rgba(255,255,255,0.45);line-height:1.7;">Erzählen Sie uns von Ihrer Vision. Unverbindlich und kostenlos.</p>
    </div>
    <form action="https://formsubmit.co/your@email.com" method="POST" style="padding:2.5rem 2rem;border-radius:20px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);position:relative;overflow:hidden;">
      <div style="position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,${p},transparent);"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem;">
        <div>
          <label style="${labelStyle}">Name</label>
          <input name="name" required style="${inputStyle}" placeholder="Max Mustermann" onfocus="this.style.borderColor='${p}'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'" />
        </div>
        <div>
          <label style="${labelStyle}">E-Mail</label>
          <input name="email" type="email" required style="${inputStyle}" placeholder="max@firma.de" onfocus="this.style.borderColor='${p}'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'" />
        </div>
      </div>
      <div style="margin-bottom:1rem;">
        <label style="${labelStyle}">Firma</label>
        <input name="company" style="${inputStyle}" placeholder="Muster GmbH" onfocus="this.style.borderColor='${p}'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'" />
      </div>
      <div style="margin-bottom:1.5rem;">
        <label style="${labelStyle}">Ihre Nachricht</label>
        <textarea name="message" required rows="4" style="${inputStyle}resize:vertical;min-height:100px;" placeholder="Erzählen Sie uns von Ihrem Projekt..." onfocus="this.style.borderColor='${p}'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'"></textarea>
      </div>
      <button type="submit" style="width:100%;padding:16px;background:${p};color:#fff;font-weight:800;font-size:1rem;border-radius:14px;border:none;cursor:pointer;box-shadow:0 8px 32px ${p}35;letter-spacing:0.02em;">Anfrage senden →</button>
    </form>
  </div>
</section>`;
  },

  'faq-accordion': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    const faqs = [
      { q: 'Wie lange dauert ein typisches Website-Projekt?', a: 'Je nach Umfang 2-6 Wochen. Starter in 2 Wochen, Enterprise in 4-6 Wochen.' },
      { q: 'Was kostet eine professionelle Website?', a: 'Starter ab €1.490 einmalig. Genaue Kalkulation nach kostenlosem Erstgespräch.' },
      { q: 'Kann ich meine Website selbst bearbeiten?', a: 'Ja! Benutzerfreundliches CMS inklusive — ganz ohne Programmierkenntnisse.' },
      { q: 'Ist SEO inklusive?', a: 'Absolut. Grundlegende SEO-Optimierung ist in jedem Paket enthalten.' },
      { q: 'Was passiert nach dem Launch?', a: 'Je nach Paket 3-12 Monate Support, Updates und Performance-Reports.' },
    ];
    return `
<!-- FAQ ACCORDION -->
<section style="padding:clamp(3rem,8vw,6rem) 1.5rem;background:var(--background);">
  <div style="max-width:720px;margin:0 auto;">
    <div style="text-align:center;margin-bottom:3rem;">
      <h2 style="font-size:clamp(1.6rem,3.5vw,2.2rem);font-weight:800;color:#fff;margin-bottom:0.5rem;font-family:var(--font-heading);">Häufige Fragen</h2>
      <p style="font-size:0.95rem;color:rgba(255,255,255,0.45);">Alles, was Sie wissen müssen — auf einen Blick.</p>
    </div>
    <div style="display:flex;flex-direction:column;gap:0.5rem;">
      ${faqs.map((f, i) => `
      <details ${i === 0 ? 'open' : ''} style="border-radius:14px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);overflow:hidden;">
        <summary style="padding:1.25rem 1.5rem;cursor:pointer;font-size:0.95rem;font-weight:600;color:rgba(255,255,255,0.8);list-style:none;display:flex;justify-content:space-between;align-items:center;" onclick="this.parentElement.style.background=this.parentElement.open?'rgba(255,255,255,0.02)':'rgba(255,255,255,0.03)'">
          ${f.q}
          <span style="width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;font-size:1.1rem;color:rgba(255,255,255,0.3);flex-shrink:0;transition:transform 0.3s;">+</span>
        </summary>
        <div style="padding:0 1.5rem 1.25rem;font-size:0.88rem;color:rgba(255,255,255,0.5);line-height:1.8;">
          ${f.a}
        </div>
      </details>`).join('')}
    </div>
  </div>
</section>`;
  },

  'footer-premium': (b) => {
    const p = b.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
    return `
<!-- FOOTER -->
<footer style="padding:clamp(3rem,6vw,5rem) 1.5rem 2rem;background:var(--background);border-top:1px solid rgba(255,255,255,0.06);">
  <div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:2.5rem;margin-bottom:3rem;">
    <div>
      <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:1rem;">
        <div style="width:36px;height:36px;border-radius:10px;background:${p}20;border:1px solid ${p}30;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.85rem;color:${p};">MT</div>
        <span style="font-weight:700;font-size:1.05rem;color:#fff;font-family:var(--font-heading);">Firma Name</span>
      </div>
      <p style="font-size:0.85rem;color:rgba(255,255,255,0.4);line-height:1.7;max-width:260px;">${b.taglines?.[0] || 'Premium Digital Solutions'}</p>
    </div>
    <div>
      <div style="font-size:0.72rem;font-weight:700;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:1rem;">Unternehmen</div>
      <div style="display:flex;flex-direction:column;gap:0.6rem;">
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Über uns</a>
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Team</a>
        <a href="#kontakt" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Kontakt</a>
      </div>
    </div>
    <div>
      <div style="font-size:0.72rem;font-weight:700;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:1rem;">Services</div>
      <div style="display:flex;flex-direction:column;gap:0.6rem;">
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Webdesign</a>
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Branding</a>
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">SEO</a>
      </div>
    </div>
    <div>
      <div style="font-size:0.72rem;font-weight:700;color:rgba(255,255,255,0.35);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:1rem;">Rechtliches</div>
      <div style="display:flex;flex-direction:column;gap:0.6rem;">
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Impressum</a>
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">Datenschutz</a>
        <a href="#" style="font-size:0.88rem;color:rgba(255,255,255,0.55);text-decoration:none;">AGB</a>
      </div>
    </div>
  </div>
  <div style="border-top:1px solid rgba(255,255,255,0.06);padding-top:1.5rem;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:1rem;">
    <span style="font-size:0.75rem;color:rgba(255,255,255,0.25);">© ${new Date().getFullYear()} Firma Name. Alle Rechte vorbehalten.</span>
    <span style="font-size:0.68rem;color:rgba(255,255,255,0.15);">Made with ♥ by Medientrupp</span>
  </div>
</footer>`;
  },
};


// ══════════════════════════════════════════════════════════════
// PUBLIC API
// ══════════════════════════════════════════════════════════════

/**
 * Build a complete HTML document from captured DOM innerHTML.
 * This produces a 1:1 export matching exactly what the builder shows.
 * Components use inline styles with actual hex values, so the capture is self-contained.
 */
export function buildExportFromDOM(bodyHTML: string, branding: BrandingData, clientName?: string): string {
  const title = clientName || 'Website';
  const fonts = [branding.typography.primary, branding.typography.secondary]
    .filter((v, i, a) => Boolean(v) && a.indexOf(v) === i)
    .map(f => f.replace(/\s+/g, '+'))
    .join('&family=');

  const baseCSS = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
    body {
      font-family: '${branding.typography.primary}', system-ui, -apple-system, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      line-height: 1.6;
    }
    img, video, svg { max-width: 100%; display: block; }
    a { color: inherit; text-decoration: none; }
    button { cursor: pointer; font-family: inherit; }
    ul, ol { list-style: none; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
    @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
    /* Utility */
    .container { max-width: 1100px; margin: 0 auto; padding: 0 1.5rem; }
    @media (max-width: 768px) {
      [style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
    }
  `;

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${branding.brandPersonality || 'Premium Website — ' + title}">
  <meta name="theme-color" content="${branding.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6'}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=${fonts || 'Inter'}:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
${baseCSS}
  </style>
</head>
<body>
${bodyHTML}
</body>
</html>`;
}

/**
 * Generate a complete, self-contained HTML page.
 * Can be opened directly in a browser or deployed to any static host.
 */
export function exportAsHTML(sections: ExportSection[], branding: BrandingData, clientName?: string): string {
  const title = clientName || 'Website';
  const css = brandingToCSS(branding);
  const fonts = [branding.typography.primary, branding.typography.secondary]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map(f => f.replace(/\s+/g, '+'))
    .join('&family=');

  const html = sections
    .sort((a, b) => a.order - b.order)
    .map(s => COMPONENT_HTML[s.componentId]?.(branding) || `<!-- Unknown: ${s.componentId} -->`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${branding.brandPersonality || 'Premium Website'}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=${fonts}:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>${css}</style>
</head>
<body>
${html}
</body>
</html>`;
}

/**
 * Generate branding JSON config for developer handoff.
 */
export function exportBrandingJSON(branding: BrandingData): string {
  return JSON.stringify({
    colors: Object.fromEntries(branding.colors.map(c => [c.role, c.hex])),
    typography: {
      heading: branding.typography.primary,
      body: branding.typography.secondary,
    },
    taglines: branding.taglines,
    brandVoice: branding.brandVoice,
    personality: branding.brandPersonality,
    cssVariables: {
      '--primary': branding.colors.find(c => c.role === 'primary')?.hex,
      '--secondary': branding.colors.find(c => c.role === 'secondary')?.hex,
      '--accent': branding.colors.find(c => c.role === 'accent')?.hex,
      '--background': branding.colors.find(c => c.role === 'background')?.hex,
      '--font-heading': `'${branding.typography.primary}', sans-serif`,
      '--font-body': `'${branding.typography.secondary}', sans-serif`,
    }
  }, null, 2);
}

/**
 * Download a file as blob.
 */
export function downloadFile(content: string, filename: string, type = 'text/html') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
