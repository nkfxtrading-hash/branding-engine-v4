# Project State & Decisions

**Project:** Branding Engine  
**Initialized:** 2026-04-15  
**Current Phase:** Phase 1 (Ready to plan)  
**Owner:** Chris  

---

## Project Memory

### Context
- **Vision:** Automated branding template engine for website builder
- **Users:** Internal team (designers, brand managers)
- **Timeline:** ASAP (Weeks 1-2 MVP, Weeks 3-4 scale, Weeks 5+ advanced)
- **Integration:** Website builder's branding-engine folder
- **Workflows:** PDF/guidelines → extraction + Figma template → code export

### Existing Assets
- Website builder codebase (full-stack, TypeScript)
- Supabase instance (PostgreSQL)
- Figma workspace (to be configured with templates)
- Make.com account (for workflow orchestration)
- Netlify hosting

---

## Key Decisions Made (Locked)

### 1. Architecture Pattern: Separated Structure & Values
**Decision Date:** 2026-04-15  
**Decision:** Store brand *values* (tokens) in Supabase, template *structure* in Figma  
**Rationale:** Figma REST API is read-only (no mutations). Separation simplifies architecture.  
**Impact:** 
- Figma files remain human-editable, designers control design
- Brand automation happens externally (Supabase + Make.com)
- Scaling is simpler (token updates don't require Figma file mutations)
**Lock Status:** ✅ LOCKED (core to architecture)

---

### 2. Orchestration: Make.com (not custom queue)
**Decision Date:** 2026-04-15  
**Decision:** Use Make.com as workflow orchestrator  
**Rationale:** Already in use, mature Figma integration, reduces backend complexity  
**Impact:**
- Make.com calls Supabase API + Figma API
- Simpler to build & deploy (no custom job queue in backend)
- Trade-off: Slightly higher latency vs. native queue
**Lock Status:** ✅ LOCKED (validated by research)

---

### 3. Token Standard: W3C Design Tokens (DTCG)
**Decision Date:** 2026-04-15  
**Decision:** Use W3C Design Token format as canonical representation  
**Rationale:** Industry standard, mature tool ecosystem (Style Dictionary), future-proof  
**Impact:**
- Single source of truth for brand values
- Easy to transform to CSS, TypeScript, JSON
- Reusable across projects
**Lock Status:** ✅ LOCKED (drives all downstream work)

---

### 4. Code Generation: Template-Based (Handlebars)
**Decision Date:** 2026-04-15  
**Decision:** Use Handlebars + Style Dictionary for React component generation  
**Rationale:** Lightweight, maintainable, proven pattern  
**Impact:**
- Simple to add new components (write 1 .hbs template)
- Generated code is readable & debuggable
- Easy to customize by component
**Lock Status:** ✅ LOCKED (Phase 1 approach)

---

### 5. Manual Review Layer for Extraction
**Decision Date:** 2026-04-15  
**Decision:** Plan for manual correction of brand tokens extracted from PDFs  
**Rationale:** PDF quality varies; full automation unrealistic without ML investment  
**Impact:**
- UI includes "edit tokens" step before code generation
- Vision API does heavy lifting, human validates/corrects
- UX supports re-running extraction (refinement loop)
**Lock Status:** ✅ LOCKED (realistic MVP approach)

---

### 6. Sequential Processing (MVP)
**Decision Date:** 2026-04-15  
**Decision:** Process one template at a time in Phase 1  
**Rationale:** Simpler implementation, easier debugging, respects Figma rate limits  
**Impact:**
- Phase 1: Single template per job
- Phase 2: Upgrade to parallel (3 concurrent templates)
- Trade-off: Slower for bulk exports in Phase 1
**Lock Status:** ⚠️ PHASE-LOCKED (can upgrade in Phase 2)

---

## Pending Decisions (Need Resolution Before Phase 1 Execution)

### 1. Figma Workspace & OAuth Setup
**Question:** Which Figma team/workspace will host branding templates?  
**Options:**
- Option A: Dedicated "Branding Engine" workspace
- Option B: Existing team workspace (subfolder for templates)
**Owner:** Chris  
**Deadline:** Before Phase 1.2 starts  
**Impact:** Affects OAuth scope, file paths, team access  

**Decision:** [TBD]

---

### 2. Figma Template Structure
**Question:** How will component instances be organized for Paint Overrides?  
**Options:**
- Option A: Flat structure (all colors in one component, overrides per instance)
- Option B: Nested structure (color_primary, color_secondary as separate components)
- Option C: Figma Variables (use native token system, extract to W3C)
**Owner:** Chris + Designer  
**Deadline:** Before Phase 1.2 starts  
**Impact:** Affects Make.com scenario, code generation complexity  

**Decision:** [TBD]

---

### 3. Claude Vision API Validation
**Question:** Is Claude Vision API accurate enough for your brand PDFs?  
**Options:**
- Option A: Move forward with Vision API + manual review
- Option B: Augment with Tesseract.js + additional parsing
- Option C: Plan for 100% manual entry (no automation)
**Owner:** Chris  
**Deadline:** End of Week 1 (Phase 1.1)  
**Impact:** Determines extraction pipeline, UX complexity  

**Validation Method:** Test with 3-5 real brand PDFs, measure accuracy threshold (80%+ auto-match = proceed)

**Decision:** [TBD]

---

### 4. Component Template Priorities
**Question:** Which React components should be in Phase 1 MVP?  
**Options:**
- Option A: Buttons + Cards only (minimal, highest ROI)
- Option B: Buttons + Cards + Forms (medium scope)
- Option C: Buttons + Cards + Forms + Navigation (comprehensive)
**Owner:** Chris  
**Deadline:** Start of Phase 1.4  
**Impact:** Effort, time to delivery, perceived value  

**Decision:** [TBD] — recommend Option A for fastest iteration

---

### 5. Supabase Schema Finalization
**Question:** What metadata fields should brands table include?  
**Options:**
- Minimum: id, name, tokens (JSON), created_at, updated_at
- Extended: + brand_colors, logo_url, typography_rules, spacing_rules
- Full: Extended + extraction_source, extraction_confidence, manual_corrections
**Owner:** Chris  
**Deadline:** Start of Phase 1.1  
**Impact:** Database structure, API contracts, extraction pipeline  

**Decision:** [TBD] — recommend Extended for Phase 1

---

## Risk Register

| Risk | Probability | Impact | Mitigation | Owner |
|------|-------------|--------|-----------|-------|
| PDF extraction inaccurate (<80%) | MEDIUM | HIGH | Validate Vision API early, plan manual entry UX | Chris |
| Figma rate limit exceeded | LOW | MEDIUM | Implement request caching, sequential processing | Chris |
| Make.com webhook failures | LOW | MEDIUM | Implement polling fallback, Supabase job state | Chris |
| Figma export URL expiry (30 min) | LOW | MEDIUM | Cache exports in Supabase, regenerate on request | Chris |
| Team adoption (designers don't use) | MEDIUM | HIGH | Involve designers early (Phase 1.5), validate UX | Chris |
| Scope creep (advanced features in MVP) | MEDIUM | MEDIUM | Lock scope to Phase 1 tasks, defer Phase 2+ | Chris |

---

## Assumptions

1. **Figma is the source of truth for template structure** (not web builder HTML)
2. **Make.com is stable & available** (no major outages during MVP)
3. **Claude Vision API is available via API** (not rate-limited)
4. **Supabase can handle job queue + polling** (no custom backend queue needed)
5. **Internal team will provide feedback** on PDF extraction accuracy
6. **Figma templates can be designed** with component instances + Paint Overrides
7. **React is the primary export target** (not Vue, Angular, etc.)

---

## Quality Gates (Phase 1)

**Verification Gate (before Phase 2):**
- ✓ PDF → tokens: < 30s, 80%+ extraction accuracy
- ✓ Template → branding: < 5s end-to-end
- ✓ Generated code: Valid React, plugs into web builder
- ✓ Job status: Real-time updates, error handling
- ✓ Team adoption: 2-3 designers use successfully
- ✓ Documentation: Setup guide + API docs complete

---

## Communication & Handoff

**Stakeholders:**
- Chris (Project Owner, Implementation)
- Design Team (Internal, Figma template design)
- Web Builder Team (Integration, UI implementation)

**Sync Schedule (Proposed):**
- Weekly status: Phase progress, blockers, decisions needed
- Mid-phase: Validation (extraction accuracy, team feedback)
- End-phase: Gate verification before Phase 2

**Documentation Locations:**
- `.planning/ROADMAP.md` — phased plan
- `.planning/REQUIREMENTS.md` — detailed specs
- `.planning/research/` — domain research (Figma, MPC, brand processing)

---

## Version History

| Date | Version | Change |
|------|---------|--------|
| 2026-04-15 | v1.0 | Initial project initialization, research synthesis, requirements & roadmap |

