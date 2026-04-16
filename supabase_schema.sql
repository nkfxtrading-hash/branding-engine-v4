-- ══════════════════════════════════════════════════════════════
-- Medientrupp Agency OS — Supabase Schema Extension
-- New tables for Funnel Pipeline, Component Library, Automations
-- Run this in Supabase SQL Editor
-- ══════════════════════════════════════════════════════════════

-- ── Funnel Pipelines ────────────────────────────────────────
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

-- Enable RLS
ALTER TABLE funnel_pipelines ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all for now (authenticated users)
CREATE POLICY "funnel_pipelines_all" ON funnel_pipelines
  FOR ALL USING (true) WITH CHECK (true);

-- Index for fast stage queries
CREATE INDEX IF NOT EXISTS idx_funnel_stage ON funnel_pipelines (stage);
CREATE INDEX IF NOT EXISTS idx_funnel_lead ON funnel_pipelines ("leadId");

-- ── Automation Logs ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS automation_logs (
  id TEXT PRIMARY KEY,
  "pipelineId" TEXT REFERENCES funnel_pipelines(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'email' | 'task' | 'webhook' | 'notification'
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

-- ── Component Library (for custom user components, NOT the built-in registry) ──
CREATE TABLE IF NOT EXISTS component_library (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  industries TEXT[] DEFAULT '{"all"}',
  "defaultContent" JSONB DEFAULT '{}',
  "sourceCode" TEXT, -- Optional stored source code
  "authorId" TEXT,
  "isPublic" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE component_library ENABLE ROW LEVEL SECURITY;
CREATE POLICY "component_library_all" ON component_library
  FOR ALL USING (true) WITH CHECK (true);

-- ── Email Templates (custom overrides) ──────────────────────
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

-- ── Branding Engine — Figma Automation Jobs ─────────────────
CREATE TABLE IF NOT EXISTS figma_jobs (
  id TEXT PRIMARY KEY,
  "clientId" TEXT NOT NULL,
  "clientName" TEXT NOT NULL,
  "figmaFileKey" TEXT NOT NULL,
  "figmaUrl" TEXT NOT NULL,
  format TEXT NOT NULL,                  -- 'png' | 'svg' | 'html' | 'react'
  status TEXT NOT NULL DEFAULT 'queued', -- 'queued' | 'running' | 'done' | 'failed'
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

-- ══════════════════════════════════════════════════════════════
-- DONE — Run this in Supabase SQL Editor (supabase.com → SQL)
-- ══════════════════════════════════════════════════════════════

-- ── Creation God Migration ──────────────────────────────────
-- Add columns for SEO audit integration in pipelines
ALTER TABLE funnel_pipelines ADD COLUMN IF NOT EXISTS "targetUrl" TEXT;
ALTER TABLE funnel_pipelines ADD COLUMN IF NOT EXISTS "auditResult" JSONB;
ALTER TABLE funnel_pipelines ADD COLUMN IF NOT EXISTS notes TEXT;

-- Index for URL-based lookups
CREATE INDEX IF NOT EXISTS idx_funnel_target_url ON funnel_pipelines ("targetUrl");
