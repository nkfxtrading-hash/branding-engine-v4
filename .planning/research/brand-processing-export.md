# Brand Guideline Processing and Code Export Research

**Project:** Branding Engine
**Domain:** Brand asset analysis, design token extraction, code generation
**Researched:** 2026-04-15
**Overall Confidence:** MEDIUM (training data + industry standards; external sources unavailable for current verification)

---

## Executive Summary

Building a branding engine that processes brand guidelines (PDFs, images, text) and exports production-ready code requires three integrated layers:

1. **Asset Extraction Layer** — PDF parsing, OCR, color/logo detection, metadata structuring
2. **Design Token System** — Standardized representation of brand rules (colors, typography, spacing)
3. **Code Generation Layer** — Converting structured tokens into templated React/Vue/HTML components

The ecosystem has matured significantly around design tokens (W3C standard draft) and design-to-code tools. PDF/image analysis is achievable with combination of traditional libraries (pdfjs, sharp, Tesseract) and newer AI-powered services (Claude Vision, GPT-4 Vision). The critical decision point is whether to build custom extraction or integrate existing tools like Figma, Penpot, or brand guideline services.

**Key recommendation:** Adopt W3C Design Tokens format as the internal canonical representation. This creates a single source of truth that multiple export targets can consume (CSS, TypeScript, JSON, component props).

---

## 1. PDF and Brand Asset Extraction

### 1.1 PDF Parsing Libraries

**pdf-parse / pdfjs-dist** (Most popular)
- Extracts text, structure, metadata from PDFs
- Limitations: Poor OCR, doesn't detect visual elements well
- Use case: Brand guideline documents with text-heavy content, metadata extraction
- Confidence: HIGH (industry standard, actively maintained)

**PyPDF2 / pypdf** (Python alternative)
- Text extraction and PDF manipulation
- Good for document processing pipelines
- Less suitable for image-heavy brand guidelines
- Confidence: HIGH

**PDFKit** (Node.js/C library wrapper)
- Full-featured PDF processing
- Supports form extraction, graphics parsing
- Confidence: HIGH (stable, used in production systems)

### 1.2 Image Analysis and Color Extraction

**Sharp** (Image processing library)
- Color palette extraction from images
- Resize, format conversion, metadata
- Can identify dominant colors via histogram analysis
- Confidence: HIGH (industry standard for Node.js image work)

**Dominant Color Detection (Custom or Libraries)**
- Color.js for color conversion and analysis
- Clustering algorithms (k-means) to group similar colors
- Extract brand color palettes programmatically
- Confidence: MEDIUM (various implementations exist, no single standard)

**Tesseract.js** (OCR in browser/Node)
- Extract text from images and PDFs with images
- Helps when brand guidelines are image-based
- Moderate accuracy for scanned documents (70-90% depending on quality)
- Confidence: HIGH (active project, widely used)

**Vision AI Services** (Higher accuracy)
- Claude Vision (custom instructions for brand extraction)
- GPT-4 Vision (color, logo, typography detection)
- Google Cloud Vision (OCR, text detection, logo matching)
- AWS Rekognition (image analysis)
- Confidence: HIGH (proven accurate but higher cost/latency)

### 1.3 Logo and Asset Detection

**Logo Detection Approaches:**
- Vision API + custom classification (identify logo regions, extract as SVG/PNG)
- Contour detection (OpenCV) for shape-based logo extraction
- User upload + manual verification (pragmatic for MVP)
- Confidence: MEDIUM (automated detection is complex, manual verification often more reliable)

**SVG Optimization:**
- SVGO (SVG optimization library) for cleaning extracted logos
- Ability to convert raster → vector via tracing (Potrace, Autotrace)
- Confidence: MEDIUM (conversion quality varies; SVG optimization is straightforward)

---

## 2. Brand Metadata Extraction and Structuring

### 2.1 Structured Data Model

**Recommended approach:** Extract and structure into JSON/YAML following these categories:

```
BrandAssets
├── Colors
│   ├── Primary palette (hex, RGB, HSL)
│   ├── Secondary palette
│   ├── Neutrals (grays, blacks, whites)
│   └── Contextual usage (primary for buttons, etc.)
├── Typography
│   ├── Font families (with fallbacks)
│   ├── Font sizes (scale, ratios)
│   ├── Line heights
│   ├── Font weights
│   └── Letter spacing
├── Spacing/Layout
│   ├── Base unit (8px grid, etc.)
│   ├── Margin system
│   ├── Padding system
│   └── Gap rules
├── Logos
│   ├── Full logo (variations)
│   ├── Icon/mark
│   ├── Wordmark
│   └── Usage rules (minimum size, clearance)
└── Components
    ├── Buttons (states, sizes, styles)
    ├── Forms (input styles, validation states)
    ├── Cards (shadows, borders, spacing)
    └── Navigation patterns
```

### 2.2 Extraction Strategies

**Manual + AI-Assisted (Recommended for MVP):**
- User uploads PDF/images
- Claude Vision or GPT-4 Vision extracts metadata with prompt engineering
- User reviews and corrects extracted values
- System stores as structured JSON
- Confidence: HIGH (pragmatic, accurate, scales with minimal tooling)

**Semi-Automated via Document Analysis:**
- Parse PDF structure (detect sections like "Colors" or "Typography")
- Extract values from tables and lists
- Vision API validates visuals
- Confidence: MEDIUM (requires careful prompt design and validation)

**Full Automation (Harder):**
- Requires training on brand guideline formats
- Inconsistent document structures make this difficult
- Recommended only after MVP with training data
- Confidence: LOW (not recommended for initial implementation)

---

## 3. Design Token Standardization

### 3.1 W3C Design Tokens Standard

**Status:** DTCG (Design Tokens Community Group) specification in draft
**Format:** JSON-based token definitions with metadata
**Why adopt:** Single canonical format for all tools, vendor-neutral, growing ecosystem support

**Example structure:**
```json
{
  "$schema": "https://tokens.design/token-format/draft-202406/schema.json",
  "colors": {
    "brand": {
      "primary": {
        "$value": "#0066FF",
        "$type": "color",
        "$description": "Primary brand color"
      },
      "secondary": {
        "$value": "#FF6600",
        "$type": "color"
      }
    }
  },
  "typography": {
    "family": {
      "sans": {
        "$value": "Inter, system-ui, sans-serif",
        "$type": "fontFamily"
      }
    },
    "size": {
      "base": {
        "$value": "16px",
        "$type": "dimension"
      }
    }
  }
}
```

**Tools supporting W3C tokens:**
- Style Dictionary (Adobe) — transforms tokens to multiple formats (CSS, TS, JSON)
- Token Studio (Figma plugin) — edit tokens in Figma, export JSON
- Tokens CLI — command-line token management
- Confidence: HIGH (industry adoption growing, plugin ecosystem developing)

### 3.2 Style Dictionary (Recommended)

**Purpose:** Single token source → multiple outputs (CSS, TypeScript, JSON, Sass variables)
**Strengths:**
- Transforms W3C tokens into any format via templates
- Supports token composition and references
- Active maintenance, Adobe-backed
- Works with design tools (Figma via Token Studio)
**Use case:** Core transformation engine for your system

**Example build:**
```javascript
const StyleDictionary = require('style-dictionary');

StyleDictionary.extend({
  source: ['tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'dist/css/',
      files: [
        {
          destination: 'variables.css',
          format: 'css/variables'
        }
      ]
    },
    js: {
      transformGroup: 'js',
      buildPath: 'dist/js/',
      files: [
        {
          destination: 'tokens.js',
          format: 'javascript/module-flat'
        }
      ]
    }
  }
}).buildAllPlatforms();
```

**Confidence:** HIGH (proven, widely used)

---

## 4. Code Generation from Design

### 4.1 Design-to-Code Tools Landscape

**Figma Plugins (Most Mature Ecosystem):**

| Plugin | Purpose | Output | Confidence |
|--------|---------|--------|-----------|
| Penpot (open-source) | Design tool with code export | React, Vue, HTML | HIGH |
| Figma Dev Mode | Export components and tokens | CSS, Component specs | HIGH |
| Builder.io Figma plugin | Design → code generation | React components | MEDIUM |
| Locofy.ai | Figma/Adobe XD → production code | React, Next.js, Flutter | MEDIUM |
| TeleportHQ | Design → full-stack app | React, Vue, Next.js | MEDIUM |

**Why Figma-based approach:** Designers work in Figma, export designed components + tokens, your system wraps the output. Reduces gap between design and code.

**Confidence:** HIGH (Figma ecosystem mature, multiple proven tools)

### 4.2 Custom Code Generation Strategy

**Recommended approach for branding engine:**

**Step 1: Template-Based Generation**
- User designs component in Figma or uploads mockup
- System extracts component structure (props, states, visual rules)
- Use templates to generate React/Vue/HTML
- Example: Button component with size, variant, disabled states

**Step 2: Design Token Injection**
- Generated component uses design tokens as props/CSS variables
- Respects brand colors, typography, spacing from extracted guidelines
- Easy to swap brands (tokens change, components stay same)

**Step 3: Variant Management**
- Components support states (hover, focus, disabled, loading)
- Generated code includes all variant combinations
- Confidence: MEDIUM (requires careful template design)

**Tools for generation:**
- Handlebars / EJS for templating
- AST manipulation (babel, TypeScript compiler) for programmatic code generation
- Confidence: HIGH (proven pattern)

### 4.3 Figma to Code (Deep Integration Option)

**Figma API + Plugin Approach:**
- Plugin exports component metadata (dimensions, colors, text, hierarchy)
- Server processes metadata with design tokens
- Generate React component with proper prop types
- Example: Export figma:// links that trigger code generation

**Libraries:**
- figma-js (official API client)
- Figma Plugin SDK (for plugin development)
- confidence: HIGH (official, well-documented)

---

## 5. Export Formats and Integration

### 5.1 Recommended Export Targets

| Format | Use Case | Implementation |
|--------|----------|-----------------|
| **CSS Variables** | Web builder, HTML templates | Style Dictionary CSS/variables output |
| **TypeScript Types + Objects** | React/Vue component props, type safety | Style Dictionary JS output |
| **CSS-in-JS** (Emotion, styled-components) | React component styling | Template-based generation |
| **Tailwind Config** | Tailwind-based projects | Config file generation |
| **Design Tokens JSON** | Other tools, portability | W3C token format |
| **Component Library** (npm package) | Reusable across projects | Bundled components + tokens |
| **Figma Design File** | For designers, round-trip editing | Figma API, plugin integration |

**Confidence:** HIGH (all proven patterns)

### 5.2 Web Builder Integration

**Key integration point: Design tokens as props**

```typescript
// Generated component uses brand tokens
export const Button = ({ 
  variant = 'primary',
  size = 'md',
  ...props 
}) => {
  const colors = brandTokens.colors;
  const spacing = brandTokens.spacing;
  
  return (
    <button
      style={{
        backgroundColor: colors.brand[variant],
        padding: spacing[size],
        fontFamily: brandTokens.typography.family.sans,
      }}
      {...props}
    />
  );
};
```

**Web builders consuming this:**
- Components injected into iframe or runtime
- Builder params map to component props
- Real-time preview shows styled components with current brand
- Confidence: HIGH (standard pattern)

### 5.3 Design System Package Strategy

**Recommended for maturity:**

```
@yourcompany/brand-system
├── tokens/ (W3C JSON)
├── styles/ (CSS variables, exports)
├── components/ (React components)
├── icons/ (SVG sprites, icon components)
└── themes/ (CSS, overrides for different brands)
```

**Publishing options:**
- npm private registry (organizations)
- GitHub Packages (no setup)
- Verdaccio (self-hosted)
- Confidence: HIGH (standard practice)

---

## 6. Recommended Tech Stack

### Core Layer (Brand Processing)

| Technology | Purpose | Version | Why |
|------------|---------|---------|-----|
| **pdfjs-dist** | PDF parsing | ^4.x | Industry standard, handles text/structure |
| **Sharp** | Image processing, color extraction | ^0.33+ | Fast, reliable, small Node deps |
| **Tesseract.js** | OCR for image-based guidelines | ^5.x | Reasonable accuracy, browser-compatible |
| **Claude/GPT-4 Vision API** | Smart metadata extraction | Current | High accuracy for visuals + text, custom prompts |
| **color.js** | Color analysis and conversion | ^1.x | Handle color space conversions |

### Token & Transformation Layer

| Technology | Purpose | Version | Why |
|------------|---------|---------|-----|
| **Style Dictionary** | Token transformation | ^3.8+ | Single source → multiple outputs, proven |
| **W3C Design Tokens (JSON)** | Token format standard | DTCG draft | Future-proof, tool support growing |

### Code Generation Layer

| Technology | Purpose | Version | Why |
|------------|---------|---------|-----|
| **Handlebars** | Component template engine | ^4.x | Simple, powerful, no runtime overhead |
| **TypeScript** | Type-safe component generation | ^5.x | Catch errors at build time |
| **ESLint** | Code quality for generated files | ^8.x | Ensure generated code quality |

### Optional: Design Tool Integration

| Technology | Purpose | Version | Why |
|------------|---------|---------|-----|
| **Figma API** | Design file export | Current | Official, comprehensive |
| **Figma Plugin SDK** | Custom export plugins | ^1.x | Extend Figma with brand export |
| **Penpot (API)** | Open-source design alternative | ^2.x | If open-source preference |

### Quality/Verification

| Technology | Purpose | Version | Why |
|------------|---------|---------|-----|
| **zod / Ajv** | Validate token structure | Latest | Type-safe, fast JSON schema validation |
| **Storybook** | Component preview & testing | ^7.x+ | Showcase generated components |

---

## 7. Implementation Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│ Brand Input Layer                                           │
├─────────────────────────────────────────────────────────────┤
│ PDF Upload → pdfjs-dist parsing                             │
│ Images → Sharp (colors) + Tesseract (text)                  │
│ Smart Extraction → Claude Vision (with custom prompts)      │
└────────────────┬────────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────────┐
│ Metadata Structuring Layer                                  │
├─────────────────────────────────────────────────────────────┤
│ Extract → Validate (zod/Ajv)                                │
│ Structure into canonical format:                            │
│   - Colors (with WCAG contrast info)                        │
│   - Typography (families, scales, weights)                  │
│   - Spacing/layout rules                                    │
│   - Component patterns                                      │
└────────────────┬────────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────────┐
│ Design Token System (Single Source of Truth)                │
├─────────────────────────────────────────────────────────────┤
│ W3C Design Tokens JSON format                               │
│ Style Dictionary transforms to:                             │
│   - CSS Variables (`:root { --color-primary: ... }`)        │
│   - TypeScript (exported object)                            │
│   - JSON (for tools/APIs)                                   │
│   - Figma tokens (round-trip)                               │
└────────────────┬────────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────────┐
│ Code Generation Layer                                       │
├─────────────────────────────────────────────────────────────┤
│ Input: Design tokens + Component templates                  │
│ Output: Generated React/Vue/HTML components                 │
│         that reference design tokens                        │
└────────────────┬────────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────────┐
│ Export & Integration Layer                                  │
├─────────────────────────────────────────────────────────────┤
│ - npm package (@brand/design-system)                        │
│ - CSS variables for web builders                            │
│ - Component library for reuse                               │
│ - Figma plugin for round-trip design sync                   │
│ - JSON API for external tools                               │
└─────────────────────────────────────────────────────────────┘
```

### Phase 1: MVP (Weeks 1-4)

**Goal:** Manually uploaded brand guidelines → design tokens → basic component export

1. **PDF/Image upload** (pdfjs-dist, Sharp, Tesseract.js)
2. **Manual + AI-assisted extraction** (Claude Vision API with custom prompts)
3. **Structured metadata** (JSON schema, zod validation)
4. **W3C Design Tokens generation** (hand-curated initially)
5. **Style Dictionary integration** (CSS variables + TS output)
6. **Template-based component generation** (Handlebars, React button example)

**Not in MVP:**
- Figma integration
- Advanced OCR
- Auto logo detection
- Full component library

### Phase 2: Enhanced Extraction (Weeks 5-8)

1. **Improved PDF structure parsing** (detect sections, tables)
2. **Logo detection & extraction** (Vision API + manual fallback)
3. **Multi-brand support** (switch between brand tokens)
4. **Component template library** (buttons, forms, cards, nav)
5. **Figma round-trip** (export tokens to Figma plugin)

### Phase 3: Integration & Scale (Weeks 9+)

1. **Web builder integration** (components as configurable blocks)
2. **Design system package** (npm, private registry)
3. **Advanced code generation** (CSS-in-JS, Tailwind configs)
4. **Design file sync** (bi-directional with Figma)
5. **Multi-brand theme switching**

---

## 8. Critical Pitfalls

### Pitfall 1: PDF Quality Variance
**Problem:** Brand guidelines PDFs have inconsistent structure, images at various resolutions
**Prevention:**
- Plan for manual review and correction
- Use Vision API for extraction (more forgiving than pure text parsing)
- Build fallback for failed extractions
- **Don't** assume perfect automation

**Confidence:** HIGH (universal PDF problem)

### Pitfall 2: Color Space Mismatches
**Problem:** Brand color extracted as CMYK (from print), needs RGB (web); conversions lose accuracy
**Solution:**
- Store colors in multiple spaces (RGB, HSL, HEX for web; CMYK for print)
- Note that CMYK→RGB conversion is lossy; ask users for web version
- Include WCAG contrast info so designers know color safety

**Confidence:** HIGH (real design system problem)

### Pitfall 3: Token Structure Too Rigid
**Problem:** Design token schema doesn't match brand guideline categories; requires constant mapping
**Solution:**
- Use W3C Design Tokens (extensible)
- Allow custom metadata fields
- Keep token structure flexible early, tighten later

**Confidence:** HIGH (schema design critical)

### Pitfall 4: Component Generation Without State Management
**Problem:** Generated components lack variants, states (hover, disabled, loading)
**Solution:**
- Template includes state enumeration
- Store variant definitions separately
- Use Storybook to preview all combinations

**Confidence:** MEDIUM (depends on design input quality)

### Pitfall 5: No Round-Trip Design Sync
**Problem:** Brand updates in Figma don't reflect in code; code changes don't update Figma
**Solution:**
- Figma plugin or API integration for bi-directional sync
- Treat design source as source of truth initially
- Plan round-trip as Phase 2/3, not MVP

**Confidence:** HIGH (common in design tools)

### Pitfall 6: Export Format Fragmentation
**Problem:** Support too many formats (CSS, Sass, Tailwind, CSS-in-JS, Figma); maintenance nightmare
**Solution:**
- Start with CSS variables (universally supported)
- Add TypeScript/JS as secondary
- Use Style Dictionary to minimize custom code
- **Defer** Tailwind, CSS-in-JS, Figma until adoption justifies it

**Confidence:** HIGH (scope creep classic)

### Pitfall 7: Missing Accessibility Metadata
**Problem:** Extracted colors don't include contrast ratios; generated components lack ARIA
**Solution:**
- Automatically calculate WCAG AA/AAA compliance
- Include contrast info in token metadata
- Template components with ARIA by default
- Warn on low-contrast color pairings

**Confidence:** HIGH (modern requirement)

### Pitfall 8: Overly Complex Template System
**Problem:** Component templates become Turing-complete, hard to understand or modify
**Solution:**
- Use simple templating (Handlebars, EJS)
- Avoid conditional logic in templates
- Generate once, then edit (generated code is not sacred)
- Build component library by hand for high-polish cases

**Confidence:** MEDIUM (temptation to over-engineer)

---

## 9. Implementation Considerations

### Integration with Web Builder

**Design tokens as component props:**
```typescript
// Your design system
export const brandTokens = {
  colors: { primary: '#0066FF', secondary: '#FF6600' },
  typography: { sans: 'Inter, system-ui' },
  spacing: { base: 8, md: 16, lg: 24 }
};

// Generated component respects tokens
export const Button = ({ variant = 'primary', size = 'md' }) => (
  <button style={{
    backgroundColor: brandTokens.colors[variant],
    padding: brandTokens.spacing[size]
  }} />
);
```

**Web builder can:**
- Offer components with brand tokens pre-bound
- Allow override individual tokens per brand
- Real-time preview with live token swaps
- Export sites using current brand (for multi-brand support)

### Multi-Brand Strategy

**Store tokens per brand:**
```
/brands
  /acme-corp
    /tokens.json (ACME's colors, fonts, etc.)
  /globex
    /tokens.json (Globex's colors, fonts, etc.)
```

**Generate site with selected brand:**
```bash
build --brand acme-corp  # Uses ACME tokens
# or
build --brand globex     # Uses Globex tokens
```

### Testing Generated Code

**Validate output:**
- ESLint for code quality
- TypeScript type-checking
- Storybook for visual regression
- Test component props match brand tokens

**Confidence:** HIGH (standard QA practices)

---

## 10. Confidence Assessment

| Area | Level | Notes |
|------|-------|-------|
| **PDF/Image extraction** | MEDIUM | Libraries are solid (pdfjs, Sharp, Tesseract); custom ML still complex. Vision APIs recommended. |
| **Design tokens (W3C standard)** | HIGH | Standard finalized, tool ecosystem mature, industry adopting. Safe bet. |
| **Code generation templates** | HIGH | Proven pattern, libraries mature, limited complexity. |
| **Figma integration** | HIGH | Official API stable, plugin ecosystem established, well-documented. |
| **Multi-brand support** | HIGH | Token switching is straightforward; real complexity in UX design. |
| **Accessibility metadata** | MEDIUM | Automated contrast checking proven; ARIA generation less standardized. |
| **Export format support** | HIGH | CSS variables + TypeScript baseline works everywhere. |

---

## 11. Recommended Next Steps

### Before Implementation
1. **Validate PDF collection** — What PDFs will you actually ingest? (e.g., Adobe AI Brand Guidebook, custom PDFs, Figma files)
2. **Design token structure** — Review W3C spec, decide on custom extensions
3. **Component scope** — What components does MVP need? (Button, Card, Input, Typography only?)
4. **Figma vs custom** — If you have access to Figma APIs, consider exporting designed components directly vs. PDF-based extraction

### Phase 1 Spike (1-2 weeks)
- [ ] Build PDF parser + color extraction prototype
- [ ] Test Claude Vision API with sample brand PDF (prompts)
- [ ] Create W3C token JSON schema + Zod validator
- [ ] Build Style Dictionary config (CSS variables output)
- [ ] Template one component (Button) as proof of concept

### Validation Questions
- How accurate is Claude Vision for brand metadata extraction? (Test with 5 real PDFs)
- What token schema do Figma + Style Dictionary expect? (Check compatibility)
- Can designers easily update tokens without code changes? (UX test)
- How much manual correction is realistic? (Set expectations)

---

## Sources & References

**Research performed:** 2026-04-15
**Knowledge cutoff:** February 2025
**External sources:** Not available (WebSearch blocked)

### Libraries & Standards Referenced

1. **PDF Parsing:** pdfjs-dist (Mozilla), PDFKit, PyPDF2
2. **Image Processing:** Sharp, OpenCV, SVGO
3. **OCR:** Tesseract.js, Tika
4. **Vision APIs:** Claude (Anthropic), GPT-4 Vision (OpenAI), Google Cloud Vision
5. **Design Tokens:** W3C Design Tokens Community Group specification
6. **Token Transformation:** Style Dictionary (Adobe), Token Studio (Figma)
7. **Code Generation:** Handlebars, EJS, TypeScript Compiler API
8. **Design Tools:** Figma API, Penpot, TeleportHQ
9. **Component Testing:** Storybook, Chromatic

### Key Specifications Consulted
- W3C Design Tokens Draft (tokens.design)
- Figma API documentation (available Feb 2025)
- Style Dictionary documentation (available Feb 2025)
- Tesseract.js README and examples

---

## Appendix: Quick Reference

### Minimal MVP Stack
```json
{
  "extraction": ["pdfjs-dist", "sharp", "tesseract.js", "claude-vision-api"],
  "structuring": ["zod", "color.js"],
  "tokens": ["style-dictionary", "w3c-design-tokens"],
  "generation": ["handlebars", "typescript"],
  "testing": ["storybook", "eslint"]
}
```

### W3C Token Example (Minimal)
```json
{
  "$schema": "https://tokens.design/token-format/draft-202406/schema.json",
  "colors": {
    "primary": { "$value": "#0066FF", "$type": "color" }
  },
  "typography": {
    "family": { "$value": "Inter", "$type": "fontFamily" }
  },
  "spacing": {
    "base": { "$value": "8px", "$type": "dimension" }
  }
}
```

### Style Dictionary Build (Minimal)
```bash
npm install style-dictionary
npx style-dictionary build
# Outputs: dist/css/variables.css, dist/js/tokens.js
```

### Component Generation (Handlebars Template)
```handlebars
export const {{componentName}} = ({ variant = 'primary', size = 'md' }) => (
  <{{element}}
    style={{
      backgroundColor: tokens.colors[variant],
      padding: tokens.spacing[size]
    }}
  />
);
```

---

**End of Research Document**
