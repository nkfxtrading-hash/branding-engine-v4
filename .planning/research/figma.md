# Figma API & Integration Research

**Project:** Branding Engine Template Automation
**Researched:** 2026-04-15
**Overall Confidence:** MEDIUM (Knowledge cutoff February 2025, cannot verify current documentation)

**CRITICAL LIMITATION:** This research is based on training data only. External documentation verification (WebSearch, WebFetch) is disabled. Verify all findings against official Figma documentation before implementation.

---

## Executive Summary

Figma provides a comprehensive REST API suitable for branding engine automation. The platform supports OAuth authentication, design token management via Variables, component-based templating, and multiple export formats. Key capabilities for a branding engine:

- **Read access** to Figma files, components, and design tokens
- **Design Variables API** for managing brand-specific values
- **Webhook support** for listening to file changes
- **Export API** for generating assets in multiple formats
- **Plugin ecosystem** for custom automation

However, **direct file editing via API is limited**—Figma's mutation capabilities are restricted compared to read operations, which impacts "apply brand-specific edits via API" requirements. Design system integration requires component structure discipline.

---

## 1. Figma REST API & OAuth

### Authentication Methods

| Method | Use Case | Pros | Cons |
|--------|----------|------|------|
| **OAuth 2.0** | User-initiated access | Secure, scoped permissions, tokens refresh | Requires user login, more complex |
| **Personal Access Token** | Server-to-server, automation | Simple, no user interaction | Manual rotation required, not scoped to projects |
| **File Tokens** | Read-only file access | Limited scope, shareable | Read-only, no API mutations |

**Recommendation:** Use OAuth for user-facing branding engine; Personal Access Token for backend automation scripts.

### Core API Endpoints (Feb 2025 knowledge)

```
GET  /v1/me                          # Current user info
GET  /v1/teams/:team_id/projects     # List projects
GET  /v1/files/:file_key             # Get file metadata
GET  /v1/files/:file_key/nodes       # Get specific nodes/components
GET  /v1/files/:file_key/versions    # File version history
GET  /v1/files/:file_key/variables   # Get design variables (Variables API)
GET  /v1/files/:file_key/export      # Export assets
POST /v1/files/:file_key/comments    # Add comments (minimal write)
```

**Key limitation:** No direct node mutation via REST API. Components cannot be edited directly through API—only read and export.

### Rate Limiting

Figma enforces rate limits (exact limits from Feb 2025 knowledge):
- Standard tier: ~120 requests/minute
- Higher limits for teams with premium plans

**For branding engine:** Batch requests, implement caching, avoid polling frequently.

---

## 2. Design Tokens & Variables API

### Variables System (Introduced Figma 2024)

Figma's Variables API enables design token management at scale:

```json
{
  "collections": [
    {
      "id": "VariableCollection:1:abc123",
      "name": "Brand Colors",
      "variables": [
        {
          "id": "VariableAlias:1:color-primary",
          "name": "color/primary",
          "type": "COLOR",
          "values": {
            "default": { "type": "COLOR", "value": "#FF0000" },
            "dark": { "type": "COLOR", "value": "#990000" }
          }
        }
      ]
    }
  ]
}
```

### Variable Types

- **COLOR** — Brand colors, theme colors
- **NUMBER** — Spacing, sizing, border radius
- **STRING** — Font names, text values
- **BOOLEAN** — Feature flags (advanced)

### Key Capabilities for Branding Engine

✓ **Read variable values** — Extract brand values programmatically
✓ **Multi-mode support** — Different values for light/dark/brand variations
✓ **Scoped to components** — Variables can be bound to component properties
✓ **Export capabilities** — Generate JSON/CSS from variables

✗ **Cannot create variables via API** — Must be created in Figma UI
✗ **Cannot modify variable values via API** — Read-only in REST API (as of Feb 2025)

### Recommendation for Branding Engine

1. **Store template brand values as Figma Variables** in collections (colors, spacing, typography)
2. **Read via API** to extract current brand definition
3. **Generate code** (CSS variables, JS tokens, etc.) from Variable data
4. **For brand changes:** Update in Figma UI or use Figma Plugins API (can mutate)

---

## 3. Component Structure & Templating

### Component Organization Best Practices

```
Design System
├── Colors (component set with color swatches)
├── Typography
│   ├── Heading/H1
│   ├── Heading/H2
│   ├── Body/Regular
│   └── Body/Small
├── Buttons
│   ├── Button/Primary
│   ├── Button/Secondary
│   └── Button/Disabled
└── Cards
    ├── Card/Default
    └── Card/Compact
```

### Component Metadata Available via API

```json
{
  "components": {
    "comp_id_1": {
      "id": "...",
      "name": "Button/Primary",
      "description": "Main call-to-action button",
      "key": "...",
      "containing_frame": { "pageId": "...", "nodeId": "..." },
      "thumbnail_url": "...",
      "created_at": "...",
      "updated_at": "..."
    }
  }
}
```

### Component Properties & Overrides

Components support:
- **Instance overrides** — Change content, text, visibility
- **Component sets** — Variants (small/medium/large, primary/secondary)
- **Constraints** — Responsive sizing
- **Interaction triggers** — Prototypes (read-only via API)

**Limitation:** Reading override values from instances requires traversing node tree manually. No direct API for "get component instance with these overrides applied."

---

## 4. Webhooks & Change Detection

### Webhook Events Available

Figma supports webhooks for:
- `FILE_UPDATE` — Triggered when file is modified
- `FILE_DELETE` — Triggered when file is deleted
- `LIBRARY_PUBLISH` — Triggered when library is published
- `COMMENT_CREATE` — Triggered when comment is added

### Setup

```bash
# Register webhook (via API)
POST /v1/webhooks

{
  "team_id": "team_id_123",
  "event_types": ["FILE_UPDATE"],
  "passcode": "your_webhook_secret",
  "uri": "https://your-domain.com/webhooks/figma"
}
```

### Payload Example

```json
{
  "event_type": "FILE_UPDATE",
  "timestamp": 1234567890,
  "team_id": "team_123",
  "file_id": "file_key_abc",
  "version_history": [
    {
      "id": "version_1",
      "created_at": "2026-04-15T10:00:00Z",
      "creator_id": "user_id",
      "label": "Updated brand colors"
    }
  ]
}
```

### Key Insights for Branding Engine

✓ **Change detection** — Webhook can trigger updates when template changes
✓ **Library publish events** — Detect when design system is published
✗ **Granular change detection** — Webhook only tells you file changed, not what changed (must diff file to find changes)

**Recommendation:** Use FILE_UPDATE webhook to trigger your branding engine rebuild process. Fetch full file state and compare against cached version to identify changes.

---

## 5. Export & Asset Generation

### Export Formats via REST API

```
GET /v1/files/:file_key/export
```

Supported formats:
- **PNG** — Raster, supports transparency, device scaling (1x, 2x, 3x)
- **SVG** — Vector, ideal for icons and logos
- **PDF** — Print-quality, multi-page support
- **WEBP** — Modern web format (if enabled)

### Export Parameters

```json
{
  "ids": ["node_id_1", "node_id_2"],
  "format": "svg",
  "scale": 2,
  "svg_include_id": true,
  "svg_simplify_stroke": false
}
```

### Export Workflow for Branding

1. **Identify exportable nodes** — Logos, icons, color palettes
2. **Request export** — GET /export with node IDs
3. **Download assets** — Parse response for URLs
4. **Post-process** — Optimize SVG, generate responsive PNGs

**Limitation:** Export URLs are temporary (expires in ~30 minutes). Must download immediately or request again.

### Code Generation Options

Figma does NOT have a built-in REST API for code generation. Options:

| Approach | How It Works | Pros | Cons |
|----------|-------------|------|------|
| **Figma Plugins** | Custom JavaScript in Figma sandbox | Direct access to nodes, real-time | Limited to Figma environment |
| **Third-party tools** | Parse Figma JSON, generate code | Flexible, can generate React/Vue/CSS | Requires additional service/tool |
| **Manual templates** | Hand-craft templates, use Figma data to fill | Precise control | Labor-intensive, hard to maintain |

**Recommended approach for branding engine:**
- Use REST API to read component structure and variables
- Use custom code templates (Handlebars/Nunjucks)
- Interpolate Figma data into templates
- Example: Template + Variables → CSS module, React components, etc.

---

## 6. Design System Integration

### Figma's Design System Features

**Libraries:**
- Publish components from source file
- Teams/projects can subscribe to published libraries
- Version control for component updates
- Update notifications when library changes

**Collections:**
- Group related components/files
- Organize workspace structure
- Access control at collection level

### Binding Components to Variables

Modern Figma allows binding component properties to variables:

```
Component: Button
├── Properties:
│   ├── backgroundColor → Bound to "color/primary" variable
│   ├── padding → Bound to "spacing/medium" variable
│   └── fontFamily → Bound to "typography/body" variable
```

When variable changes in Figma UI, all bound instances update automatically.

### For Branding Engine

**Ideal workflow:**
1. **Create component library** in Figma with variables bound to properties
2. **Publish as team library**
3. **Your branding engine:**
   - Reads published components via API
   - Reads variables for brand values
   - Generates code/assets based on bindings
   - Applies brand variations without touching Figma

**Challenge:** Detecting which properties are bound to variables requires inspecting component definition carefully. The API provides the binding info, but it's nested in component metadata.

---

## 7. Automation & Integration Patterns

### Pattern 1: Template → Brand Variation

```
Figma File (Template with Variables)
    ↓
Read Variables via API
    ↓
Extract Brand Values (colors, fonts, spacing)
    ↓
Generate Code Assets (CSS, JS, etc.)
    ↓
Export Components (PNG/SVG for manual review)
```

### Pattern 2: Webhook-Triggered Pipeline

```
Designer updates Figma file
    ↓ (FILE_UPDATE webhook)
Your backend receives notification
    ↓
Fetch full file state via API
    ↓
Detect what changed (diff cached version)
    ↓
Rebuild affected brand variations
    ↓
Generate code and assets
    ↓
Notify team (email, Slack, etc.)
```

### Pattern 3: Plugin-Assisted Mutation

For scenarios requiring Figma edits (not recommended for branding engine):
- Create Figma Plugin for complex mutations
- Plugin can modify components, variables (limited scope)
- Trigger plugin via message, not REST API
- This is manual workflow, not suitable for fully automated engine

---

## 8. Existing Tools & Libraries

Based on Feb 2025 knowledge, ecosystem includes:

### Design-to-Code Tools

- **Penpot** — Open-source alternative, some code export features
- **Framer** — Web-focused, can export React components
- **Builder.io** — Visual CMS with Figma integration
- **TailwindCSS Figma plugin** — Sync Figma designs to Tailwind
- **Storybook integration** — Figma → Storybook component docs

### Figma-Specific Libraries

- **figma-api** (npm) — Node.js wrapper for Figma REST API
- **@figma/rest-client-js** — Official JavaScript client
- **figma-plugin-sdk** — For building Figma plugins (local mutations)
- **postcss-figma** — CSS generation from Figma variables

### Code Generation Approaches

- **Handlebars/EJS templates** — Populate templates with Figma data
- **GraphQL adapters** — Some tools wrap Figma JSON as GraphQL
- **Custom scripts** — Parse Figma JSON directly, generate artifacts

**Confidence note:** Library names and availability may have changed since Feb 2025. Verify current npm registry before dependencies.

---

## 9. Key Limitations & Constraints

### Hard Constraints

1. **No direct file mutation via REST API**
   - Cannot modify components, variables, text programmatically
   - Must use Figma UI or Plugins API (which is limited)
   - **Impact:** Cannot apply brand changes directly to template file

2. **Variables are read-only via REST API**
   - Can read variable values
   - Cannot create/update variables
   - **Impact:** Brand values must be managed in Figma UI or via plugins

3. **Export URLs are ephemeral**
   - Generated URLs expire in ~30 minutes
   - Must download immediately
   - **Impact:** Need robust caching and retry logic

4. **No granular change detection**
   - Webhooks don't tell you what changed, only that file changed
   - Must diff against cached state to find changes
   - **Impact:** Expensive API calls to sync on changes

### Moderate Constraints

5. **Rate limiting** — ~120 req/min for standard accounts
   - Cache aggressively
   - Batch requests where possible

6. **Component instance inspection** — No direct API to get instance with overrides
   - Must traverse node tree manually
   - Complex for large files

7. **No multi-file transactions** — Updates can only modify one file at a time
   - Cannot atomically update multiple related files
   - **Impact:** Complex cross-file workflows need manual coordination

### Workarounds

| Limitation | Workaround |
|-----------|-----------|
| No REST mutation | Use Figma Plugins API for mutations; REST API for reads/code generation |
| Variables read-only | Manage brand values in Figma; sync to external system (CMS, database) |
| Ephemeral exports | Download immediately; cache in S3/CDN; implement retry logic |
| No granular changes | Webhook triggers full file fetch + diff; implement smart caching |

---

## 10. Recommended Architecture for Branding Engine

### Phase 1: Template Reading & Code Generation

```
Figma File
├── Components (organized by category)
├── Variables (brand colors, spacing, typography)
└── Assets (logos, icons for export)
    ↓
Figma REST API (Read)
    ├── GET /files/:id → component tree
    ├── GET /files/:id/variables → brand values
    └── GET /export → logos/icons
        ↓
Code Generation Layer
    ├── Parse component structure
    ├── Extract variable bindings
    ├── Render templates (Handlebars/EJS)
    └── Generate code artifacts
        ↓
Output
├── CSS modules (design tokens)
├── React components (if applicable)
├── Design system docs
└── Brand assets (PNG/SVG)
```

### Phase 2: Change Detection & Automation

Add webhooks for CI/CD integration:

```
Figma File (edited by designer)
    ↓ (FILE_UPDATE webhook)
Webhook handler
    ├── Verify signature
    ├── Fetch full file state
    ├── Diff against cached version
    └── Identify changed components/variables
        ↓
Trigger code generation (Phase 1)
    ↓
Publish artifacts (npm, CDN, etc.)
```

### Phase 3: Brand Variation Management (Advanced)

If multiple brand variations needed (not currently possible via API):
- Store brand-specific values in external system (CMS, database)
- Use REST API to read base template
- Apply brand values in code generation (not in Figma)
- Treat Figma as single source of truth for structure, external system for values

---

## 11. Implementation Roadmap

### Quick Win (1-2 weeks)

1. Set up OAuth with Figma
2. Implement REST API client to read files/variables
3. Parse component structure
4. Create code generation templates
5. Test with sample template file

**Deliverable:** Read Figma file → Generate CSS variables + component docs

### MVP (2-4 weeks)

1. Add export functionality (logos, icons)
2. Implement multiple format generation (CSS, JS, etc.)
3. Add webhook support for change detection
4. Create dashboard to trigger builds manually

**Deliverable:** Full branding engine pipeline from Figma → exported code

### Future (Post-MVP)

1. Multi-brand support (store variations externally)
2. Component variations (light/dark modes)
3. Figma plugin for validation/sync
4. Publish generated code to npm/CDN
5. Design system documentation auto-generation

---

## 12. Sources & Confidence Assessment

| Area | Confidence | Sources |
|------|------------|---------|
| API endpoints & auth | MEDIUM | Training data (Feb 2025), cannot verify current URLs |
| Variables API | MEDIUM | Feature introduced Figma 2024, Feb 2025 knowledge cutoff |
| Export capabilities | MEDIUM | Documented in training, specific parameters may have changed |
| Webhooks | MEDIUM | Feature available Feb 2025, implementation details may vary |
| Code generation options | LOW | Third-party tools/libraries, ecosystem changes frequently |
| Figma plugins | LOW | Plugin API changes, specific capabilities may have expanded |
| Rate limits | LOW | Specific numbers may have changed since Feb 2025 |

### Critical Verification Needed

Before implementation, verify against official sources:

1. **Current API documentation:** https://www.figma.com/developers/api (URL from Feb 2025 knowledge)
2. **Variables API details:** Check if API still read-only or if write operations added
3. **Webhook event types:** Verify list of available events
4. **Export format support:** Confirm WEBP and other formats still available
5. **Rate limits:** Check current tier limits
6. **OAuth scopes:** Verify required scopes for your use case

---

## Summary: Can We Build This?

### Verdict: YES, with architectural adjustments

**What works well:**
- Reading Figma files, components, variables ✓
- Exporting assets ✓
- Triggering automation via webhooks ✓
- Generating code from template data ✓

**What requires workarounds:**
- Applying brand edits via API → Solve by managing brand values externally (CMS/database) + code generation, not direct Figma mutation
- Real-time component synchronization → Requires webhook polling + smart diffing
- Multiple brand variations → Store variations outside Figma, apply in code generation

**Critical success factors:**
1. Well-organized component library with named components
2. Brand values stored as Figma Variables (not hardcoded in components)
3. Clear naming conventions (e.g., `Button/Primary`, `Color/Primary`)
4. Robust caching to stay within rate limits
5. Template-based code generation (Handlebars/EJS)

**The core limitation:** Figma API is read-heavy by design. Don't fight it—embrace it as a source of truth for *structure and aesthetics*, manage *values* externally.

---

## Next Steps

1. **Verify API docs** against current Figma developer portal
2. **Test OAuth flow** with test Figma file
3. **Prototype variable reading** — extract colors, typography, spacing
4. **Build template engine** — Handlebars + Figma data
5. **Implement webhook handler** — Trigger code generation on file changes
6. **Design external value store** — CMS or database for brand variations

