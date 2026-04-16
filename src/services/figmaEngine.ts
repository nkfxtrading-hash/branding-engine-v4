/**
 * Branding Engine — Figma Automation Service
 *
 * Architecture: Make.com orchestrates Figma API (which is read-only for mutations).
 * - Frontend POSTs { branding, figmaFileKey, format } to Make.com webhook
 * - Make.com scenario reads template, applies branding as Paint Overrides,
 *   triggers export, stores result URL in Supabase figma_jobs table
 * - Frontend polls Supabase for job completion
 *
 * Fallback: If no webhook configured, runs client-side mock pipeline
 * that renders branded HTML directly (demo mode).
 */
import { supabase } from './supabase';
import { uid, now } from './storage';
import type { BrandingData } from '../types/branding';
import type {
  FigmaJob,
  FigmaJobStatus,
  FigmaJobResult,
  FigmaOutputFormat,
} from '../types/figmaEngine';

const WEBHOOK_URL = (import.meta as any).env?.VITE_MAKE_WEBHOOK_URL as string | undefined;
const POLL_INTERVAL_MS = 2000;
const POLL_MAX_ATTEMPTS = 90; // ~3 min ceiling

// ── Figma URL parsing ───────────────────────────────────────────────
/**
 * Extracts file key from a Figma URL.
 * Accepts: https://www.figma.com/{file,design}/{KEY}/...
 * Returns null on invalid input.
 */
export function parseFigmaUrl(url: string): string | null {
  if (!url) return null;
  const match = url.match(/figma\.com\/(?:file|design|proto)\/([a-zA-Z0-9]+)/);
  return match?.[1] ?? null;
}

export function isValidFigmaUrl(url: string): boolean {
  return parseFigmaUrl(url) !== null;
}

// ── Job creation & triggering ───────────────────────────────────────
export interface TriggerJobInput {
  clientId: string;
  clientName: string;
  figmaUrl: string;
  format: FigmaOutputFormat;
  branding: BrandingData;
}

export async function triggerFigmaJob(input: TriggerJobInput): Promise<FigmaJob> {
  const fileKey = parseFigmaUrl(input.figmaUrl);
  if (!fileKey) throw new Error('Ungültige Figma-URL');

  const job: FigmaJob = {
    id: uid(),
    clientId: input.clientId,
    clientName: input.clientName,
    figmaFileKey: fileKey,
    figmaUrl: input.figmaUrl,
    format: input.format,
    status: 'queued',
    branding: input.branding,
    createdAt: now(),
    updatedAt: now(),
  };

  // Persist job
  await supabase.from('figma_jobs').insert(jobToRow(job));

  // Trigger orchestration
  if (WEBHOOK_URL) {
    void fireMakeWebhook(job);
  } else {
    // Local fallback: run client-side mock and mark done
    void runLocalFallback(job);
  }

  return job;
}

async function fireMakeWebhook(job: FigmaJob): Promise<void> {
  try {
    await fetch(WEBHOOK_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: job.id,
        figmaFileKey: job.figmaFileKey,
        format: job.format,
        branding: job.branding,
        clientName: job.clientName,
      }),
    });
    await updateJobStatus(job.id, 'running');
  } catch (err: any) {
    await updateJobStatus(job.id, 'failed', undefined, err?.message || 'Webhook-Aufruf fehlgeschlagen');
  }
}

/**
 * Local fallback when no Make.com webhook is configured.
 * Generates a pure-HTML/React snippet from branding data so the
 * workflow is demo-able without Figma access.
 */
async function runLocalFallback(job: FigmaJob): Promise<void> {
  await updateJobStatus(job.id, 'running');
  await new Promise(r => setTimeout(r, 1200));

  const result = generateLocalSnippets(job.branding, job.format);
  await updateJobStatus(job.id, 'done', result);
}

function generateLocalSnippets(branding: BrandingData, format: FigmaOutputFormat): FigmaJobResult {
  const primary = branding.colors.find(c => c.role === 'primary')?.hex || '#8B5CF6';
  const accent = branding.colors.find(c => c.role === 'accent')?.hex || '#F59E0B';
  const bg = branding.colors.find(c => c.role === 'background')?.hex || '#0f0e17';
  const font = branding.typography?.primary || 'Inter';
  const tagline = branding.taglines?.[0] || 'Digitale Exzellenz';

  const html = `<section style="padding:4rem 2rem;background:linear-gradient(135deg,${bg},${primary}22);font-family:'${font}',sans-serif;color:#fff;text-align:center;border-radius:16px">
  <h1 style="font-size:3rem;font-weight:800;margin:0 0 1rem;background:linear-gradient(90deg,${primary},${accent});-webkit-background-clip:text;background-clip:text;color:transparent">${tagline}</h1>
  <p style="font-size:1.125rem;opacity:.8;max-width:560px;margin:0 auto 2rem">${branding.brandPersonality || 'Premium by design.'}</p>
  <a href="#" style="display:inline-block;padding:.9rem 2rem;background:${primary};color:#fff;border-radius:999px;text-decoration:none;font-weight:600">Jetzt starten</a>
</section>`;

  const react = `import React from 'react';

export const BrandedHero: React.FC = () => (
  <section style={{
    padding: '4rem 2rem',
    background: \`linear-gradient(135deg, ${bg}, ${primary}22)\`,
    fontFamily: "'${font}', sans-serif",
    color: '#fff',
    textAlign: 'center',
    borderRadius: 16,
  }}>
    <h1 style={{
      fontSize: '3rem',
      fontWeight: 800,
      margin: '0 0 1rem',
      background: \`linear-gradient(90deg, ${primary}, ${accent})\`,
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
    }}>
      ${tagline}
    </h1>
    <p style={{ fontSize: '1.125rem', opacity: .8, maxWidth: 560, margin: '0 auto 2rem' }}>
      ${branding.brandPersonality || 'Premium by design.'}
    </p>
    <a href="#" style={{
      display: 'inline-block',
      padding: '.9rem 2rem',
      background: '${primary}',
      color: '#fff',
      borderRadius: 999,
      textDecoration: 'none',
      fontWeight: 600,
    }}>
      Jetzt starten
    </a>
  </section>
);`;

  return {
    htmlSnippet: format === 'html' || format === 'png' ? html : undefined,
    reactSnippet: format === 'react' ? react : html,
    previewUrl: undefined,
  };
}

// ── Job persistence & polling ───────────────────────────────────────
function jobToRow(j: FigmaJob) {
  return {
    id: j.id,
    clientId: j.clientId,
    clientName: j.clientName,
    figmaFileKey: j.figmaFileKey,
    figmaUrl: j.figmaUrl,
    format: j.format,
    status: j.status,
    branding: j.branding,
    result: j.result ?? null,
    error: j.error ?? null,
    createdAt: j.createdAt,
    updatedAt: j.updatedAt,
  };
}

function rowToJob(r: any): FigmaJob {
  return {
    id: r.id,
    clientId: r.clientId,
    clientName: r.clientName,
    figmaFileKey: r.figmaFileKey,
    figmaUrl: r.figmaUrl,
    format: r.format,
    status: r.status,
    branding: r.branding,
    result: r.result ?? undefined,
    error: r.error ?? undefined,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

async function updateJobStatus(
  id: string,
  status: FigmaJobStatus,
  result?: FigmaJobResult,
  error?: string,
): Promise<void> {
  await supabase
    .from('figma_jobs')
    .update({
      status,
      result: result ?? null,
      error: error ?? null,
      updatedAt: now(),
    })
    .eq('id', id);
}

export async function getJob(id: string): Promise<FigmaJob | null> {
  const { data, error } = await supabase.from('figma_jobs').select('*').eq('id', id).single();
  if (error || !data) return null;
  return rowToJob(data);
}

export async function listJobs(clientId?: string): Promise<FigmaJob[]> {
  let q = supabase.from('figma_jobs').select('*').order('createdAt', { ascending: false });
  if (clientId) q = q.eq('clientId', clientId);
  const { data, error } = await q;
  if (error || !data) return [];
  return data.map(rowToJob);
}

/**
 * Polls job status until terminal state. Returns final job.
 * Calls onUpdate on each status change for live UI feedback.
 */
export async function pollJob(
  id: string,
  onUpdate?: (job: FigmaJob) => void,
): Promise<FigmaJob> {
  for (let i = 0; i < POLL_MAX_ATTEMPTS; i++) {
    const job = await getJob(id);
    if (!job) throw new Error('Job nicht gefunden');
    onUpdate?.(job);
    if (job.status === 'done' || job.status === 'failed') return job;
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
  }
  throw new Error('Timeout beim Warten auf Figma-Export');
}

export const isWebhookConfigured = () => Boolean(WEBHOOK_URL);
