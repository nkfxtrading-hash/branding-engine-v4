/**
 * Resend Email Service
 * Transactional emails via Resend API.
 * Used for automated funnel emails (onboarding, follow-up, upsell).
 */
import { getSettings } from './storage';

const RESEND_API_URL = 'https://api.resend.com/emails';

function resolveResendApiKey(): string {
  const envKey = import.meta.env.VITE_RESEND_API_KEY?.trim();
  if (envKey) return envKey;

  const settingsKey = getSettings().resendApiKey?.trim();
  if (settingsKey) return settingsKey;

  throw new Error('Resend API Key fehlt. Hinterlege ihn in .env.local oder in den Einstellungen.');
}

export interface ResendEmailPayload {
  to: string;
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  tags?: { name: string; value: string }[];
}

export interface ResendResponse {
  id: string;
  error?: string;
}

/**
 * Send a single email via Resend.
 */
export async function sendEmail(payload: ResendEmailPayload): Promise<ResendResponse> {
  const apiKey = resolveResendApiKey();
  const from = payload.from || 'Medientrupp <noreply@medientrupp.de>';

  const response = await fetch(RESEND_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      from,
      to: [payload.to],
      subject: payload.subject,
      html: payload.html,
      reply_to: payload.replyTo,
      tags: payload.tags,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`Resend API Error (${response.status}): ${text}`);
  }

  return await response.json();
}

/**
 * Build a beautiful HTML email from branding data.
 * Uses inline styles for maximum email client compatibility.
 */
export function buildBrandedEmail(params: {
  recipientName: string;
  subject: string;
  headline: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  agencyName?: string;
}): string {
  const {
    recipientName,
    headline,
    body,
    ctaText,
    ctaUrl,
    primaryColor = '#8B5CF6',
    accentColor = '#C084FC',
    agencyName = 'Medientrupp',
  } = params;

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#0f0e17;font-family:'Inter','Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0e17;padding:40px 20px;">
<tr><td align="center">
<table width="580" cellpadding="0" cellspacing="0" style="background:#1a1625;border-radius:16px;border:1px solid rgba(255,255,255,0.06);overflow:hidden;">

<!-- Header Gradient -->
<tr><td style="height:4px;background:linear-gradient(90deg,${primaryColor},${accentColor});"></td></tr>

<!-- Logo Area -->
<tr><td style="padding:32px 40px 16px;">
  <table><tr>
    <td style="width:40px;height:40px;background:${primaryColor}20;border-radius:12px;text-align:center;vertical-align:middle;">
      <span style="font-size:18px;font-weight:800;color:${primaryColor};">MT</span>
    </td>
    <td style="padding-left:12px;">
      <div style="font-size:16px;font-weight:700;color:#fff;">${agencyName}</div>
      <div style="font-size:11px;color:rgba(255,255,255,0.4);letter-spacing:0.05em;">AGENCY OS</div>
    </td>
  </tr></table>
</td></tr>

<!-- Content -->
<tr><td style="padding:8px 40px 32px;">
  <h1 style="margin:0 0 16px;font-size:24px;font-weight:800;color:#fff;line-height:1.3;">${headline}</h1>
  <p style="margin:0 0 8px;font-size:14px;color:rgba(255,255,255,0.7);line-height:1.7;">Hallo ${recipientName},</p>
  <p style="margin:0 0 24px;font-size:14px;color:rgba(255,255,255,0.7);line-height:1.7;">${body}</p>
  ${ctaText && ctaUrl ? `
  <a href="${ctaUrl}" style="display:inline-block;background:${primaryColor};color:#fff;font-weight:700;padding:14px 32px;border-radius:12px;text-decoration:none;font-size:14px;letter-spacing:0.02em;">
    ${ctaText} →
  </a>` : ''}
</td></tr>

<!-- Footer -->
<tr><td style="padding:20px 40px;border-top:1px solid rgba(255,255,255,0.06);">
  <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.3);line-height:1.6;">
    ${agencyName} · Agency OS · Automatisiert versendet<br>
    <a href="#" style="color:${primaryColor};text-decoration:none;">Abbestellen</a>
  </p>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

/**
 * Pre-built email templates for funnel stages
 */
export const EMAIL_TEMPLATES = {
  welcome: {
    subject: 'Willkommen bei {{agency}} — Ihr Projekt startet jetzt!',
    headline: 'Willkommen an Bord! 🚀',
    body: 'Wir freuen uns, dass Sie sich für uns entschieden haben. Ihr Projekt "{{project}}" ist jetzt aktiv und unser Team arbeitet bereits an Ihrem individuellen Branding.',
    ctaText: 'Projekt ansehen',
  },
  branding_complete: {
    subject: 'Ihr Branding ist fertig — {{project}}',
    headline: 'Ihr Branding steht! 🎨',
    body: 'Großartige Neuigkeiten: Das Branding für "{{project}}" ist fertig. Ihre individuelle Farbpalette, Typografie und Brand Voice sind bereit für den nächsten Schritt — Ihre Website.',
    ctaText: 'Branding ansehen',
  },
  website_preview: {
    subject: 'Website-Preview bereit — {{project}}',
    headline: 'Ihre Website nimmt Form an 🏗️',
    body: 'Wir haben basierend auf Ihrem Branding eine erste Website zusammengestellt. Schauen Sie sich die Preview an und geben Sie uns Feedback.',
    ctaText: 'Preview öffnen',
  },
  website_live: {
    subject: '🚀 Ihre Website ist LIVE — {{project}}',
    headline: 'Herzlichen Glückwunsch! 🎉',
    body: 'Ihre Website "{{project}}" ist jetzt live und für die Welt sichtbar. Wir wünschen Ihnen maximalen Erfolg damit!',
    ctaText: 'Website besuchen',
  },
  follow_up: {
    subject: 'Wie läuft es mit Ihrer Website? — {{project}}',
    headline: 'Check-in nach dem Launch 📊',
    body: 'Es sind jetzt ein paar Tage seit dem Launch vergangen. Wie sind Ihre ersten Erfahrungen? Wir bieten auch SEO-Optimierung, Performance Marketing und Content-Erstellung an.',
    ctaText: 'Mehr erfahren',
  },
  upsell: {
    subject: 'Exklusiv: SEO & Marketing Paket — {{project}}',
    headline: 'Maximieren Sie Ihre Reichweite 📈',
    body: 'Ihre Website läuft — jetzt ist der perfekte Zeitpunkt, um mit SEO und Performance Marketing durchzustarten. Als bestehender Kunde erhalten Sie 20% Rabatt.',
    ctaText: 'Angebot ansehen',
  },
} as const;

/**
 * Send a templated email with variable substitution
 */
export async function sendTemplatedEmail(
  templateKey: keyof typeof EMAIL_TEMPLATES,
  to: string,
  recipientName: string,
  variables: Record<string, string>,
  brandColors?: { primary?: string; accent?: string },
): Promise<ResendResponse> {
  const template = EMAIL_TEMPLATES[templateKey];

  // Variable substitution
  const replace = (str: string) =>
    Object.entries(variables).reduce(
      (acc, [key, val]) => acc.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), val),
      str
    );

  const subject = replace(template.subject);
  const html = buildBrandedEmail({
    recipientName,
    subject,
    headline: replace(template.headline),
    body: replace(template.body),
    ctaText: template.ctaText,
    ctaUrl: variables.ctaUrl || '#',
    primaryColor: brandColors?.primary,
    accentColor: brandColors?.accent,
  });

  return sendEmail({ to, subject, html });
}
