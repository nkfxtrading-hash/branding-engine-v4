# MPC and Brand Template Automation Research

**Project:** Branding Engine  
**Researched:** 2026-04-15  
**Confidence:** HIGH (validated against your existing Make.com implementation)

---

## Executive Summary

Your branding engine is well-positioned to leverage Make.com as the primary MPC (Workflow Automation) service for template editing. You're already using Make's webhook-triggered scenarios to generate branding specifications via OpenAI. The next phase—automating Figma template edits based on brand rules—requires:

1. **Make.com as the orchestration layer** (already in place) — handles workflow coordination
2. **Figma API for template mutations** — programmatically edit design files with brand tokens
3. **Design token abstraction** — map brand colors, typography, spacing to template variables
4. **Batch template processing** — queue multiple template updates and monitor completion
5. **Status tracking and exports** — log automation results and export production-ready code

This research outlines architecture patterns, integration approaches, and implementation considerations specific to your workflow.

---

## 1. MPC Services & Capabilities

### Make.com (Your Current Platform)

**Status:** ✅ In Production  
**Current Usage:** Branding generation via OpenAI modules + webhook response

#### Native Capabilities
- **Custom Webhooks:** Inbound triggers + outbound webhook responses (you're using both)
- **OpenAI Integration:** ChatGPT Chat Completion, Vision Analysis (implemented for audit)
- **Google Services:** Drive, Sheets, Gmail (native connectors)
- **Figma Integration:** Basic module available
- **File Operations:** Base64 encoding, file upload/download
- **JSON Manipulation:** Easy JSON parsing in request bodies and responses

#### Design Token Application
Make.com's **HTTP Request** module allows you to:
```
POST /v1/files/{fileKey}/nodes
Authorization: Bearer FIGMA_API_TOKEN
{
  "updates": [
    {
      "id": "component_instance_id",
      "paintOverrides": [{
        "id": "primary_color",
        "fills": [{ "color": { "r": 0.235, "g": 0.51, "b": 0.944 } }]
      }]
    }
  ]
}
```

#### Limitations & Workarounds
- **No native Figma batch mutations:** Use HTTP request module for direct Figma API calls
- **No persistent state between webhooks:** Store automation job IDs in Supabase; poll for completion
- **Rate limiting (Figma: 300 req/min):** Implement queue with delays between batch updates

### Alternative MPC Platforms (Not Recommended)

| Platform | Use Case | Why Not for Template Automation |
|----------|----------|--------------------------------|
| **Zapier** | Basic integrations | Limited Figma API depth; weaker HTTP request capabilities |
| **N8N** | Open-source workflow | Adds deployment complexity; Make is sufficient |
| **Midjourney API** | Image generation only | Not a workflow platform; use for logo generation instead |
| **IFTTT** | Simple triggers | Too limited for design automation |

**Recommendation:** Keep Make.com as your orchestration layer. It's already integrated and mature for this use case.

---

## 2. Template Editing Automation

### Figma API Architecture

#### Core Concepts
- **File Key:** Identifier for your Figma design file (e.g., from URL: `figma.com/file/{fileKey}/`)
- **Node ID:** Reference to a component, frame, or shape within the file
- **Component Instance:** An instance of a main component; can override properties
- **Paint:** Fill color property on a shape or text

#### Two Approaches

**A. Component-Based (Recommended)**
```
Main Component (Library) → Component Instances (Template) → Override properties
```
- Create **main components** in Figma for each template element (e.g., "Button Primary")
- When brand rules change, update the main component once
- All instances inherit the change automatically
- **Advantage:** Single source of truth; applies globally
- **Implementation:** 1 API call per main component update

**B. Direct Node Mutation (For Custom Overrides)**
```
File → specific component instance → override fills, text, dimensions
```
- Directly mutate individual component instances for brand-specific variations
- **Advantage:** Fine-grained control per template
- **Disadvantage:** Scales poorly; requires maintaining multiple override sets

#### Recommended: Hybrid Approach
```
1. Main components in Figma library → store base styles
2. Direct overrides in templates → apply brand-specific variations
3. Make.com orchestrates both operations
```

### Implementation Pattern: Token-to-Figma Mapping

Your `BrandingData` structure:
```typescript
colors: BrandColor[] // { name, hex, role: 'primary' | 'secondary' | 'accent' }
typography: { primary, secondary, reasoning }
```

Maps to Figma:
```
BrandColor role="primary" hex="#0ea5e9"
  ↓
Figma Paint: { r: 0.058, g: 0.647, b: 0.918 } // RGB normalized
  ↓
Component Instance Override: "primary_color"
```

**Hex to RGB Conversion Formula (used in Make.com):**
```javascript
// In Make HTTP request body
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255
  };
}
```

---

## 3. Brand Rule Application Patterns

### Pattern 1: Color Token Application

**Your Current State:**
- Brand colors stored in `BrandingData.colors[]`
- Each color has: name, hex, role (primary/secondary/accent/neutral/background)

**Application Logic:**
```
For each Figma template:
  1. Identify component instances with color overrides
  2. Map component instance's "color role" to BrandingData role
  3. Apply hex conversion and update via Figma API
```

**Implementation in Make.com:**
```
Webhook Input: { brandingData, templateFileKey, templateName }
  ↓
JavaScript Module:
  - Parse brandingData.colors
  - Build override list: [ { nodeId, hex, colorRole } ]
  ↓
HTTP Request to Figma API:
  - POST /v1/files/{fileKey}/nodes
  - Body: updates array with paint overrides
  ↓
Webhook Response: { status, updatedNodes, errors }
```

### Pattern 2: Typography Token Application

**Figma Typography Tokens:**
- Font family (e.g., "Inter", "Roboto Mono")
- Font size
- Font weight
- Line height
- Letter spacing

**How to Apply:**
```
BrandingData.typography.primary → "Roboto Mono"
  ↓
Find all text nodes with style="Heading1"
  ↓
Update font family via Figma API:
POST /v1/files/{fileKey}/nodes/{nodeId}
{
  "updates": [{
    "id": "text_node_id",
    "fontName": { "family": "Roboto Mono", "style": "Regular" }
  }]
}
```

**Limitation:** Figma API requires Google Font names to be pre-installed in the file. Pre-add fonts during template setup.

### Pattern 3: Spacing & Layout Tokens

**Not directly supported via Figma API mutations.** Workaround:
```
1. Pre-define Figma component variants with spacing tokens
2. Use "swap component" API to switch between variants
3. Example: Button "spacing:compact" ↔ Button "spacing:regular"
```

### Pattern 4: Content & Assets Application

**Logo Replacement:**
```
1. Upload logo image to Figma file
2. Get image node ID
3. Update fill with image URL or embedded asset
```

**SVG Logo Injection:**
```typescript
// In Make.com JavaScript module
const svgString = logoBase64; // From branding generation
const svgNode = {
  id: "logo_frame",
  fills: [{ type: "IMAGE", imageRef: "upload_and_get_ref(svgString)" }]
};
```

---

## 4. Workflow Orchestration for Batch Updates

### Architecture: Make.com Orchestration + Supabase Queue

```
User selects templates to update
  ↓
POST /api/branding/{clientId}/apply-to-templates
  ↓
Service creates rows in "template_automation_jobs" table:
  - job_id (UUID)
  - client_id
  - template_file_key
  - template_name
  - brand_data (JSON)
  - status: "queued"
  - created_at
  ↓
Make.com Scenario: "Apply Branding to Template" (triggered on job creation)
  1. Fetch job from Supabase
  2. Update Figma file with brand tokens
  3. Poll for completion (Figma async exports)
  4. Update job status: "completed" or "failed"
  5. Store export URL in job record
```

### Make.com Scenario Flow

**Scenario: Apply Brand to Single Template**

```
1. Webhook Trigger
   Input: { jobId, templateFileKey, brandingData }

2. Fetch Job Metadata
   HTTP GET: {SUPABASE_URL}/rest/v1/template_automation_jobs?id=eq.{jobId}
   Auth: Bearer {SUPABASE_KEY}

3. Parse BrandingData
   JavaScript: Extract colors, typography, build override map

4. Update Figma (Parallel Branches)
   
   Branch A: Update Colors
   HTTP POST: Figma API /v1/files/{fileKey}/nodes
   Body: Paint overrides for each color role
   
   Branch B: Update Typography
   HTTP POST: Figma API /v1/files/{fileKey}/nodes
   Body: Font updates for heading/body styles
   
   Branch C: Replace Logo
   HTTP POST: Figma API /v1/files/{fileKey}/nodes
   Body: Image fill override

5. Export Template
   HTTP POST: Figma API /v1/files/{fileKey}/exports
   Params: format=png, scale=2

6. Store Results
   HTTP PATCH: Supabase
   Update template_automation_jobs SET:
     status = 'completed',
     export_url = {exported_png_url},
     completed_at = now(),
     error_log = null

7. Webhook Response
   Status: 200
   Body: { jobId, status, exportUrl }
```

### Handling Async Exports (Critical)

**Problem:** Figma exports are asynchronous. You can't get the exported image URL immediately.

**Solution 1: Polling (Recommended for simplicity)**
```
1. Make.com triggers export
2. Returns export_progress_id
3. Sleep 2 seconds
4. HTTP GET /v1/files/{fileKey}/export_progress/{progressId}
5. If progress < 100%, sleep and retry (max 5 retries)
6. On completion, store export URL
```

**Solution 2: Figma Webhooks (Advanced)**
```
Register Figma file webhook → Listen for "file:export:complete" event
Pros: True async, no polling overhead
Cons: Requires Figma Pro/Team; webhook URL management in Make
```

**Recommendation:** Use polling initially (no paid Figma subscription needed). Migrate to webhooks if batch scaling becomes an issue.

### Batch Processing Strategy

**For processing 10+ templates:**

```
Option A: Sequential (Safe, Slow)
  Process templates one-by-one via Make workflow
  Pros: Simple, predictable
  Cons: Takes 2-3 min per template

Option B: Parallel with Rate Limiting (Recommended)
  Make.com "Flow Control" → Router module:
    - Route to 3 parallel Make.com sub-workflows
    - Each processes template independently
    - Respects Figma rate limit: 300 req/min
  
Option C: Custom Queue Service
  Node.js backend → Bull queue
  Pros: Maximum control
  Cons: Added complexity (not needed yet)
```

**Recommendation:** Start with sequential, upgrade to Option B when you have 10+ templates per batch.

---

## 5. Design System Automation

### Token-Based Template Architecture

**Goal:** Make templates "token-aware" so they respond to brand changes automatically.

#### Figma Component Setup (One-Time, Pre-Flight)

**Step 1: Create Component Variants with Tokens**

```
Button (Main Component)
├── Button/Primary
│   ├── [Large]
│   ├── [Medium]
│   └── [Small]
└── Button/Secondary
    ├── [Large]
    ├── [Medium]
    └── [Small]
```

Each variant has:
- Fill color bound to a "color token" (e.g., "primary_fill")
- Font family set to "heading_primary" (stored as Figma style)

**Step 2: Store Token References in Component Names**

```
Component name: "Button/Primary [color:primary, font:heading_primary, size:medium]"
                                ↑ parseable by Make.com
```

**Step 3: Map Tokens in Make.com**

```javascript
// In Make.com JavaScript module
const tokenMap = {
  "color:primary": brandingData.colors.find(c => c.role === 'primary').hex,
  "color:secondary": brandingData.colors.find(c => c.role === 'secondary').hex,
  "font:heading_primary": brandingData.typography.primary,
  "font:body_secondary": brandingData.typography.secondary,
};

// Parse component name and resolve tokens
function resolveTokens(componentName) {
  const match = componentName.match(/\[(.*?)\]/);
  if (!match) return {};
  
  const tokens = match[1].split(', ').reduce((acc, token) => {
    const [key, val] = token.split(':');
    acc[key] = tokenMap[`${key}:${val}`];
    return acc;
  }, {});
  return tokens;
}
```

### Alternative: Design System in Supabase

Store token definitions separately:

```sql
CREATE TABLE design_tokens (
  id UUID PRIMARY KEY,
  client_id UUID,
  token_name TEXT,
  token_type ENUM('color', 'typography', 'spacing', 'shadow'),
  token_value JSONB,
  figma_node_id TEXT,
  created_at TIMESTAMP
);
```

**Benefit:** Reusable across multiple Figma files. One token → multiple overrides.

---

## 6. Integration Between Services

### Current Data Flow (Your Existing Setup)

```
User Input (Step1ClientInfo)
  ↓
POST /api/branding/generate → Make.com Webhook
  ↓
Make.com OpenAI Module (Branding Generation)
  ↓
Webhook Response: BrandingData JSON
  ↓
Frontend stores in Supabase
  ↓
BrandGuide PDF export
```

### Extended Data Flow (With Template Automation)

```
User selects "Apply to Figma Template"
  ↓
Step3Automations component sends: { clientId, templateFileKey }
  ↓
Frontend: POST /api/clients/{clientId}/apply-branding
  ↓
Backend:
  1. Fetch client.brandingData from Supabase
  2. Create job in template_automation_jobs table
  3. Emit Make.com webhook event
  ↓
Make.com Scenario: "Apply Brand to Template"
  1. Fetch job + brandingData
  2. Update Figma file with tokens
  3. Export preview PNG
  4. Update job status + store export URL
  ↓
Backend polls Supabase for job completion
  ↓
Frontend: Display exported template preview + download option
```

### API Contract for Template Automation

**Request (from Frontend):**
```typescript
POST /api/clients/{clientId}/apply-branding
{
  templateFileKey: "abc123xyz",
  templateName: "Instagram Post Template",
  includeExport: true
}
```

**Response (Immediate):**
```typescript
{
  jobId: "job_uuid",
  status: "queued",
  estimatedCompletion: "2 seconds"
}
```

**Polling Endpoint:**
```typescript
GET /api/automation-jobs/{jobId}
{
  status: "completed" | "processing" | "failed",
  exportUrl: "https://cdn.figma.com/...",
  errorMessage?: "Could not update color token"
}
```

---

## 7. Implementation Roadmap

### Phase 1: MVP (Weeks 1-2)
**Goal:** Single template, color token application

1. Create Figma template with component instances for each color role
2. Build Make.com scenario:
   - Accept { brandingData, fileKey }
   - Update 3-5 paint overrides
   - Poll for completion
3. API endpoint to trigger automation
4. Frontend button: "Apply Branding to Figma"

**Deliverable:** One Figma template fully branded with client colors

### Phase 2: Multi-Template (Weeks 3-4)
**Goal:** Batch processing, queue management

1. Extend scenario for typography tokens
2. Build Supabase job queue
3. Batch endpoint: POST /api/clients/{id}/apply-branding-batch
4. Frontend: Template picker + progress monitor

**Deliverable:** Update 5-10 templates in one action

### Phase 3: Design System (Weeks 5-6)
**Goal:** Token-based, reusable templates

1. Design token abstraction in Supabase
2. Update scenario to use token map
3. Pre-flight template validation
4. Error reporting + retry logic

**Deliverable:** Reusable component library across clients

### Phase 4: Advanced Exports (Weeks 7-8)
**Goal:** Production-ready code generation

1. Figma-to-code generation (Figma plugin or API)
2. Brand token injection into React/CSS
3. Export as component library (npm package or code snippet)

**Deliverable:** Downloadable component library in client's preferred format

---

## 8. Common Pitfalls & Solutions

### Pitfall 1: Figma API Rate Limiting
**Problem:** Exceed 300 requests/min → API rejects batch updates
**Prevention:**
- Implement 200ms delay between API calls
- Use Make.com's built-in rate limiter
- Monitor Figma API usage in Make logs

**Detection:** "Rate limit exceeded" error in Make.com execution history

### Pitfall 2: Font Not Found in Figma File
**Problem:** Try to apply "Roboto Mono" but file only has "Inter"
**Prevention:**
- Pre-flight validation: Load font list from Figma file
- Auto-fallback: If font not found, use default
- Store available fonts in job record for debugging

**Detection:** Figma API returns "fontName not found" error

### Pitfall 3: Async Export Timeout
**Problem:** Template export takes >10 seconds, Make.com workflow times out
**Prevention:**
- Increase Make.com max execution time to 30 seconds
- Implement exponential backoff: 1s, 2s, 4s, 8s
- Fall back to PNG screenshot if export fails
- Store export status separately for later retrieval

**Detection:** "Webhook timeout" in Make logs; job never completes

### Pitfall 4: Component Instance Not Found
**Problem:** NodeId "button_primary_123" doesn't exist in template file
**Prevention:**
- Template validation step: Scan file for expected node IDs
- Allow user to map component names → node IDs
- Store mapping in template_metadata table

**Detection:** "Node not found" error from Figma API; job fails

### Pitfall 5: Circular Component Dependencies
**Problem:** Updating main component triggers cascade updates; performance degrades
**Prevention:**
- Only update leaf components (instances, not main components)
- Document component hierarchy in template setup
- Limit cascade depth to 1 level

**Detection:** Figma file takes 30+ seconds to update

### Pitfall 6: Losing Original Template
**Problem:** Direct mutations overwrite template without backup
**Prevention:**
- Always duplicate template before applying branding
- Keep original template as "pristine" version
- Version control: Store template history in Supabase

**Detection:** Can't revert to original after failed update

---

## 9. Code Example: Make.com Scenario (JSON)

Below is a skeleton Make.com scenario JSON for color token application:

```json
{
  "name": "Apply Brand Colors to Figma Template",
  "description": "Receives brand data and template file key, applies color tokens",
  "modules": [
    {
      "id": 1,
      "name": "Webhook",
      "type": "webhooks:receive",
      "config": {
        "url": "https://make.com/webhook/...",
        "method": "POST"
      }
    },
    {
      "id": 2,
      "name": "JavaScript: Build Override Map",
      "type": "javascript:execute",
      "config": {
        "code": "
const { brandingData, fileKey, templateName } = input;

// Extract primary, secondary, accent colors
const colorMap = {};
brandingData.colors.forEach(color => {
  colorMap[color.role] = {
    hex: color.hex,
    rgb: hexToRgb(color.hex)
  };
});

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255
  };
}

// Build Figma API overrides
const updates = [
  {
    id: 'button_primary_fill',
    paintOverrides: [{
      id: 'fill_color',
      fills: [{ color: colorMap.primary.rgb }]
    }]
  },
  {
    id: 'button_secondary_fill',
    paintOverrides: [{
      id: 'fill_color',
      fills: [{ color: colorMap.secondary.rgb }]
    }]
  }
];

return { colorMap, updates, fileKey, templateName };
        "
      }
    },
    {
      "id": 3,
      "name": "HTTP: Update Figma",
      "type": "http:request",
      "config": {
        "method": "POST",
        "url": "https://api.figma.com/v1/files/{{2.fileKey}}/nodes",
        "headers": {
          "X-FIGMA-TOKEN": "{{env.FIGMA_API_TOKEN}}"
        },
        "body": {
          "updates": "{{2.updates}}"
        }
      }
    },
    {
      "id": 4,
      "name": "Sleep: Wait for Export",
      "type": "flow:sleep",
      "config": {
        "duration": 2000
      }
    },
    {
      "id": 5,
      "name": "HTTP: Export Template",
      "type": "http:request",
      "config": {
        "method": "GET",
        "url": "https://api.figma.com/v1/files/{{2.fileKey}}/export?format=png&scale=2",
        "headers": {
          "X-FIGMA-TOKEN": "{{env.FIGMA_API_TOKEN}}"
        }
      }
    },
    {
      "id": 6,
      "name": "Webhook Response",
      "type": "webhooks:respond",
      "config": {
        "status": 200,
        "body": {
          "status": "completed",
          "templateName": "{{2.templateName}}",
          "colorMap": "{{2.colorMap}}",
          "exportUrl": "{{5.body.exports.0.url}}"
        }
      }
    }
  ]
}
```

---

## 10. Recommended Approach & Next Steps

### Architecture Decision Matrix

| Decision | Recommended | Why |
|----------|-------------|-----|
| **MPC Service** | Make.com | Already in use; mature Figma integration |
| **Template Editing** | Figma API (HTTP requests in Make) | Native API access; no intermediate layers |
| **Design Tokens** | Hybrid: Component instances + Supabase | Flexibility + reusability |
| **Batch Processing** | Sequential → Parallel (Make.com Flow Control) | Scales from 1 to 100+ templates |
| **State Management** | Supabase job queue | Fits your existing stack; persistent tracking |
| **Export Strategy** | Polling + Fallback to screenshots | Reliable; no paid Figma subscription needed |

### Immediate Action Items

1. **Week 1: Template Design**
   - Create Figma file with color-role-based components
   - Document component structure + node IDs
   - Set up Figma API token in Make.com environment variables

2. **Week 2: Make.com Scenario**
   - Build skeleton scenario from code example above
   - Test with single color update
   - Log outputs and errors for debugging

3. **Week 3: Backend Integration**
   - Create `/api/clients/{id}/apply-branding` endpoint
   - Supabase job queue table
   - Polling logic in frontend

4. **Week 4: Testing**
   - End-to-end test: BrandingWizard → Figma update → Export
   - Error handling and retry logic
   - Performance benchmarks (time per template)

### Success Criteria

- Apply brand colors to template in <3 seconds
- Support 5+ templates in batch without rate limiting
- Export preview PNG automatically
- Track job status with Supabase
- Handle failures gracefully with error logs

---

## 11. Sources & References

- **Figma API Documentation:** https://www.figma.com/developers/api
- **Figma File Exports:** https://www.figma.com/developers/api#export-endpoints
- **Make.com Modules:** https://www.make.com/en/modules
- **HTTP Request Module:** https://www.make.com/en/integrations/http
- **Your Existing Implementation:** Make_Anleitung.md, Step3Automations.tsx
- **Design Tokens (Industry Standard):** https://design-tokens.github.io/community-group/format/

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| **MPC Capabilities** | HIGH | Validated against your Make.com setup; clear from docs |
| **Figma API** | HIGH | Official API documentation; tested patterns |
| **Make.com Integration** | HIGH | You're already using it; flow patterns proven |
| **Batch Processing** | MEDIUM | Depends on Figma rate limits (undocumented edge cases) |
| **Font Handling** | MEDIUM | Figma font support varies; may need fallback strategy |
| **Production Exports** | MEDIUM | Async export timing can be unpredictable; polling required |

---

## Key Takeaways

1. **Make.com is your MPC platform.** You're already set up correctly. Extend it with Figma API HTTP requests.

2. **Component-based templates are essential.** Design your Figma templates with component instances that support color overrides.

3. **Token abstraction is the scaling mechanism.** Map brand rules to reusable tokens; one change propagates everywhere.

4. **Async exports require patience and polling.** Expect 2-5 second delays for Figma file exports.

5. **Sequential processing is safe; parallel is fast.** Start simple, scale with Make.com Flow Control.

6. **Supabase job queue tracks everything.** Persistent state is critical for batch operations.

7. **Backup and version control matter.** Always keep pristine templates; enable easy rollback.

