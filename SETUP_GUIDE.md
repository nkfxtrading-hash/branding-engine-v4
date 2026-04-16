# Agency OS Setup Guide

Diese Anleitung fasst die Datenbank- und Integrationsschritte für das Projekt zusammen.

## 1. `.env.local`

Lege im Projekt eine `.env.local` mit diesen Variablen an:

```env
VITE_SUPABASE_URL=deine-supabase-projekt-url
VITE_SUPABASE_ANON_KEY=dein-supabase-anon-key
VITE_GEMINI_API_KEY=dein-gemini-key
VITE_MAKE_WEBHOOK_URL=https://hook.eu1.make.com/...
VITE_RESEND_API_KEY=dein-resend-key
```

Hinweis:
- `VITE_RESEND_API_KEY` funktioniert im aktuellen Projekt direkt im Frontend, ist aber für Produktion nicht ideal.
- Für einen echten Produktivbetrieb sollte Resend über eine sichere Server- oder Edge-Funktion angesprochen werden.

## 2. Supabase SQL

Die vorhandene Datei [`supabase_schema.sql`](C:/Users/chris/Desktop/Tim/output/branding-engine/supabase_schema.sql) kannst du direkt im Supabase SQL Editor ausführen.

Der Kerninhalt ist:

```sql
CREATE TABLE IF NOT EXISTS funnel_pipelines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "leadId" TEXT,
  "clientId" TEXT,
  "brandingJson" JSONB,
  "selectedComponents" TEXT[] DEFAULT '{}',
  "websitePages" JSONB DEFAULT '[]',
  stage TEXT NOT NULL DEFAULT 'lead',
  automations JSONB DEFAULT '[]',
  revenue NUMERIC(12,2),
  notes TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE funnel_pipelines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "funnel_pipelines_all" ON funnel_pipelines
  FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_funnel_stage ON funnel_pipelines (stage);
CREATE INDEX IF NOT EXISTS idx_funnel_lead ON funnel_pipelines ("leadId");

CREATE TABLE IF NOT EXISTS automation_logs (
  id TEXT PRIMARY KEY,
  "pipelineId" TEXT REFERENCES funnel_pipelines(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  trigger TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  subject TEXT,
  recipient TEXT,
  "scheduledAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "executedAt" TIMESTAMPTZ,
  payload JSONB DEFAULT '{}'
);

ALTER TABLE automation_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "automation_logs_all" ON automation_logs
  FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_auto_pipeline ON automation_logs ("pipelineId");
CREATE INDEX IF NOT EXISTS idx_auto_status ON automation_logs (status);

CREATE TABLE IF NOT EXISTS component_library (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  industries TEXT[] DEFAULT '{"all"}',
  "defaultContent" JSONB DEFAULT '{}',
  "sourceCode" TEXT,
  "authorId" TEXT,
  "isPublic" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE component_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "component_library_all" ON component_library
  FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS email_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  "bodyTemplate" TEXT NOT NULL,
  category TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "email_templates_all" ON email_templates
  FOR ALL USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS figma_jobs (
  id TEXT PRIMARY KEY,
  "clientId" TEXT NOT NULL,
  "clientName" TEXT NOT NULL,
  "figmaFileKey" TEXT NOT NULL,
  "figmaUrl" TEXT NOT NULL,
  format TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  branding JSONB NOT NULL,
  result JSONB,
  error TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE figma_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "figma_jobs_all" ON figma_jobs
  FOR ALL USING (true) WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_figma_jobs_client ON figma_jobs ("clientId");
CREATE INDEX IF NOT EXISTS idx_figma_jobs_status ON figma_jobs (status);
CREATE INDEX IF NOT EXISTS idx_figma_jobs_created ON figma_jobs ("createdAt" DESC);

ALTER TABLE funnel_pipelines ADD COLUMN IF NOT EXISTS "targetUrl" TEXT;
ALTER TABLE funnel_pipelines ADD COLUMN IF NOT EXISTS "auditResult" JSONB;
ALTER TABLE funnel_pipelines ADD COLUMN IF NOT EXISTS notes TEXT;

CREATE INDEX IF NOT EXISTS idx_funnel_target_url ON funnel_pipelines ("targetUrl");
```

## 3. Supabase Storage

Erstelle in Supabase Storage zusätzlich einen Bucket:

```text
uploads
```

Der aktuelle Code erwartet diesen Bucket in [`src/services/supabase.ts`](C:/Users/chris/Desktop/Tim/output/branding-engine/src/services/supabase.ts).

## 4. Resend

Der aktuelle Mail-Flow nutzt:

- `VITE_RESEND_API_KEY` aus `.env.local`
- oder alternativ den in den Einstellungen gespeicherten `resendApiKey`

Verwendet in:

- [`src/services/resendService.ts`](C:/Users/chris/Desktop/Tim/output/branding-engine/src/services/resendService.ts)
- [`src/services/automationService.ts`](C:/Users/chris/Desktop/Tim/output/branding-engine/src/services/automationService.ts)

## 5. Make / Webhook

Für Figma- oder Branding-Automation:

- `VITE_MAKE_WEBHOOK_URL` in `.env.local`
- oder Branding-/Audit-Webhook in den Einstellungen pflegen

Verwendet in:

- [`src/services/figmaEngine.ts`](C:/Users/chris/Desktop/Tim/output/branding-engine/src/services/figmaEngine.ts)
- [`src/services/webhook.ts`](C:/Users/chris/Desktop/Tim/output/branding-engine/src/services/webhook.ts)

## 6. Finaler Check

Nach dem Setup:

```powershell
npm install
npx tsc --noEmit
npm run build
```

Wenn du danach noch einen produktionsreifen Schritt willst, ist der nächste sinnvolle Umbau:

1. Resend aus dem Frontend herausziehen
2. Supabase Policies von `USING (true)` auf echte Rollen/User-Checks härten
3. Secrets nur noch serverseitig verwenden
