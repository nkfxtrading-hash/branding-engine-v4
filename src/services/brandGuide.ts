import { BrandingData, Client } from '../types/branding';
import { getSettings } from '../services/storage';

export function generateBrandGuideHTML(client: Client): string {
  const bd = client.brandingData!;
  const info = client.clientInfo;
  const settings = getSettings();
  const primaryFont = bd.typography.primary;
  const secondaryFont = bd.typography.secondary;

  const colorSwatches = bd.colors.map(c => `
    <div style="display:inline-block;text-align:center;margin:0 8px 16px;">
      <div style="width:80px;height:80px;border-radius:12px;background:${c.hex};margin-bottom:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);"></div>
      <div style="font-size:11px;font-weight:600;color:#333;text-transform:uppercase;letter-spacing:.05em;">${c.name}</div>
      <div style="font-size:11px;color:#666;font-family:monospace;">${c.hex}</div>
      <div style="font-size:10px;color:#999;">${c.role}</div>
    </div>
  `).join('');

  const doItems = bd.brandVoice.doList.map(d => `<li>${d}</li>`).join('');
  const dontItems = bd.brandVoice.dontList.map(d => `<li>${d}</li>`).join('');
  const taglineItems = bd.taglines.map((t, i) =>
    `<div style="padding:12px 20px;margin:8px 0;border-left:3px solid ${bd.colors[0]?.hex ?? '#6F4E7C'};background:#f9f9f9;border-radius:0 8px 8px 0;font-style:italic;color:#333;">"${t}"</div>`
  ).join('');

  const adjTags = bd.brandVoice.adjectives.map(a =>
    `<span style="display:inline-block;padding:4px 14px;border-radius:99px;border:1px solid ${bd.colors[0]?.hex ?? '#6F4E7C'};color:${bd.colors[0]?.hex ?? '#6F4E7C'};font-size:12px;font-weight:600;margin:4px;">${a}</span>`
  ).join('');

  const logoSection = client.logoImages && client.logoImages.length > 0
    ? `<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin-top:16px;">
        ${client.logoImages.map(img =>
          `<img src="${img}" style="width:140px;height:140px;object-fit:contain;border:1px solid #eee;border-radius:12px;padding:12px;background:#fff;" />`
        ).join('')}
      </div>`
    : `<div style="text-align:center;padding:32px;background:#f5f5f5;border-radius:12px;color:#aaa;font-style:italic;">Logo-Generierung via Imagen 3 API</div>`;

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Branding Guide — ${info.name}</title>
  <link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(primaryFont)}:wght@400;600;700&family=${encodeURIComponent(secondaryFont)}:wght@400;500&display=swap" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:'${secondaryFont}',sans-serif;color:#222;background:#fff;print-color-adjust:exact;}
    h1,h2,h3{font-family:'${primaryFont}',sans-serif;}
    .cover{background:linear-gradient(135deg,${bd.colors[0]?.hex ?? '#6F4E7C'},${bd.colors[1]?.hex ?? '#2C1B28'});color:#fff;padding:80px 60px;min-height:320px;display:flex;flex-direction:column;justify-content:flex-end;}
    .cover-agency{font-size:12px;letter-spacing:.15em;text-transform:uppercase;opacity:.7;margin-bottom:24px;}
    .cover-name{font-size:52px;font-weight:800;line-height:1.05;margin-bottom:8px;letter-spacing:-.02em;}
    .cover-sub{font-size:16px;opacity:.8;}
    .section{padding:48px 60px;border-bottom:1px solid #f0f0f0;}
    .section:last-child{border-bottom:none;}
    .section-label{font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:#aaa;margin-bottom:4px;font-weight:600;}
    h2{font-size:28px;font-weight:700;margin-bottom:24px;color:#111;}
    h3{font-size:16px;font-weight:600;margin-bottom:12px;color:#333;}
    .font-preview-primary{font-family:'${primaryFont}',sans-serif;font-size:36px;font-weight:700;color:#111;margin:12px 0;}
    .font-preview-secondary{font-family:'${secondaryFont}',sans-serif;font-size:18px;color:#555;margin:8px 0;}
    .do-dont{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:16px;}
    .do-list{background:#f0fef4;border:1px solid #86efac;border-radius:12px;padding:20px;}
    .dont-list{background:#fff1f0;border:1px solid #fca5a5;border-radius:12px;padding:20px;}
    ul{padding-left:18px;display:flex;flex-direction:column;gap:6px;}
    li{font-size:14px;color:#444;line-height:1.5;}
    .personality{background:#fafafa;border-radius:12px;padding:24px;font-size:15px;line-height:1.7;color:#444;font-style:italic;margin-top:16px;}
    .footer{background:#111;color:#fff;padding:32px 60px;text-align:center;font-size:12px;opacity:1;}
    .footer span{opacity:.5;}
    @media print{.section{page-break-inside:avoid;}}
  </style>
</head>
<body>

<div class="cover">
  <div class="cover-agency">Branding Guide — Erstellt von ${settings.agencyName}</div>
  <div class="cover-name">${info.name}</div>
  <div class="cover-sub">${info.industry} · ${new Date(client.createdAt).toLocaleDateString('de-DE', { year:'numeric', month:'long', day:'numeric' })}</div>
</div>

<div class="section">
  <div class="section-label">01 — Logo</div>
  <h2>Logo-Varianten</h2>
  <p style="color:#666;margin-bottom:16px;font-size:14px;">KI-generierte Logo-Konzepte basierend auf dem Branding-Profil</p>
  ${logoSection}
</div>

<div class="section">
  <div class="section-label">02 — Farbpalette</div>
  <h2>Primäre Markenfarben</h2>
  <div style="margin-top:8px;">${colorSwatches}</div>
</div>

<div class="section">
  <div class="section-label">03 — Typografie</div>
  <h2>Schriftfamilien</h2>
  <div style="margin-bottom:24px;">
    <div class="section-label" style="margin-bottom:8px">Primär — Headlines &amp; Titel</div>
    <div class="font-preview-primary">${primaryFont}</div>
    <div style="font-family:'${primaryFont}',sans-serif;color:#666;font-size:13px;">${primaryFont} · Für Überschriften, Display-Text, Markennamen</div>
  </div>
  <div>
    <div class="section-label" style="margin-bottom:8px">Sekundär — Fließtext &amp; UI</div>
    <div class="font-preview-secondary">${secondaryFont} — The quick brown fox jumps over the lazy dog</div>
    <div style="font-family:'${secondaryFont}',sans-serif;color:#666;font-size:13px;">${secondaryFont} · Für Fließtext, Untertitel, Interface-Elemente</div>
  </div>
  <p style="margin-top:20px;background:#fafafa;border-radius:8px;padding:16px;font-size:13px;color:#555;font-style:italic;">${bd.typography.reasoning}</p>
</div>

<div class="section">
  <div class="section-label">04 — Brand Voice</div>
  <h2>Markensprache &amp; Tonalität</h2>
  <div style="margin-bottom:16px;">${adjTags}</div>
  <p style="font-size:15px;color:#444;line-height:1.7;margin-bottom:24px;">${bd.brandVoice.tone}</p>
  <div class="do-dont">
    <div class="do-list">
      <h3 style="color:#16a34a;margin-bottom:12px;">✓ Do's</h3>
      <ul>${doItems}</ul>
    </div>
    <div class="dont-list">
      <h3 style="color:#dc2626;margin-bottom:12px;">✗ Don'ts</h3>
      <ul>${dontItems}</ul>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-label">05 — Slogans &amp; Taglines</div>
  <h2>Tagline-Optionen</h2>
  ${taglineItems}
</div>

<div class="section">
  <div class="section-label">06 — Markenpersönlichkeit</div>
  <h2>Brand Personality</h2>
  <div class="personality">"${bd.brandPersonality}"</div>
</div>

<div class="section">
  <div class="section-label">07 — Social Media Formate</div>
  <h2>Standard-Bildformate</h2>
  <table style="width:100%;border-collapse:collapse;font-size:13px;">
    <thead><tr style="background:#fafafa;"><th style="text-align:left;padding:10px;border-bottom:1px solid #eee;">Format</th><th style="text-align:left;padding:10px;border-bottom:1px solid #eee;">Plattform</th><th style="padding:10px;border-bottom:1px solid #eee;text-align:right;">Pixel</th></tr></thead>
    <tbody>
      ${[
        ['Post Quadratisch', 'Instagram, Facebook', '1080 × 1080'],
        ['Story / Reel', 'Instagram, TikTok', '1080 × 1920'],
        ['Cover', 'Facebook', '851 × 315'],
        ['Banner', 'LinkedIn', '1584 × 396'],
        ['Thumbnail', 'YouTube', '1280 × 720'],
        ['Post Landscape', 'LinkedIn, Twitter/X', '1200 × 628'],
      ].map(([f, p, px]) => `<tr><td style="padding:10px;border-bottom:1px solid #f5f5f5;font-weight:500;">${f}</td><td style="padding:10px;border-bottom:1px solid #f5f5f5;color:#777;">${p}</td><td style="padding:10px;border-bottom:1px solid #f5f5f5;text-align:right;font-family:monospace;color:#555;">${px}</td></tr>`).join('')}
    </tbody>
  </table>
</div>

<div class="footer">
  <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${settings.agencyName} — Branding Engine</div>
  <div><span>Erstellt am ${new Date().toLocaleDateString('de-DE')} · Powered by Google Gemini &amp; Imagen 3</span></div>
</div>

</body>
</html>`;
}

export function downloadBrandGuide(client: Client): void {
  const html = generateBrandGuideHTML(client);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `BrandGuide_${client.clientInfo.name.replace(/\s+/g, '_')}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
