# Branding Engine - Roadmap

**Project:** Branding Engine  
**Status:** Initialized & Phased  
**Timeline:** ASAP (Weeks 1-4 MVP, Extensions TBD)  
**Owner:** Chris  

---

## Phase Summary

| Phase | Duration | Goal | Status |
|-------|----------|------|--------|
| **1. MVP Launch** | Weeks 1-2 | Single brand + template automation cycle | ← Next |
| **2. Scale & Polish** | Weeks 3-4 | Multi-template batch processing, UX refinement | Planned |
| **3. Advanced Export** | Weeks 5+ | Code generation, design system packaging | Future |

---

## Phase 1: MVP Launch (Weeks 1-2)

**Goal:** Prove end-to-end workflow: PDF → brand tokens → Figma template → code export

### Phase 1.1: Brand Extraction Pipeline
**Dependencies:** None  
**Effort:** 4-5 days  
**Requires:** Figma project decisions

**Tasks:**
1. Set up Supabase schema (brands, brand_tokens, jobs tables)
2. Implement Claude Vision API + pdfjs-dist integration for PDF parsing
3. Build W3C Design Token generator from extracted metadata
4. Create `/api/brands` endpoint (POST upload, GET retrieve)
5. Add manual correction UI (edit extracted tokens before saving)
6. Test with 2-3 real brand PDFs (validate extraction accuracy)

**Definition of Done:**
- ✓ PDF upload → brand token JSON in Supabase
- ✓ Manual token editor works (test 3 brands)
- ✓ Vision API accuracy acceptable (80%+ manual matches)

**Deliverables:**
- `.src/api/brands.ts` — brand CRUD endpoints
- `.src/components/BrandExtractor.tsx` — PDF upload + extraction UI
- `.src/components/TokenEditor.tsx` — manual correction form
- `.planning/decisions/token-schema.md` — W3C token structure

---

### Phase 1.2: Figma Template Setup
**Dependencies:** Phase 1.1  
**Effort:** 3-4 days  
**Requires:** Figma OAuth setup, template design

**Tasks:**
1. Authenticate to Figma workspace (OAuth token, environment config)
2. Design 1-2 Figma templates with component instances:
   - Button component (primary, secondary, accent variants)
   - Card component (header, body, CTA)
   - Use Paint Overrides for color/typography token application
3. Implement Figma API client (list files, read components, apply paint overrides)
4. Create `/api/templates` endpoint (GET list, structure schema)
5. Test Figma API read + export (PNG/SVG) with caching

**Definition of Done:**
- ✓ Figma OAuth connected (token refreshes work)
- ✓ 2 templates listed via API
- ✓ Paint override application works (colors change in Figma)
- ✓ Export URL cached (30-min expiry handled)

**Deliverables:**
- `Figma workspace setup doc` with template structure
- `.src/services/figmaClient.ts` — Figma API wrapper
- `.src/api/templates.ts` — template endpoints
- `Figma workspace templates` (2 starter templates)

---

### Phase 1.3: Make.com Orchestration
**Dependencies:** Phase 1.1, 1.2  
**Effort:** 3-4 days  
**Requires:** Make.com account, Figma + Supabase API keys

**Tasks:**
1. Design Make.com scenario for brand → template workflow:
   - Input: brand_id, template_id
   - Step 1: GET brand tokens from Supabase API
   - Step 2: Call Figma API to apply paint overrides
   - Step 3: Call Figma export endpoint
   - Step 4: Store job status in Supabase
   - Output: export URL
2. Implement backend job queue in Supabase (jobs table):
   - status (pending, processing, completed, failed)
   - timestamps, error logs
3. Create `/api/jobs` endpoint (POST trigger, GET status)
4. Test end-to-end: brand tokens → Figma update → export

**Definition of Done:**
- ✓ Make.com scenario executes (brand applied to Figma template)
- ✓ Async polling works (job status updates)
- ✓ Export URL returned successfully
- ✓ Error handling: failed jobs log gracefully

**Deliverables:**
- `Make.com scenario definition` (exported JSON)
- `.src/api/jobs.ts` — job management endpoints
- `.src/services/jobQueue.ts` — async polling logic
- `README: Make.com Setup` (configuration guide)

---

### Phase 1.4: Code Generation
**Dependencies:** Phase 1.1, 1.3  
**Effort:** 3-4 days  
**Requires:** Style Dictionary setup, template decisions

**Tasks:**
1. Set up Style Dictionary to transform W3C tokens → CSS variables
2. Create Handlebars component templates (React):
   - Button.hbs (props for variant, size, disabled state)
   - Card.hbs (props for title, content, CTA)
   - Include token imports (import { colors, fonts } from tokens)
3. Implement `/api/exports/:jobId/code` endpoint:
   - Fetch job + brand tokens
   - Run Style Dictionary transform
   - Generate React components via Handlebars
   - Return as ZIP or copy-paste text
4. Test: Generated components render correctly in React sandbox

**Definition of Done:**
- ✓ Style Dictionary exports CSS variables (colors, fonts)
- ✓ Handlebars templates generate valid React JSX
- ✓ Generated components use brand tokens correctly
- ✓ Copy-paste workflow tested

**Deliverables:**
- `Style Dictionary config` (design-tokens.json schema)
- `.src/components/templates/` — Handlebars component templates
- `.src/services/codeGenerator.ts` — generation pipeline
- `.src/api/exports.ts` — code export endpoints

---

### Phase 1.5: Web Builder Integration
**Dependencies:** Phase 1.1-1.4  
**Effort:** 3-4 days  
**Requires:** Web builder component structure

**Tasks:**
1. Create "Branding Engine" tab in website builder
2. Implement UI flow:
   - Step 1: Upload brand PDF (uses BrandExtractor from 1.1)
   - Step 2: Review/edit extracted tokens (TokenEditor from 1.1)
   - Step 3: Select template (dropdown, Figma templates from 1.2)
   - Step 4: Trigger automation (button → POST /api/jobs)
   - Step 5: Status viewer (polling /api/jobs/:id)
   - Step 6: Export preview (show generated code)
   - Step 7: Copy/download code
3. Persist brand/template history (dropdown for reuse)
4. Add error notifications (failed extractions, Figma API errors, etc.)
5. Test full workflow end-to-end

**Definition of Done:**
- ✓ Branding Engine tab accessible in web builder
- ✓ All 7 steps of UI flow functional
- ✓ Status updates in real-time (polling)
- ✓ Generated code works in web builder components
- ✓ Error messages are user-friendly

**Deliverables:**
- `.src/components/BrandingEngine.tsx` — main component
- `.src/components/BrandingEngineSteps.tsx` — step-by-step wizard
- `.src/pages/brandingEngine.tsx` — page wrapper
- Figma mockup of UI flow

---

### Phase 1 Gate: Verification

Before proceeding to Phase 2, validate:

1. **Functional** 
   - PDF → tokens: < 30s, 80%+ extraction accuracy
   - Template → branding: < 5s, all tokens applied
   - Export: < 10s, code is valid React
   - Job status: real-time updates work

2. **Integration**
   - Web builder integration seamless
   - Figma + Make.com + Supabase connected
   - No API key leaks in code
   - Error handling tested

3. **User Acceptance**
   - Internal team (2-3 designers) can complete workflow
   - Generated code plugs into web builder without manual fixes
   - PDF extraction meets expectations (loop with brand samples)

4. **Documentation**
   - Setup guide for future teams
   - API documentation (endpoints, schemas)
   - Figma template structure guide

---

## Phase 2: Scale & Polish (Weeks 3-4)

**Goal:** Multi-template batch processing, enhanced extraction, UX polish

### Phase 2.1: Batch Processing
- Implement Supabase job queue for sequential → parallel scaling
- Support multi-template export in single job
- Add progress tracking (X of Y templates processed)
- Respect Figma rate limits (300 req/min)

### Phase 2.2: Enhanced Brand Extraction
- Improve PDF table detection (for color palettes, font specs)
- Logo/asset extraction & storage
- Better handling of CMYK color conversion
- Confidence scores for extracted values

### Phase 2.3: Template Library
- Expand Figma templates (forms, navigation, testimonials, etc.)
- Document template structure for adding new ones
- Template selector with previews

### Phase 2.4: Code Export Improvements
- CSS modules variant
- Export as standalone HTML
- Tailwind CSS support (optional)
- Component composition examples

### Phase 2.5: UX & Polish
- Redesign job status dashboard (cleaner visualization)
- Bulk brand upload (CSV → brands)
- Template favorites/organization
- Performance optimization (caching, lazy loading)

---

## Phase 3: Advanced Export (Weeks 5+)

**Goal:** Production-ready code generation, design system packaging

### Phase 3.1: Advanced Code Generation
- CSS-in-JS (styled-components, emotion)
- Storybook integration (auto-generate stories)
- TypeScript support (stricter types)
- Component composition & hierarchy

### Phase 3.2: Design System Package
- Publish generated design system to npm
- Version management (major.minor.patch)
- Changelog generation
- Breaking change detection

### Phase 3.3: Figma Plugin
- Round-trip sync (Figma ↔ Supabase)
- Designers edit in Figma, changes sync to brand tokens
- Live preview of generated code in Figma

### Phase 3.4: Automation & Monitoring
- Automated testing (generated components)
- Analytics (extraction accuracy, export success rate)
- Alerting (Figma rate limit warnings, API failures)
- Design system quality metrics

---

## Milestone Dependencies

```
Phase 1 (Weeks 1-2)
├─ 1.1 Brand Extraction
├─ 1.2 Figma Setup (depends on 1.1)
├─ 1.3 Make.com Orchestration (depends on 1.1, 1.2)
├─ 1.4 Code Generation (depends on 1.1, 1.3)
├─ 1.5 Web Builder Integration (depends on 1.1-1.4)
└─ Gate: Verification

Phase 2 (Weeks 3-4) [starts after Phase 1 Gate]
├─ 2.1 Batch Processing
├─ 2.2 Enhanced Extraction
├─ 2.3 Template Library
├─ 2.4 Code Export Improvements
└─ 2.5 UX Polish

Phase 3 (Weeks 5+) [starts after Phase 2]
├─ 3.1 Advanced Code Generation
├─ 3.2 Design System Package
├─ 3.3 Figma Plugin
└─ 3.4 Monitoring & Analytics
```

---

## Key Decision Points

| Decision | Timeline | Owner | Impact |
|----------|----------|-------|--------|
| Figma OAuth + workspace setup | End of Week 1 | Chris | Unblocks 1.2-1.3 |
| Figma template structure finalized | End of Week 1 | Chris + Designer | Unblocks 1.2 |
| Claude Vision accuracy threshold | End of Week 1 | Chris | Determines 1.1 scope |
| Make.com scenario tested | Mid Week 1 | Chris | Unblocks 1.3 |
| Component template format chosen (React/Vue) | Start Week 1 | Chris | Unblocks 1.4 |

---

## Success Metrics

### Phase 1 Success
- End-to-end cycle: PDF → code export < 15 seconds
- Extraction accuracy: 80%+ auto-match on 3 test PDFs
- Team adoption: 2-3 designers successfully use workflow
- Error rate: < 5% failed jobs across 10+ test runs

### Phase 2 Success
- Multi-template export: 5 templates processed in < 1 min
- Enhanced extraction: 90%+ accuracy with new improvements
- Template library: 5+ production-ready Figma templates
- Code quality: Generated components pass linting + type checks

### Phase 3 Success
- npm package published & 1 design system release
- Figma plugin functional (read/write sync working)
- Monitoring dashboard live (API health, extraction metrics)
- Team velocity: New brand onboarding < 5 minutes

---

## Next Steps

✅ **NOW:** Proceed to `/gsd-plan-phase 1` to create detailed task breakdown  
✅ **Week 1:** Execute Phase 1.1-1.3 in parallel (subphases where possible)  
✅ **Week 2:** Execute Phase 1.4-1.5, run Phase 1 Gate verification  
✅ **Week 3+:** Phase 2 & 3 based on feedback from internal team

