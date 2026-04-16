/**
 * Automation Service — Funnel Stage Triggers
 * Fires automations when pipeline stage changes.
 * Integrates: Resend emails, Task creation, Webhooks, Notifications
 */
import { sendTemplatedEmail } from './resendService';
import { createTask, logActivity } from './storage';
import type { FunnelPipeline, FunnelStage, AutomationLog } from '../types/funnelTypes';

export interface AutomationContext {
  pipeline: FunnelPipeline;
  previousStage: FunnelStage;
  newStage: FunnelStage;
  recipientEmail?: string;
  recipientName?: string;
  actorName: string;
  actorId: string;
}

/**
 * Execute all automations for a stage change.
 * Returns executed automation logs.
 */
export async function executeStageAutomations(ctx: AutomationContext): Promise<AutomationLog[]> {
  const logs: AutomationLog[] = [];
  const { pipeline, newStage, recipientEmail, recipientName, actorName, actorId } = ctx;

  // ── Activity Log (always) ──
  logActivity(
    'lead_promoted', actorName, actorId,
    pipeline.name,
    `Pipeline ${pipeline.name}: ${ctx.previousStage} → ${newStage}`,
    pipeline.id, 'funnel'
  );

  // ── Stage-specific automations ──
  switch (newStage) {
    case 'discovery': {
      // Auto-Task: Discovery Call vorbereiten
      createTask({
        title: `🔍 Discovery Call: ${pipeline.name}`,
        description: `Erstgespräch vorbereiten. Tavily-Research durchführen, Pitch Deck aktualisieren.`,
        assignee: actorName,
        priority: 'high',
        status: 'backlog',
        tags: ['discovery', 'sales', 'auto'],
        linkedLeadId: pipeline.leadId,
      });

      // Auto-Email: Welcome
      if (recipientEmail && recipientName) {
        try {
          await sendTemplatedEmail('welcome', recipientEmail, recipientName, {
            agency: 'Medientrupp',
            project: pipeline.name,
            ctaUrl: '#',
          }, pipeline.brandingJson ? {
            primary: pipeline.brandingJson.colors.find(c => c.role === 'primary')?.hex,
          } : undefined);
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:discovery', 'sent', `Welcome Email an ${recipientEmail}`));
        } catch {
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:discovery', 'failed', `Email an ${recipientEmail} fehlgeschlagen`));
        }
      }
      break;
    }

    case 'branding': {
      createTask({
        title: `🎨 Branding starten: ${pipeline.name}`,
        description: `Branding Wizard durchführen. Kundenbriefing sichten, Moodboard erstellen.`,
        assignee: actorName,
        priority: 'high',
        status: 'backlog',
        tags: ['branding', 'design', 'auto'],
        linkedLeadId: pipeline.leadId,
      });
      break;
    }

    case 'components': {
      // Auto-Email: Branding fertig
      if (recipientEmail && recipientName) {
        try {
          await sendTemplatedEmail('branding_complete', recipientEmail, recipientName, {
            agency: 'Medientrupp',
            project: pipeline.name,
            ctaUrl: '#',
          }, pipeline.brandingJson ? {
            primary: pipeline.brandingJson.colors.find(c => c.role === 'primary')?.hex,
          } : undefined);
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:components', 'sent', `Branding-Complete Email`));
        } catch {
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:components', 'failed', 'Email fehlgeschlagen'));
        }
      }
      break;
    }

    case 'website': {
      createTask({
        title: `🏗️ Website bauen: ${pipeline.name}`,
        description: `Website Builder öffnen, Komponenten zusammenstellen, Preview erstellen.`,
        assignee: actorName,
        priority: 'high',
        status: 'backlog',
        tags: ['website', 'builder', 'auto'],
        linkedLeadId: pipeline.leadId,
      });
      break;
    }

    case 'launch': {
      // Auto-Email: Website Live
      if (recipientEmail && recipientName) {
        try {
          await sendTemplatedEmail('website_live', recipientEmail, recipientName, {
            agency: 'Medientrupp',
            project: pipeline.name,
            ctaUrl: '#',
          }, pipeline.brandingJson ? {
            primary: pipeline.brandingJson.colors.find(c => c.role === 'primary')?.hex,
          } : undefined);
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:launch', 'sent', 'Website-Live Email'));
        } catch {
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:launch', 'failed', 'Email fehlgeschlagen'));
        }
      }

      createTask({
        title: `🚀 Launch abgeschlossen: ${pipeline.name}`,
        description: `Website live! Übergabe-Doku an Kunden senden, Rechnung stellen.`,
        assignee: actorName,
        priority: 'medium',
        status: 'backlog',
        tags: ['launch', 'billing', 'auto'],
      });
      break;
    }

    case 'upsell': {
      // Follow-up & Upsell
      if (recipientEmail && recipientName) {
        try {
          await sendTemplatedEmail('upsell', recipientEmail, recipientName, {
            agency: 'Medientrupp',
            project: pipeline.name,
            ctaUrl: '#',
          });
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:upsell', 'sent', 'Upsell Email'));
        } catch {
          logs.push(makeLog(pipeline.id, 'email', 'stage_change:upsell', 'failed', 'Email fehlgeschlagen'));
        }
      }

      createTask({
        title: `📈 Upsell: ${pipeline.name}`,
        description: `SEO / Marketing Paket anbieten. Performance Review vorbereiten.`,
        assignee: actorName,
        priority: 'medium',
        status: 'backlog',
        tags: ['upsell', 'sales', 'auto'],
      });
      break;
    }
  }

  return logs;
}

function makeLog(
  pipelineId: string,
  type: 'email' | 'task' | 'webhook' | 'notification',
  trigger: string,
  status: 'pending' | 'sent' | 'completed' | 'failed',
  subject: string,
): AutomationLog {
  return {
    id: Math.random().toString(36).slice(2, 10),
    pipelineId,
    type,
    trigger,
    status,
    subject,
    scheduledAt: new Date().toISOString(),
    executedAt: new Date().toISOString(),
    payload: {},
  };
}
