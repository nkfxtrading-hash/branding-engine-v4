# Branding Engine - Requirements

**Created:** 2026-04-15  
**Status:** Scoped & Validated  
**Research Basis:** Figma API, MPC/Make.com, Brand Processing  

---

## Core Functional Requirements

### 1. Brand Guideline Input & Processing
- **FR1.1** Accept brand guidelines as PDF upload
- **FR1.2** Extract brand metadata using Claude Vision API:
  - Primary & secondary colors (RGB, hex)
  - Typography (font families, sizes, weights)
  - Logo/asset references
  - Spacing & sizing conventions
- **FR1.3** Generate W3C Design Tokens (DTCG) from extracted metadata
- **FR1.4** Support manual review & correction of extracted values
- **FR1.5** Store finalized brand tokens in Supabase (brands table)

### 2. Figma Template Management
- **FR2.1** Read Figma file structure via REST API (OAuth token)
- **FR2.2** List available templates/components in Figma workspace
- **FR2.3** Apply brand token values to template components:
  - Color overrides (primary, secondary, accent, neutral)
  - Typography overrides (font-family, size, weight)
  - Asset replacements (logos, icons)
- **FR2.4** Support component-instance based templating (Paint Overrides)
- **FR2.5** Handle Figma export (PNG/SVG) with 30-min URL caching

### 3. Template Automation via Make.com
- **FR3.1** Design Make.com scenario for template-to-branding workflow:
  - Accept brand ID + template ID input
  - Call Figma API to apply tokens
  - Trigger export task
  - Return export URL
- **FR3.2** Implement async export polling (2-5s intervals, exponential backoff)
- **FR3.3** Track automation job state in Supabase:
  - Pending, Processing, Completed, Failed
  - Timestamps, error messages
- **FR3.4** Sequential processing for MVP (upgrade to parallel in Phase 2)

### 4. Code Generation
- **FR4.1** Transform W3C Design Tokens → CSS variables using Style Dictionary
- **FR4.2** Generate React component templates (Handlebars) using extracted tokens
- **FR4.3** Support component types:
  - Buttons (primary, secondary, accent variants)
  - Forms (inputs, labels, validation states)
  - Cards (headers, bodies, CTAs)
  - Typography (headings, body, captions)
- **FR4.4** Export generated code as:
  - HTML (inline styles)
  - CSS modules
  - React TSX (with token imports)
- **FR4.5** Provide copy-paste integration into web builder

### 5. Web Builder Integration
- **FR5.1** Add "Branding Engine" tab/panel to website builder UI
- **FR5.2** Upload brand guidelines (PDF)
- **FR5.3** Select from existing Figma templates
- **FR5.4** Apply branding → view export preview
- **FR5.5** Download/copy generated code
- **FR5.6** View job status (pending/processing/done/error)
- **FR5.7** Maintain brand/template history for reuse

### 6. API Endpoints (Backend)
- **POST** `/api/brands` — Create new brand from PDF guideline
- **GET** `/api/brands/:id` — Fetch brand tokens
- **PUT** `/api/brands/:id` — Update brand tokens (manual correction)
- **GET** `/api/templates` — List Figma templates
- **POST** `/api/jobs` — Trigger branding automation (brand + template)
- **GET** `/api/jobs/:id` — Poll job status
- **GET** `/api/jobs/:id/export` — Fetch generated code export

---

## Non-Functional Requirements

### Performance
- **NFR1** Brand extraction (Vision API) completes in <30s for typical PDF
- **NFR2** Template export completes in <5s (Figma async polling)
- **NFR3** Code generation completes in <2s (Style Dictionary + Handlebars)
- **NFR4** Job polling max retries: 60 (5 min timeout, 5s intervals)

### Reliability
- **NFR5** Figma API rate limit compliance: 300 req/min per token
- **NFR6** Handle Figma export URL expiry (30-min cache)
- **NFR7** Graceful error handling for failed extractions (user notification)
- **NFR8** Supabase connection resilience (retry logic)

### Security
- **NFR9** Figma OAuth tokens stored securely (environment variables)
- **NFR10** PDF uploads scanned for malware
- **NFR11** Generated code exports sanitized (no credential leaks)
- **NFR12** RBAC: Only brand/template owners can modify

### Scalability (Future)
- **NFR13** Support 50+ templates per brand
- **NFR14** Support 100+ brands in system
- **NFR15** Parallel template processing (Phase 2+)

---

## Technical Stack (Validated)

| Layer | Technology | Justification |
|-------|-----------|---------------|
| **Brand Extraction** | Claude Vision API + pdfjs-dist | Intelligent PDF parsing + text extraction |
| **Token Format** | W3C Design Tokens (DTCG) | Industry standard, tool ecosystem mature |
| **Token Transform** | Style Dictionary (Adobe) | Proven token→CSS/JS conversion |
| **Figma Integration** | Figma REST API (OAuth) | Official, read-heavy for templates |
| **Orchestration** | Make.com workflow | Already in use, mature Figma integration |
| **Job Queue** | Supabase (PostgreSQL) + polling | Simple, existing infra, sufficient for MVP |
| **Code Generation** | Handlebars + Style Dictionary | Template-based, maintainable, lightweight |
| **Components** | React (existing web builder) | Consistent with existing stack |
| **Database** | Supabase (brands, templates, jobs) | Central state for automation |

---

## Key Design Decisions

### 1. Brand Values Storage (External, not Figma)
- **Decision:** Store extracted brand tokens in Supabase, not in Figma variables
- **Why:** Figma REST API has no mutation support; this simplifies architecture
- **Trade-off:** Figma remains source of truth for *structure*, Supabase for *values*

### 2. Orchestration via Make.com
- **Decision:** Use Make.com as workflow orchestrator (not custom backend queue)
- **Why:** Already in use, mature Figma integration, reduces backend complexity
- **Trade-off:** Make.com calls Supabase API; slightly higher latency vs. native queue

### 3. Manual Review Layer
- **Decision:** Plan for manual correction of extracted brand metadata
- **Why:** PDF quality varies; full automation unrealistic without MLOps investment
- **Trade-off:** UX includes "edit tokens" step before code generation

### 4. Sequential Processing (MVP)
- **Decision:** Process one template at a time in MVP
- **Why:** Simpler implementation, easier debugging, respects Figma rate limits
- **Trade-off:** Slower for bulk exports; upgrade to parallel in Phase 2

### 5. Component-Based Templates
- **Decision:** Use Figma component instances with Paint Overrides for templating
- **Why:** Native Figma approach, no custom mutations needed
- **Trade-off:** Requires disciplined component structure in Figma workspace

---

## Scope & Exclusions (MVP)

### In Scope (Phase 1)
- ✓ Single PDF brand guideline upload
- ✓ Color + typography extraction
- ✓ W3C token generation
- ✓ Single Figma template → branding automation
- ✓ Basic React component export
- ✓ Web builder UI integration
- ✓ Job status polling
- ✓ History/reuse tracking

### Out of Scope (Phase 2+)
- ❌ Batch multi-template processing
- ❌ Logo/image extraction and replacement
- ❌ Spacing/sizing token abstraction
- ❌ Figma plugin for round-trip sync
- ❌ Advanced code exports (CSS-in-JS, Tailwind)
- ❌ Design system npm package publishing
- ❌ WCAG contrast validation

---

## Success Criteria

- ✅ PDF brand guideline → W3C tokens in <1 min
- ✅ Brand tokens → Figma template → code export in <10 sec
- ✅ Generated React components plug-and-play into web builder
- ✅ Internal team (designers) can use without coding knowledge
- ✅ Zero hard dependencies on external APIs (fallback for outages)

---

## Dependencies & Risks

| Risk | Mitigation |
|------|-----------|
| Figma rate limits (300 req/min) | Sequential processing, caching, request deduplication |
| PDF quality variance | Manual review layer, Vision API fallback |
| Claude Vision API accuracy | Early validation with 5 real PDFs, manual correction UX |
| Make.com webhook reliability | Implement polling fallback, Supabase job state backup |
| Export URL expiry (30 min) | Cache PDFs/SVGs in Supabase, regenerate on request |

---

## Metrics & Monitoring (Phase 2+)

- Extraction accuracy (manual review rate)
- Template export success rate
- Code generation errors
- Job processing latency (p50, p99)
- Figma API rate limit utilization
- Make.com execution logs

