/**
 * Website Generator Pipeline — Medientrupp Agency
 *
 * Domain URL / Brand PDF → Tavily research → Gemini brand extraction →
 * AI section planning → AI copywriting → HTML preview + React ZIP export
 *
 * Design philosophy encoded throughout:
 *   - Zero Standard Creep: Premium-Minimalism, asymmetric structured grids, max whitespace
 *   - Expectation Management UI: logical flow, crystal-clear hierarchy, descriptive CTAs
 *   - Input-Driven Architecture: every section solves a bottleneck (trust, understanding, urgency)
 *   - Athletes of Life: high-contrast typography, dark-mode premium, no generic stock
 *   - Modular Scaling: component-based, adaptable via color/font tokens
 */

import JSZip from 'jszip';

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent';

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface WebsiteBrand {
  companyName: string;
  industry: string;
  niche: string;
  targetAudience: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    headingWeight: string;
    style: string;
  };
  tone: string;
  tagline: string;
  description: string;
  uniqueValue: string;
  services: string[];
  socialProof?: string;
  evidence: string[];
  strategy: {
    primaryBottleneck: string;
    trustLayer: string;
    educationLayer: string;
    conversionMoment: string;
    visualDirection: string;
    imageDirection: string;
  };
  extractedImages: string[];
}

export interface WebsiteSection {
  type: string;
  headline: string;
  subheadline?: string;
  body?: string;
  items?: Array<{ title: string; description: string; icon?: string }>;
  cta?: { text: string; href: string };
  secondaryCta?: { text: string; href: string };
  image?: string;
  stats?: Array<{ value: string; label: string }>;
}

export interface GeneratedWebsite {
  brand: WebsiteBrand;
  sections: WebsiteSection[];
  htmlPreview: string;
  reactFiles: Record<string, string>;
  research?: DomainResearch;
}

export type GeneratorStep =
  | 'idle'
  | 'researching'
  | 'extracting'
  | 'planning'
  | 'copywriting'
  | 'assembling'
  | 'done'
  | 'error';

// ─── Step 1: Research domain with Tavily ────────────────────────────────────────

export interface ResearchSource {
  title: string;
  url: string;
  excerpt: string;
  score: number;
}

export interface DomainResearch {
  domain: string;
  summary: string;
  text: string;
  images: string[];
  sources: ResearchSource[];
}

export async function researchDomain(
  domain: string,
  tavilyKey: string
): Promise<DomainResearch> {
  const cleanDomain = domain.replace(/https?:\/\//i, '').replace(/\/$/, '');

  // Run two searches in parallel: company info + images/visual assets
  const [companyRes, imageRes] = await Promise.all([
    fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: tavilyKey,
        query: `${cleanDomain} company about products services industry target audience unique value proposition`,
        search_depth: 'advanced',
        include_answer: true,
        include_images: true,
        max_results: 8,
      }),
    }),
    fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: tavilyKey,
        query: `${cleanDomain} images logo team office product screenshots`,
        search_depth: 'basic',
        include_images: true,
        max_results: 4,
      }),
    }),
  ]);

  if (!companyRes.ok) {
    throw new Error(`Tavily research failed: ${companyRes.status}`);
  }

  const companyData = await companyRes.json();
  const imageData = imageRes.ok ? await imageRes.json() : { images: [], results: [] };

  // Assemble research text
  const parts: string[] = [];
  if (companyData.answer) parts.push(`Summary: ${companyData.answer}`);
  for (const r of companyData.results ?? []) {
    if (r.content) parts.push(`---\nSource: ${r.url}\n${r.content.slice(0, 800)}`);
  }

  // Collect all image URLs from both searches
  const images: string[] = [];
  const seen = new Set<string>();

  const collectImages = (data: any) => {
    // Top-level images array from Tavily
    for (const img of data.images ?? []) {
      const url = typeof img === 'string' ? img : img?.url;
      if (url && !seen.has(url)) {
        seen.add(url);
        images.push(url);
      }
    }
    // Images embedded in results
    for (const r of data.results ?? []) {
      if (r.image && !seen.has(r.image)) {
        seen.add(r.image);
        images.push(r.image);
      }
    }
  };

  collectImages(companyData);
  collectImages(imageData);

  return {
    domain: cleanDomain,
    summary: companyData.answer || '',
    text: parts.join('\n\n'),
    images: normalizeImageUrls(images),
    sources: (companyData.results ?? []).map((result: any) => ({
      title: result.title || result.url || cleanDomain,
      url: result.url || '',
      excerpt: (result.content || '').slice(0, 220),
      score: typeof result.score === 'number' ? result.score : 0,
    })),
  };
}

// ─── Step 2a: Extract brand from research text ──────────────────────────────────

export async function extractBrandFromResearch(
  research: DomainResearch,
  domain: string,
  geminiKey: string
): Promise<WebsiteBrand> {
  const prompt = `You are a Principal Web Architect & Conversion Psychologist working at a premium digital agency.
Your design philosophy:
- "Zero Standard Creep" — Premium-Minimalism. No decorative clutter. Every element must earn its place.
- "Athletes of Life" aesthetic — High-contrast, confident, energetic. Dark palettes feel premium; light palettes feel airy and spacious.
- Typography is the #1 design tool. Choose fonts that create tension between bold headlines and refined body text.

Analyze this company research and extract a complete brand identity profile.

Domain: ${domain}
Research:
${research.text.slice(0, 5000)}

You must respond with ONLY valid JSON (no markdown fences, no explanation). Follow this exact schema:
{
  "companyName": "Exact company name",
  "industry": "Primary industry (SaaS, E-Commerce, Healthcare, Consulting, Real Estate, Fitness, Agency, etc.)",
  "niche": "Specific niche within that industry",
  "targetAudience": "Detailed description of ideal customer — demographics, pain points, desires",
  "colors": {
    "primary": "#hex — the dominant brand action color (buttons, links, key accents)",
    "secondary": "#hex — supporting color for depth and contrast",
    "accent": "#hex — highlight/energy color for badges, hover states, small pops",
    "background": "#hex — page background (very light neutral OR very dark for premium brands)",
    "surface": "#hex — card/section background, slightly offset from page background",
    "text": "#hex — primary text color, must have 7:1+ contrast ratio against background",
    "textMuted": "#hex — secondary text, captions, descriptions"
  },
  "typography": {
    "headingFont": "Google Font name — choose something with strong personality. Bold geometric sans for tech, elegant serif for luxury, humanist for friendly brands",
    "bodyFont": "Google Font name — highly readable, complementary to heading font. Inter, DM Sans, Source Sans Pro are good defaults",
    "headingWeight": "700 or 800 or 900 depending on brand energy",
    "style": "one of: modern-minimal | bold-expressive | luxury-refined | warm-friendly | tech-precise | editorial-clean"
  },
  "tone": "Detailed tone description — e.g. 'Confident and direct. Speaks like a trusted advisor, not a salesperson. Uses short sentences. Data-backed claims.'",
  "tagline": "A punchy brand tagline that captures the core promise in under 8 words",
  "description": "Two-sentence company description focusing on what transformation they deliver",
  "uniqueValue": "The single most compelling differentiator — what makes them the obvious choice",
  "services": ["service 1", "service 2", "service 3", "service 4"],
  "socialProof": "Quantified proof — client count, revenue generated, years in business, notable clients, awards",
  "extractedImages": []
}

Color rules:
- If the brand already has known colors, USE THEM. Match the brand exactly.
- If you must invent colors, make them sophisticated. No pure saturated primaries. Slightly desaturated or deeply saturated.
- The background + text combination MUST have excellent contrast (WCAG AAA).
- Surface color should be 2-4% lighter/darker than background.

Font rules:
- Never pair two fonts from the same family.
- Heading font should have strong character. Body font should be invisible (pure readability).
- Avoid overused pairings like Montserrat + Open Sans.`;

  const res = await geminiCall(prompt, geminiKey, 2048);
  const brand = JSON.parse(res) as WebsiteBrand;

  // Inject extracted images from research
  brand.extractedImages = research.images;

  return brand;
}

// ─── Step 2b: Extract brand from PDF text ───────────────────────────────────────

export async function extractBrandFromPdf(
  pdfText: string,
  geminiKey: string
): Promise<WebsiteBrand> {
  const prompt = `You are a Principal Web Architect & Conversion Psychologist working at a premium digital agency.
Your design philosophy:
- "Zero Standard Creep" — Premium-Minimalism. No decorative clutter.
- "Athletes of Life" aesthetic — High-contrast, confident, energetic.
- Typography is the #1 design tool.

Extract a complete brand identity from this brand guideline document.

Brand Guidelines:
${pdfText.slice(0, 6000)}

You must respond with ONLY valid JSON (no markdown fences, no explanation). Follow this exact schema:
{
  "companyName": "Exact company name",
  "industry": "Primary industry",
  "niche": "Specific niche",
  "targetAudience": "Detailed ideal customer description",
  "colors": {
    "primary": "#hex",
    "secondary": "#hex",
    "accent": "#hex",
    "background": "#hex",
    "surface": "#hex",
    "text": "#hex",
    "textMuted": "#hex"
  },
  "typography": {
    "headingFont": "Google Font name",
    "bodyFont": "Google Font name",
    "headingWeight": "700 or 800 or 900",
    "style": "modern-minimal | bold-expressive | luxury-refined | warm-friendly | tech-precise | editorial-clean"
  },
  "tone": "Detailed tone description",
  "tagline": "Punchy brand tagline under 8 words",
  "description": "Two-sentence company description",
  "uniqueValue": "Single most compelling differentiator",
  "services": ["service 1", "service 2", "service 3"],
  "socialProof": "Quantified proof if available",
  "extractedImages": []
}

If the PDF specifies exact hex colors, font names, or brand voice guidelines — use them directly.
If information is missing, infer intelligently from context. Never leave fields empty.`;

  const res = await geminiCall(prompt, geminiKey, 2048);
  const brand = JSON.parse(res) as WebsiteBrand;
  if (!brand.extractedImages) brand.extractedImages = [];
  return brand;
}

// ─── Step 3: AI plans the page structure ────────────────────────────────────────

async function extractBrandFromResearchSystem(
  research: DomainResearch,
  domain: string,
  geminiKey: string
): Promise<WebsiteBrand> {
  const prompt = `You are a Principal Web Architect & Conversion Psychologist.

Your operating system:
- Zero Standard Creep: premium minimalism, ruthless hierarchy, zero decorative noise.
- Expectation Management UI: every interface must make the next action obvious.
- Input-Driven Architecture: each section must remove a measurable bottleneck.
- Athletes of Life vibe: ambitious, confident, premium, disciplined.
- Modular Scaling: the system must adapt across industries without losing structure.

Analyze this company research and extract a premium brand system.

Domain: ${domain}
Research summary: ${research.summary || 'No summary available'}
Research body:
${research.text.slice(0, 6500)}

Respond with ONLY valid JSON and use this exact schema:
{
  "companyName": "Exact company name",
  "industry": "Primary industry",
  "niche": "Specific niche",
  "targetAudience": "Detailed buyer profile with pain points and desired outcome",
  "colors": {
    "primary": "#hex",
    "secondary": "#hex",
    "accent": "#hex",
    "background": "#hex",
    "surface": "#hex",
    "text": "#hex",
    "textMuted": "#hex"
  },
  "typography": {
    "headingFont": "Google Font name",
    "bodyFont": "Google Font name",
    "headingWeight": "700 or 800 or 900",
    "style": "modern-minimal | bold-expressive | luxury-refined | warm-friendly | tech-precise | editorial-clean"
  },
  "tone": "How the brand should sound in UI and sales copy",
  "tagline": "Promise-led tagline under 8 words",
  "description": "Two sentence company description",
  "uniqueValue": "Why this company is the obvious choice",
  "services": ["service 1", "service 2", "service 3", "service 4"],
  "socialProof": "Quantified proof, notable clients, years, wins, or market authority",
  "evidence": ["short evidence point", "short evidence point", "short evidence point"],
  "strategy": {
    "primaryBottleneck": "Main hesitation the page must solve first",
    "trustLayer": "What proof should show up first",
    "educationLayer": "What needs explanation before conversion",
    "conversionMoment": "Best CTA framing and offer timing",
    "visualDirection": "Art direction in one concise sentence",
    "imageDirection": "What imagery should be used or avoided"
  },
  "extractedImages": []
}

Rules:
- If the brand already has known colors or fonts, use them exactly.
- Keep the palette sophisticated and accessible.
- Evidence points must be grounded in the research, not filler.`;

  const res = await geminiCall(prompt, geminiKey, 3072);
  return normalizeBrand(JSON.parse(res), {
    fallbackName: inferCompanyNameFromDomain(domain),
    fallbackImages: research.images,
    fallbackEvidence: research.sources.slice(0, 4).map((source) => source.title),
  });
}

async function extractBrandFromPdfTextSystem(
  pdfText: string,
  geminiKey: string
): Promise<WebsiteBrand> {
  const prompt = `You are a Principal Web Architect & Conversion Psychologist.

Extract a complete premium brand system from this brand guideline text.

Brand guidelines:
${pdfText.slice(0, 7000)}

Respond with ONLY valid JSON using this schema:
{
  "companyName": "Exact company name",
  "industry": "Primary industry",
  "niche": "Specific niche",
  "targetAudience": "Detailed audience profile",
  "colors": {
    "primary": "#hex",
    "secondary": "#hex",
    "accent": "#hex",
    "background": "#hex",
    "surface": "#hex",
    "text": "#hex",
    "textMuted": "#hex"
  },
  "typography": {
    "headingFont": "Google Font name",
    "bodyFont": "Google Font name",
    "headingWeight": "700 or 800 or 900",
    "style": "modern-minimal | bold-expressive | luxury-refined | warm-friendly | tech-precise | editorial-clean"
  },
  "tone": "UI and copy tone",
  "tagline": "Promise-led tagline under 8 words",
  "description": "Two sentence company description",
  "uniqueValue": "Single strongest differentiator",
  "services": ["service 1", "service 2", "service 3"],
  "socialProof": "Quantified proof if available",
  "evidence": ["brand rule", "proof point", "visual clue"],
  "strategy": {
    "primaryBottleneck": "Main hesitation to solve",
    "trustLayer": "Proof to emphasize first",
    "educationLayer": "What must be explained",
    "conversionMoment": "Best CTA frame",
    "visualDirection": "Visual system direction",
    "imageDirection": "Imagery guidance"
  },
  "extractedImages": []
}

If the guideline specifies exact colors, fonts, layouts, or voice rules, keep them exactly.
If something is missing, infer it carefully from the rest of the document.`;

  const res = await geminiCall(prompt, geminiKey, 3072);
  return normalizeBrand(JSON.parse(res));
}

export async function extractBrandFromPdfFile(
  file: File,
  geminiKey: string
): Promise<WebsiteBrand> {
  const prompt = `You are a Principal Web Architect & Conversion Psychologist.

You are receiving a full brand guide PDF. Extract the actual brand system from the visual document, not just the text.

Respond with ONLY valid JSON using this schema:
{
  "companyName": "Exact company name",
  "industry": "Primary industry",
  "niche": "Specific niche",
  "targetAudience": "Detailed audience profile",
  "colors": {
    "primary": "#hex",
    "secondary": "#hex",
    "accent": "#hex",
    "background": "#hex",
    "surface": "#hex",
    "text": "#hex",
    "textMuted": "#hex"
  },
  "typography": {
    "headingFont": "Google Font name",
    "bodyFont": "Google Font name",
    "headingWeight": "700 or 800 or 900",
    "style": "modern-minimal | bold-expressive | luxury-refined | warm-friendly | tech-precise | editorial-clean"
  },
  "tone": "UI and copy tone",
  "tagline": "Promise-led tagline under 8 words",
  "description": "Two sentence company description",
  "uniqueValue": "Single strongest differentiator",
  "services": ["service 1", "service 2", "service 3"],
  "socialProof": "Quantified proof if available",
  "evidence": ["brand rule", "proof point", "visual clue"],
  "strategy": {
    "primaryBottleneck": "Main hesitation to solve",
    "trustLayer": "Proof to emphasize first",
    "educationLayer": "What must be explained",
    "conversionMoment": "Best CTA frame",
    "visualDirection": "Visual system direction",
    "imageDirection": "Imagery guidance"
  },
  "extractedImages": []
}

Rules:
- Read visual pages, logos, typography specimens, color chips, and brand voice guidance.
- If the PDF contains exact colors or typefaces, preserve them exactly.
- Avoid generic invented language.`;

  const response = await fetch(`${GEMINI_URL}?key=${geminiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: await fileToBase64(file),
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 3072,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any).error?.message || `Gemini error ${response.status}`);
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return normalizeBrand(parseJsonResponse(raw), {
    fallbackName: file.name.replace(/\.pdf$/i, ''),
  });
}

export async function planPageStructure(
  brand: WebsiteBrand,
  geminiKey: string
): Promise<string[]> {
  const prompt = `You are a Principal Conversion Architect. Your job: design the optimal section flow for a high-converting one-page website.

Your framework — "Input-Driven Architecture":
Every section must solve a specific visitor bottleneck in this order:
1. ATTENTION — Hero captures attention, establishes relevance in 3 seconds
2. TRUST — Prove credibility immediately (logos, stats, social proof)
3. UNDERSTANDING — Explain what they do and why it matters (services, process)
4. DESIRE — Show outcomes and transformations (case studies, benefits, testimonials)
5. ACTION — Remove final objections and drive conversion (FAQ, final CTA)

Company: ${brand.companyName}
Industry: ${brand.industry}
Niche: ${brand.niche}
Tone: ${brand.tone}
Services: ${brand.services.join(', ')}
Target Audience: ${brand.targetAudience}
Social Proof: ${brand.socialProof || 'Limited'}
Primary Bottleneck: ${brand.strategy.primaryBottleneck}
Trust Layer: ${brand.strategy.trustLayer}
Education Layer: ${brand.strategy.educationLayer}

Available section types (choose 8-11):
- "hero-split" — Full-viewport hero with headline left, image/visual right. Always first.
- "trust-bar" — Horizontal strip of client logos, awards, or "as seen in" badges. Use right after hero.
- "services" — Bento-grid of services with varying card sizes. For companies with 3-6 core offerings.
- "features" — Feature grid with icons. For product/SaaS companies.
- "process-steps" — Numbered step-by-step process. Great for services/agencies to demystify how they work.
- "benefits" — Outcome-focused cards. What the customer GETS, not what you DO.
- "stats" — Horizontal stats strip with big numbers. Use when social proof is strong.
- "case-study" — Asymmetric before/after or case study showcase. For results-driven businesses.
- "comparison" — "Why us vs alternatives" comparison. Good for competitive markets.
- "testimonials" — Client quotes in asymmetric layout.
- "about" — Company story / mission. Use sparingly and only if brand story is compelling.
- "pricing" — Pricing tiers. Only for businesses with clear pricing.
- "faq" — Objection-handling FAQ. Always include before final CTA.
- "cta" — Final conversion section. Dark background, single focus. Always second-to-last.
- "footer" — Clean multi-column footer. Always last.

Rules:
- ALWAYS start with "hero-split" and end with "footer"
- ALWAYS include "cta" as second-to-last
- ALWAYS include "faq" before "cta"
- Include "trust-bar" if social proof exists
- For service businesses: include "process-steps"
- For SaaS/products: include "features" and optionally "comparison"
- Never include both "about" and "case-study" — pick the stronger one
- Total: 8-11 sections

Return ONLY a JSON array of strings. No explanation.`;

  const res = await geminiCall(prompt, geminiKey, 256);
  return normalizeSectionTypes(JSON.parse(res) as string[], brand);
}

// ─── Step 4: AI writes copy for all sections ────────────────────────────────────

export async function generateSectionCopy(
  brand: WebsiteBrand,
  sectionTypes: string[],
  geminiKey: string
): Promise<WebsiteSection[]> {
  const prompt = `You are an elite Conversion Copywriter and UX Writer at a premium agency.

Your writing philosophy:
- Headlines are BENEFIT-DRIVEN, not feature-driven. "Scale Without Hiring" not "Our Automation Platform"
- Every headline must pass the "So what?" test — the reader must instantly understand what's in it for THEM
- CTAs must explain what happens on click: "Book Your Free Strategy Call" not "Get Started"
- Body copy is concise, punchy, high-contrast. Short paragraphs. No filler.
- FAQ answers must address REAL objections prospects have, not softball questions

Brand context:
Company: ${brand.companyName}
Industry: ${brand.industry}
Niche: ${brand.niche}
Tone: ${brand.tone}
Description: ${brand.description}
Unique Value: ${brand.uniqueValue}
Services: ${brand.services.join(', ')}
Target Audience: ${brand.targetAudience}
Tagline: ${brand.tagline}
Social Proof: ${brand.socialProof || 'N/A'}
Evidence: ${brand.evidence.join(', ') || 'N/A'}
Primary Bottleneck: ${brand.strategy.primaryBottleneck}
Trust Layer: ${brand.strategy.trustLayer}
Education Layer: ${brand.strategy.educationLayer}
Conversion Moment: ${brand.strategy.conversionMoment}
Visual Direction: ${brand.strategy.visualDirection}

Write copy for these sections in exact order: ${sectionTypes.join(', ')}

Respond with ONLY a JSON array. Each object must follow this schema:

{
  "type": "section-type",
  "headline": "Benefit-driven headline, 3-8 words",
  "subheadline": "Supporting line that adds specificity or social proof, 10-20 words (optional)",
  "body": "1-2 paragraph body text (for about, case-study sections)",
  "items": [
    {
      "title": "Item title",
      "description": "2-3 sentence description",
      "icon": "single emoji that represents this item"
    }
  ],
  "cta": { "text": "Descriptive action — what happens on click", "href": "#contact" },
  "secondaryCta": { "text": "Lower-commitment alternative", "href": "#learn-more" },
  "stats": [
    { "value": "150+", "label": "Projects Delivered" }
  ]
}

Section-specific rules:

hero-split:
- Headline: 4-8 words, the core transformation promise
- Subheadline: 15-25 words adding specificity
- CTA: Primary high-commitment action
- SecondaryCta: Lower-commitment alternative (e.g. "See How It Works")

trust-bar:
- Items: 4-6 items with company/publication names as titles, relationship as description
- No headline needed (use "" as headline), no CTA

services:
- Items: 3-6 services, each with emoji icon, benefit-focused title, and 2-sentence description
- Headline: What category of value they deliver

features:
- Items: 4-6 features with emoji icons
- Focus on outcomes, not technical specs

process-steps:
- Items: 3-5 steps, numbered implicitly by order
- Title format: "Step verb" (e.g. "Discovery Call", "Custom Strategy", "Launch & Scale")
- Description: What happens and what the client can expect

benefits:
- Items: 3-6 outcome-focused benefits
- Title: The transformation, Description: How it manifests

stats:
- Stats array: 3-4 impressive statistics with short labels
- Headline: Brief contextual header

case-study:
- Headline: Result-focused
- Body: Brief narrative arc (challenge → approach → result)
- Stats: 2-3 key metrics from the case

comparison:
- Items: 4-6 differentiators
- Title: The comparison point, Description: Why this brand is better

testimonials:
- Items: 3 testimonials
- Title: "Name, Role at Company" (realistic but fictional if needed)
- Description: The testimonial quote — specific, emotional, result-oriented

about:
- Headline: Mission or origin story hook
- Body: 2 short paragraphs about company mission and approach

faq:
- Items: 5-6 questions that address REAL buying objections:
  - Pricing/cost concerns
  - Timeline expectations
  - "What if it doesn't work" risk
  - Comparison to competitors or DIY
  - Process/commitment questions
- Title: The question, Description: Direct honest answer

cta:
- Headline: Urgency + benefit in 5-8 words
- Subheadline: Risk-reversal or guarantee statement
- CTA: High-commitment primary action
- SecondaryCta: Alternative lower-commitment action

footer:
- Headline: company name
- Items: Navigation links as items (title: link text, description: href)`;

  const res = await geminiCall(prompt, geminiKey, 6144);
  return normalizeSections(JSON.parse(res) as WebsiteSection[], brand, sectionTypes);
}

// ─── Step 5: Assemble HTML preview ──────────────────────────────────────────────

export function assembleHtmlPreview(
  brand: WebsiteBrand,
  sections: WebsiteSection[]
): string {
  const c = brand.colors;
  const t = brand.typography;

  const fontUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(t.headingFont)}:wght@400;600;700;800;900&family=${encodeURIComponent(t.bodyFont)}:wght@300;400;500;600&display=swap`;

  const sectionHtmlParts = sections.map((s) => renderSectionHtml(s, brand));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${brand.companyName} — ${brand.tagline}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="${fontUrl}" rel="stylesheet" />
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            brand: {
              primary:   '${c.primary}',
              secondary: '${c.secondary}',
              accent:    '${c.accent}',
              bg:        '${c.background}',
              surface:   '${c.surface}',
              text:      '${c.text}',
              muted:     '${c.textMuted}',
            }
          },
          fontFamily: {
            heading: ['${t.headingFont}', 'ui-sans-serif', 'system-ui', 'sans-serif'],
            body:    ['${t.bodyFont}', 'ui-sans-serif', 'system-ui', 'sans-serif'],
          }
        }
      }
    }
  </script>
  <style>
    :root {
      --primary: ${c.primary};
      --secondary: ${c.secondary};
      --accent: ${c.accent};
      --bg: ${c.background};
      --surface: ${c.surface};
      --text: ${c.text};
      --text-muted: ${c.textMuted};
      --heading-font: '${t.headingFont}', sans-serif;
      --body-font: '${t.bodyFont}', sans-serif;
      --heading-weight: ${t.headingWeight};
    }

    *, *::before, *::after { box-sizing: border-box; }

    html { scroll-behavior: smooth; }

    body {
      margin: 0;
      background-color: var(--bg);
      color: var(--text);
      font-family: var(--body-font);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    h1, h2, h3, h4, h5 {
      font-family: var(--heading-font);
      font-weight: var(--heading-weight);
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    /* Fluid typography */
    .fluid-display {
      font-size: clamp(2.5rem, 5vw + 1rem, 5rem);
    }
    .fluid-h2 {
      font-size: clamp(1.875rem, 3vw + 0.5rem, 3.25rem);
    }
    .fluid-h3 {
      font-size: clamp(1.25rem, 1.5vw + 0.5rem, 1.75rem);
    }
    .fluid-body-lg {
      font-size: clamp(1.05rem, 1vw + 0.5rem, 1.35rem);
    }

    /* Buttons */
    .btn-primary {
      background-color: var(--primary);
      color: #fff;
      padding: 1rem 2.5rem;
      border-radius: 9999px;
      font-weight: 600;
      font-family: var(--body-font);
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      border: none;
      cursor: pointer;
    }
    .btn-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 8px 30px ${c.primary}40;
    }
    .btn-outline {
      border: 2px solid var(--primary);
      color: var(--primary);
      padding: 0.9rem 2.5rem;
      border-radius: 9999px;
      font-weight: 600;
      font-family: var(--body-font);
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      background: transparent;
      cursor: pointer;
    }
    .btn-outline:hover {
      background-color: var(--primary);
      color: #fff;
      transform: translateY(-1px);
    }
    .btn-white {
      background: #fff;
      color: var(--primary);
      padding: 1rem 2.5rem;
      border-radius: 9999px;
      font-weight: 700;
      font-family: var(--body-font);
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      border: none;
      cursor: pointer;
    }
    .btn-white:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 40px rgba(0,0,0,0.2);
    }
    .btn-ghost-white {
      border: 2px solid rgba(255,255,255,0.4);
      color: #fff;
      padding: 0.9rem 2.5rem;
      border-radius: 9999px;
      font-weight: 600;
      font-family: var(--body-font);
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      background: transparent;
      cursor: pointer;
    }
    .btn-ghost-white:hover {
      background: rgba(255,255,255,0.15);
      border-color: rgba(255,255,255,0.6);
    }

    /* Scroll reveal */
    .reveal {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1),
                  transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .reveal.visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* Staggered children */
    .stagger-children > * {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1),
                  transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .stagger-children.visible > *:nth-child(1) { transition-delay: 0.1s; }
    .stagger-children.visible > *:nth-child(2) { transition-delay: 0.2s; }
    .stagger-children.visible > *:nth-child(3) { transition-delay: 0.3s; }
    .stagger-children.visible > *:nth-child(4) { transition-delay: 0.4s; }
    .stagger-children.visible > *:nth-child(5) { transition-delay: 0.5s; }
    .stagger-children.visible > *:nth-child(6) { transition-delay: 0.6s; }
    .stagger-children.visible > * {
      opacity: 0;
      transform: translateY(20px);
    }
    .stagger-children.visible > * {
      opacity: 1;
      transform: translateY(0);
    }

    /* Gradient text utility */
    .gradient-text {
      background: linear-gradient(135deg, var(--primary), var(--accent));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    /* Mesh gradient background */
    .mesh-gradient {
      background:
        radial-gradient(ellipse at 20% 50%, ${c.primary}15 0%, transparent 50%),
        radial-gradient(ellipse at 80% 20%, ${c.secondary}12 0%, transparent 50%),
        radial-gradient(ellipse at 50% 80%, ${c.accent}08 0%, transparent 50%),
        var(--bg);
    }

    /* Noise texture overlay */
    .noise-overlay::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E");
      pointer-events: none;
      z-index: 0;
    }
    .noise-overlay > * {
      position: relative;
      z-index: 1;
    }

    /* Subtle pattern */
    .dot-pattern {
      background-image: radial-gradient(${c.text}08 1px, transparent 1px);
      background-size: 24px 24px;
    }

    /* Card hover */
    .card-hover {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .card-hover:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 60px ${c.primary}12;
    }
  </style>
</head>
<body>
  ${sectionHtmlParts.join('\n\n')}

  <script>
    // Scroll reveal with IntersectionObserver
    document.addEventListener('DOMContentLoaded', () => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
      );

      document.querySelectorAll('.reveal, .stagger-children').forEach((el) => {
        observer.observe(el);
      });
    });
  </script>
</body>
</html>`;
}

// ─── Section renderers ──────────────────────────────────────────────────────────

function renderSectionHtml(section: WebsiteSection, brand: WebsiteBrand): string {
  const c = brand.colors;
  const t = brand.typography;

  // Pick a hero image if available
  const heroImg = brand.extractedImages[0] || '';
  const secondaryImg = brand.extractedImages[1] || '';

  switch (section.type) {
    // ── HERO SPLIT ──────────────────────────────────────────────────────────────
    case 'hero-split':
    case 'hero':
      return `<!-- Hero Split -->
<section class="min-h-screen relative mesh-gradient noise-overlay overflow-hidden">
  <div class="max-w-7xl mx-auto px-6 lg:px-8 min-h-screen flex items-center">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center w-full py-24 lg:py-0">

      <!-- Left: Copy -->
      <div class="reveal max-w-xl">
        <div
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8"
          style="background: ${c.accent}15; color: ${c.accent}; border: 1px solid ${c.accent}20;"
        >
          <span style="width:6px;height:6px;border-radius:50%;background:${c.accent};display:inline-block"></span>
          ${brand.tagline}
        </div>

        <h1 class="fluid-display font-heading tracking-tight mb-6" style="font-weight:${t.headingWeight}">
          ${section.headline}
        </h1>

        ${section.subheadline ? `
        <p class="fluid-body-lg mb-10 leading-relaxed" style="color: ${c.textMuted}; max-width: 520px;">
          ${section.subheadline}
        </p>` : ''}

        <div class="flex flex-wrap gap-4 items-center">
          ${section.cta ? `<a href="${section.cta.href}" class="btn-primary">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>` : ''}
          ${section.secondaryCta ? `<a href="${section.secondaryCta.href}" class="btn-outline">${section.secondaryCta.text}</a>` : ''}
        </div>

        ${brand.socialProof ? `
        <div class="mt-12 pt-8" style="border-top: 1px solid ${c.text}10;">
          <p class="text-sm font-medium" style="color: ${c.textMuted}">${brand.socialProof}</p>
        </div>` : ''}
      </div>

      <!-- Right: Visual -->
      <div class="reveal hidden lg:block" style="transition-delay: 0.2s">
        <div class="relative">
          ${heroImg ? `
          <div class="rounded-2xl overflow-hidden shadow-2xl" style="aspect-ratio: 4/3;">
            <img src="${heroImg}" alt="${brand.companyName}" style="width:100%;height:100%;object-fit:cover;" />
          </div>` : `
          <div
            class="rounded-2xl overflow-hidden"
            style="aspect-ratio: 4/3; background: linear-gradient(135deg, ${c.primary}, ${c.secondary}); display:flex; align-items:center; justify-content:center;"
          >
            <div style="text-align:center; color:rgba(255,255,255,0.15); font-family:var(--heading-font); font-weight:900; font-size:8rem; line-height:1;">
              ${brand.companyName.charAt(0)}
            </div>
          </div>`}
          <!-- Floating accent element -->
          <div
            class="absolute -bottom-4 -left-4 w-24 h-24 rounded-2xl -z-10"
            style="background: ${c.accent}20;"
          ></div>
          <div
            class="absolute -top-4 -right-4 w-16 h-16 rounded-xl -z-10"
            style="background: ${c.primary}15;"
          ></div>
        </div>
      </div>

    </div>
  </div>
</section>`;

    // ── TRUST BAR ───────────────────────────────────────────────────────────────
    case 'trust-bar':
      return `<!-- Trust Bar -->
<section class="py-12 lg:py-16 px-6 relative" style="background: ${c.surface};">
  <div class="max-w-7xl mx-auto reveal">
    ${section.headline ? `<p class="text-center text-sm font-semibold tracking-widest uppercase mb-8" style="color: ${c.textMuted}; letter-spacing: 0.15em;">${section.headline}</p>` : `<p class="text-center text-sm font-semibold tracking-widest uppercase mb-8" style="color: ${c.textMuted}; letter-spacing: 0.15em;">Trusted by industry leaders</p>`}
    <div class="flex flex-wrap justify-center items-center gap-x-12 gap-y-6 stagger-children visible">
      ${(section.items || []).map((item) => `
      <div class="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
        <span class="text-2xl">${item.icon || '◆'}</span>
        <span class="font-semibold text-base whitespace-nowrap" style="color: ${c.text}">${item.title}</span>
      </div>`).join('')}
    </div>
  </div>
</section>`;

    // ── SERVICES (Bento Grid) ───────────────────────────────────────────────────
    case 'services':
      return `<!-- Services — Bento Grid -->
<section class="py-28 lg:py-36 px-6 dot-pattern relative" style="background: ${c.background}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal max-w-2xl mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">What we do</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
      ${(section.items || []).map((item, i) => {
        // First item is large (spans 2 cols on lg), rest are standard
        const isLarge = i === 0;
        return `
      <div
        class="card-hover group p-8 lg:p-10 rounded-2xl ${isLarge ? 'lg:col-span-2 lg:row-span-1' : ''}"
        style="background: ${c.surface}; border: 1px solid ${c.text}06;"
      >
        <div
          class="w-12 h-12 rounded-xl mb-6 flex items-center justify-center text-xl transition-transform group-hover:scale-110"
          style="background: ${c.primary}12;"
        >
          ${item.icon || ['⚡', '🎯', '🚀', '💎', '🔥', '✨'][i % 6]}
        </div>
        <h3 class="fluid-h3 font-heading mb-3" style="color: ${c.text}">${item.title}</h3>
        <p class="leading-relaxed" style="color: ${c.textMuted}; font-size: 1.05rem;">${item.description}</p>
      </div>`;
      }).join('')}
    </div>

    ${section.cta ? `
    <div class="mt-16 reveal">
      <a href="${section.cta.href}" class="btn-primary">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>
    </div>` : ''}

  </div>
</section>`;

    // ── FEATURES ─────────────────────────────────────────────────────────────────
    case 'features':
      return `<!-- Features -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.surface}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal text-center max-w-3xl mx-auto mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Features</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 stagger-children">
      ${(section.items || []).map((item, i) => `
      <div class="card-hover group p-8 rounded-2xl" style="background: ${c.background}; border: 1px solid ${c.text}06;">
        <div
          class="w-14 h-14 rounded-2xl mb-6 flex items-center justify-center text-2xl transition-all group-hover:scale-110"
          style="background: linear-gradient(135deg, ${c.primary}15, ${c.accent}10);"
        >
          ${item.icon || ['⚙️', '📊', '🔒', '⚡', '🎨', '📱'][i % 6]}
        </div>
        <h3 class="fluid-h3 font-heading mb-3" style="color: ${c.text}">${item.title}</h3>
        <p class="leading-relaxed" style="color: ${c.textMuted}">${item.description}</p>
      </div>`).join('')}
    </div>

  </div>
</section>`;

    // ── PROCESS STEPS ───────────────────────────────────────────────────────────
    case 'process-steps':
      return `<!-- Process Steps -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.background}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal text-center max-w-3xl mx-auto mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">How it works</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-${Math.min((section.items || []).length, 4)} gap-8 lg:gap-6 stagger-children">
      ${(section.items || []).map((item, i) => `
      <div class="relative group">
        <!-- Step number -->
        <div
          class="text-7xl font-heading mb-6 transition-colors"
          style="font-weight: 900; color: ${c.primary}12; group-hover:color: ${c.primary}25;"
        >
          ${String(i + 1).padStart(2, '0')}
        </div>
        <!-- Connector line (hidden on last) -->
        ${i < (section.items || []).length - 1 ? `<div class="hidden lg:block absolute top-8 left-full w-full h-px" style="background: linear-gradient(to right, ${c.primary}20, transparent);"></div>` : ''}
        <h3 class="fluid-h3 font-heading mb-3" style="color: ${c.text}">${item.title}</h3>
        <p class="leading-relaxed" style="color: ${c.textMuted}; max-width: 320px;">${item.description}</p>
      </div>`).join('')}
    </div>

    ${section.cta ? `
    <div class="mt-20 text-center reveal">
      <a href="${section.cta.href}" class="btn-primary">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>
    </div>` : ''}

  </div>
</section>`;

    // ── BENEFITS ─────────────────────────────────────────────────────────────────
    case 'benefits':
      return `<!-- Benefits -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.surface}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal max-w-2xl mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Why it matters</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 stagger-children">
      ${(section.items || []).map((item, i) => `
      <div class="card-hover flex gap-5 p-8 rounded-2xl" style="background: ${c.background}; border: 1px solid ${c.text}06;">
        <div
          class="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-xl"
          style="background: ${c.primary}10;"
        >
          ${item.icon || ['✓', '↗', '★', '◆', '▸', '●'][i % 6]}
        </div>
        <div>
          <h3 class="font-heading text-lg font-bold mb-2" style="color: ${c.text}">${item.title}</h3>
          <p class="leading-relaxed" style="color: ${c.textMuted}">${item.description}</p>
        </div>
      </div>`).join('')}
    </div>

  </div>
</section>`;

    // ── STATS ────────────────────────────────────────────────────────────────────
    case 'stats':
      return `<!-- Stats Strip -->
<section class="py-20 lg:py-24 px-6 relative noise-overlay" style="background: linear-gradient(135deg, ${c.primary}, ${c.secondary});">
  <div class="max-w-7xl mx-auto">
    ${section.headline ? `<p class="text-center text-sm font-semibold tracking-widest uppercase mb-12" style="color: rgba(255,255,255,0.7); letter-spacing: 0.15em;">${section.headline}</p>` : ''}
    <div class="grid grid-cols-2 lg:grid-cols-${Math.min((section.stats || section.items || []).length, 4)} gap-8 lg:gap-12 stagger-children">
      ${(section.stats || section.items || []).map((item) => {
        const val = 'value' in item ? (item as any).value : item.title;
        const label = 'label' in item ? (item as any).label : item.description;
        return `
      <div class="text-center">
        <div class="font-heading text-white mb-2" style="font-size: clamp(2.5rem, 4vw, 4rem); font-weight: 900; line-height: 1;">${val}</div>
        <div class="text-sm font-medium" style="color: rgba(255,255,255,0.7);">${label}</div>
      </div>`;
      }).join('')}
    </div>
  </div>
</section>`;

    // ── CASE STUDY ──────────────────────────────────────────────────────────────
    case 'case-study':
      return `<!-- Case Study -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.background}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Case Study</p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 items-start reveal">

      <!-- Left 3/5: narrative -->
      <div class="lg:col-span-3">
        <h2 class="fluid-h2 font-heading mb-8" style="color: ${c.text}">${section.headline}</h2>
        ${section.body ? `<div style="color: ${c.textMuted}; font-size: 1.1rem; line-height: 1.8;">${section.body.split('\n').map(p => `<p class="mb-4">${p}</p>`).join('')}</div>` : ''}
        ${section.cta ? `<a href="${section.cta.href}" class="btn-primary mt-8 inline-flex">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>` : ''}
      </div>

      <!-- Right 2/5: metrics cards -->
      <div class="lg:col-span-2 space-y-4">
        ${(section.stats || section.items || []).map((item) => {
          const val = 'value' in item ? (item as any).value : item.title;
          const label = 'label' in item ? (item as any).label : item.description;
          return `
        <div class="p-6 rounded-2xl" style="background: ${c.surface}; border: 1px solid ${c.text}06;">
          <div class="font-heading gradient-text mb-1" style="font-size: 2.5rem; font-weight: 900; line-height: 1;">${val}</div>
          <div class="text-sm font-medium" style="color: ${c.textMuted}">${label}</div>
        </div>`;
        }).join('')}
      </div>

    </div>
  </div>
</section>`;

    // ── COMPARISON ──────────────────────────────────────────────────────────────
    case 'comparison':
      return `<!-- Comparison -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.surface}">
  <div class="max-w-5xl mx-auto">

    <div class="reveal text-center max-w-3xl mx-auto mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Why choose us</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="space-y-4 stagger-children">
      ${(section.items || []).map((item) => `
      <div class="card-hover flex items-start gap-5 p-6 lg:p-8 rounded-2xl" style="background: ${c.background}; border: 1px solid ${c.text}06;">
        <div
          class="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-0.5"
          style="background: ${c.primary}; color: #fff; font-weight: 700;"
        >
          ✓
        </div>
        <div>
          <h3 class="font-heading text-lg font-bold mb-1" style="color: ${c.text}">${item.title}</h3>
          <p style="color: ${c.textMuted}">${item.description}</p>
        </div>
      </div>`).join('')}
    </div>

  </div>
</section>`;

    // ── TESTIMONIALS (Asymmetric) ───────────────────────────────────────────────
    case 'testimonials':
      const testimonialItems = section.items || [];
      return `<!-- Testimonials -->
<section class="py-28 lg:py-36 px-6 relative dot-pattern" style="background: ${c.background}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">What clients say</p>
      <h2 class="fluid-h2 font-heading" style="color: ${c.text}">${section.headline}</h2>
    </div>

    <!-- Asymmetric 2/3 + 1/3 layout -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-children">
      ${testimonialItems[0] ? `
      <!-- Featured testimonial: spans 2 cols -->
      <div class="lg:col-span-2 p-10 lg:p-12 rounded-2xl relative" style="background: ${c.surface}; border: 1px solid ${c.text}06;">
        <div class="text-5xl font-heading leading-none mb-6" style="color: ${c.primary}30;">&ldquo;</div>
        <p class="text-xl lg:text-2xl leading-relaxed mb-8" style="color: ${c.text}; font-weight: 400;">
          ${testimonialItems[0].description}
        </p>
        <div>
          <div class="font-heading font-bold" style="color: ${c.text}">${testimonialItems[0].title.split(',')[0]}</div>
          <div class="text-sm" style="color: ${c.textMuted}">${testimonialItems[0].title.includes(',') ? testimonialItems[0].title.split(',').slice(1).join(',').trim() : ''}</div>
        </div>
      </div>` : ''}

      <!-- Stacked smaller testimonials -->
      <div class="space-y-6">
        ${testimonialItems.slice(1).map((item) => `
        <div class="p-8 rounded-2xl" style="background: ${c.surface}; border: 1px solid ${c.text}06;">
          <p class="leading-relaxed mb-6" style="color: ${c.text}; font-size: 1.05rem;">
            &ldquo;${item.description}&rdquo;
          </p>
          <div>
            <div class="font-heading font-bold text-sm" style="color: ${c.text}">${item.title.split(',')[0]}</div>
            <div class="text-xs" style="color: ${c.textMuted}">${item.title.includes(',') ? item.title.split(',').slice(1).join(',').trim() : ''}</div>
          </div>
        </div>`).join('')}
      </div>
    </div>

  </div>
</section>`;

    // ── ABOUT ────────────────────────────────────────────────────────────────────
    case 'about':
      return `<!-- About -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.surface}">
  <div class="max-w-7xl mx-auto">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">

      <!-- Visual -->
      <div class="reveal order-2 lg:order-1">
        <div class="relative">
          ${secondaryImg ? `
          <div class="rounded-2xl overflow-hidden shadow-xl" style="aspect-ratio: 5/4;">
            <img src="${secondaryImg}" alt="${brand.companyName}" style="width:100%;height:100%;object-fit:cover;" />
          </div>` : `
          <div
            class="rounded-2xl"
            style="aspect-ratio: 5/4; background: linear-gradient(160deg, ${c.primary}20, ${c.secondary}15, ${c.accent}10); display:flex; align-items:center; justify-content:center;"
          >
            <div style="color: ${c.primary}20; font-family:var(--heading-font); font-weight:900; font-size:10rem; line-height:1;">
              ${brand.companyName.charAt(0)}
            </div>
          </div>`}
          <div
            class="absolute -bottom-6 -right-6 w-32 h-32 rounded-2xl -z-10"
            style="background: ${c.accent}12;"
          ></div>
        </div>
      </div>

      <!-- Copy -->
      <div class="reveal order-1 lg:order-2">
        <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">About us</p>
        <h2 class="fluid-h2 font-heading mb-8" style="color: ${c.text}">${section.headline}</h2>
        ${section.body ? `<div style="color: ${c.textMuted}; font-size: 1.1rem; line-height: 1.85;">${section.body.split('\n').filter(Boolean).map(p => `<p class="mb-4">${p}</p>`).join('')}</div>` : ''}
        ${section.cta ? `<a href="${section.cta.href}" class="btn-primary mt-6 inline-flex">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>` : ''}
      </div>

    </div>
  </div>
</section>`;

    // ── PRICING ──────────────────────────────────────────────────────────────────
    case 'pricing':
      return `<!-- Pricing -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.background}">
  <div class="max-w-6xl mx-auto">

    <div class="reveal text-center max-w-3xl mx-auto mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Pricing</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="grid grid-cols-1 md:grid-cols-${Math.min((section.items || []).length, 3)} gap-6 stagger-children">
      ${(section.items || []).map((item, i, arr) => {
        const isFeatured = i === Math.floor(arr.length / 2);
        return `
      <div
        class="card-hover p-8 lg:p-10 rounded-2xl relative ${isFeatured ? 'lg:scale-105' : ''}"
        style="background: ${isFeatured ? c.primary : c.surface}; color: ${isFeatured ? '#fff' : c.text}; border: ${isFeatured ? 'none' : `1px solid ${c.text}08`}; ${isFeatured ? `box-shadow: 0 25px 60px ${c.primary}30;` : ''}"
      >
        ${isFeatured ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold" style="background: ${c.accent}; color: #fff;">Most Popular</div>` : ''}
        <h3 class="font-heading text-xl font-bold mb-2">${item.title}</h3>
        <p class="mb-8 leading-relaxed" style="opacity: 0.8;">${item.description}</p>
        <a
          href="#contact"
          class="${isFeatured ? 'btn-white' : 'btn-primary'}"
          style="width: 100%; justify-content: center;"
        >
          ${section.cta?.text || 'Get Started'} <span aria-hidden="true">&rarr;</span>
        </a>
      </div>`;
      }).join('')}
    </div>

  </div>
</section>`;

    // ── FAQ ──────────────────────────────────────────────────────────────────────
    case 'faq':
      return `<!-- FAQ -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.surface}">
  <div class="max-w-3xl mx-auto">

    <div class="reveal text-center mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">FAQ</p>
      <h2 class="fluid-h2 font-heading" style="color: ${c.text}">${section.headline}</h2>
    </div>

    <div class="space-y-3 stagger-children">
      ${(section.items || []).map((item) => `
      <details class="group rounded-2xl overflow-hidden" style="background: ${c.background}; border: 1px solid ${c.text}06;">
        <summary
          class="flex justify-between items-center cursor-pointer p-6 lg:p-8 font-heading font-bold text-left select-none"
          style="color: ${c.text}; font-size: 1.05rem; list-style: none;"
        >
          <span class="pr-4">${item.title}</span>
          <span
            class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm transition-transform group-open:rotate-45"
            style="background: ${c.primary}10; color: ${c.primary};"
          >
            +
          </span>
        </summary>
        <div class="px-6 lg:px-8 pb-6 lg:pb-8" style="color: ${c.textMuted}; line-height: 1.8;">
          ${item.description}
        </div>
      </details>`).join('')}
    </div>

  </div>
</section>`;

    // ── CTA (Dark, focused) ─────────────────────────────────────────────────────
    case 'cta':
      return `<!-- Final CTA -->
<section class="py-28 lg:py-36 px-6 relative noise-overlay overflow-hidden" style="background: linear-gradient(160deg, #0a0a0a, ${c.primary}30, #0a0a0a);">
  <!-- Ambient glow -->
  <div class="absolute inset-0 opacity-40" style="background: radial-gradient(ellipse at 50% 50%, ${c.primary}20, transparent 70%);"></div>

  <div class="max-w-3xl mx-auto text-center relative reveal">
    <h2
      class="font-heading mb-6"
      style="color: #fff; font-weight: ${t.headingWeight}; font-size: clamp(2rem, 4vw + 0.5rem, 3.5rem); line-height: 1.1;"
    >
      ${section.headline}
    </h2>
    ${section.subheadline ? `<p class="text-lg mb-12 leading-relaxed" style="color: rgba(255,255,255,0.65); max-width: 540px; margin-left:auto; margin-right:auto;">${section.subheadline}</p>` : ''}
    <div class="flex flex-wrap gap-4 justify-center">
      ${section.cta ? `<a href="${section.cta.href}" class="btn-white">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>` : ''}
      ${section.secondaryCta ? `<a href="${section.secondaryCta.href}" class="btn-ghost-white">${section.secondaryCta.text}</a>` : ''}
    </div>
  </div>
</section>`;

    // ── CONTACT ─────────────────────────────────────────────────────────────────
    case 'contact':
      return `<!-- Contact -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.background}">
  <div class="max-w-2xl mx-auto">

    <div class="reveal text-center mb-16">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Get in touch</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <form class="space-y-5 reveal" onsubmit="event.preventDefault()">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <input
          class="w-full px-5 py-4 rounded-xl text-base outline-none transition-shadow focus:shadow-lg"
          placeholder="Your Name"
          style="background: ${c.surface}; border: 1px solid ${c.text}10; color: ${c.text}; font-family: var(--body-font);"
        />
        <input
          class="w-full px-5 py-4 rounded-xl text-base outline-none transition-shadow focus:shadow-lg"
          placeholder="Email Address"
          type="email"
          style="background: ${c.surface}; border: 1px solid ${c.text}10; color: ${c.text}; font-family: var(--body-font);"
        />
      </div>
      <textarea
        class="w-full px-5 py-4 rounded-xl text-base outline-none transition-shadow focus:shadow-lg"
        rows="5"
        placeholder="Tell us about your project..."
        style="background: ${c.surface}; border: 1px solid ${c.text}10; color: ${c.text}; font-family: var(--body-font); resize: vertical;"
      ></textarea>
      <button class="btn-primary w-full py-4 justify-center" type="submit">
        ${section.cta?.text || 'Send Message'} <span aria-hidden="true">&rarr;</span>
      </button>
    </form>

  </div>
</section>`;

    // ── PORTFOLIO ────────────────────────────────────────────────────────────────
    case 'portfolio':
      return `<!-- Portfolio -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.surface}">
  <div class="max-w-7xl mx-auto">

    <div class="reveal text-center max-w-3xl mx-auto mb-20">
      <p class="text-sm font-semibold tracking-widest uppercase mb-4" style="color: ${c.accent}; letter-spacing: 0.15em;">Our Work</p>
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg leading-relaxed" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
      ${(section.items || []).map((item, i) => {
        const img = brand.extractedImages[i + 2] || '';
        return `
      <div class="card-hover group rounded-2xl overflow-hidden relative" style="aspect-ratio: 4/3;">
        ${img ? `
        <img src="${img}" alt="${item.title}" style="width:100%;height:100%;object-fit:cover;transition:transform 0.5s;" class="group-hover:scale-105" />
        ` : `
        <div style="width:100%;height:100%;background:linear-gradient(135deg,${c.primary}${20 + i * 8},${c.secondary}${15 + i * 5});"></div>
        `}
        <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%);"></div>
        <div class="absolute bottom-0 left-0 right-0 p-6">
          <h3 class="text-white font-heading font-bold text-lg mb-1">${item.title}</h3>
          <p class="text-white text-sm" style="opacity: 0.75;">${item.description}</p>
        </div>
      </div>`;
      }).join('')}
    </div>

  </div>
</section>`;

    // ── FOOTER (Multi-column) ───────────────────────────────────────────────────
    case 'footer':
      return `<!-- Footer -->
<footer class="py-16 lg:py-20 px-6" style="background: #0a0a0a;">
  <div class="max-w-7xl mx-auto">

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
      <!-- Brand column -->
      <div class="lg:col-span-1">
        <div class="font-heading text-white text-2xl mb-4" style="font-weight: ${t.headingWeight};">${brand.companyName}</div>
        <p class="text-sm leading-relaxed mb-6" style="color: rgba(255,255,255,0.5);">${brand.description}</p>
      </div>

      <!-- Navigation columns from items -->
      ${(() => {
        const items = section.items || [];
        const cols = [items.slice(0, Math.ceil(items.length / 3)), items.slice(Math.ceil(items.length / 3), Math.ceil(items.length * 2 / 3)), items.slice(Math.ceil(items.length * 2 / 3))];
        return cols.filter(col => col.length > 0).map((col, colIdx) => `
      <div>
        <h4 class="text-white text-sm font-semibold tracking-widest uppercase mb-6" style="letter-spacing: 0.15em;">${['Company', 'Services', 'Connect'][colIdx] || 'Links'}</h4>
        <ul class="space-y-3">
          ${col.map(item => `<li><a href="${item.description || '#'}" class="text-sm transition-colors hover:text-white" style="color: rgba(255,255,255,0.5);">${item.title}</a></li>`).join('')}
        </ul>
      </div>`).join('');
      })()}
    </div>

    <!-- Bottom bar -->
    <div class="pt-8 flex flex-col md:flex-row justify-between items-center gap-4" style="border-top: 1px solid rgba(255,255,255,0.08);">
      <p class="text-xs" style="color: rgba(255,255,255,0.35);">&copy; ${new Date().getFullYear()} ${brand.companyName}. All rights reserved.</p>
      <div class="flex gap-6">
        <a href="#" class="text-xs transition-colors hover:text-white" style="color: rgba(255,255,255,0.35);">Privacy Policy</a>
        <a href="#" class="text-xs transition-colors hover:text-white" style="color: rgba(255,255,255,0.35);">Terms of Service</a>
        <a href="#" class="text-xs transition-colors hover:text-white" style="color: rgba(255,255,255,0.35);">Imprint</a>
      </div>
    </div>

  </div>
</footer>`;

    // ── DEFAULT FALLBACK ────────────────────────────────────────────────────────
    default:
      return `<!-- ${section.type} -->
<section class="py-28 lg:py-36 px-6 relative" style="background: ${c.background}">
  <div class="max-w-5xl mx-auto">
    <div class="reveal text-center max-w-3xl mx-auto">
      <h2 class="fluid-h2 font-heading mb-6" style="color: ${c.text}">${section.headline}</h2>
      ${section.subheadline ? `<p class="fluid-body-lg mb-8" style="color: ${c.textMuted}">${section.subheadline}</p>` : ''}
      ${section.body ? `<p class="leading-relaxed" style="color: ${c.textMuted}; font-size: 1.1rem;">${section.body}</p>` : ''}
      ${section.cta ? `<a href="${section.cta.href}" class="btn-primary mt-10 inline-flex">${section.cta.text} <span aria-hidden="true">&rarr;</span></a>` : ''}
    </div>
    ${(section.items || []).length > 0 ? `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 stagger-children">
      ${(section.items || []).map((item) => `
      <div class="card-hover p-8 rounded-2xl" style="background: ${c.surface}; border: 1px solid ${c.text}06;">
        <h3 class="font-heading text-lg font-bold mb-2" style="color: ${c.text}">${item.title}</h3>
        <p style="color: ${c.textMuted}">${item.description}</p>
      </div>`).join('')}
    </div>` : ''}
  </div>
</section>`;
  }
}

// ─── Step 6: Assemble React export files ────────────────────────────────────────

export function assembleReactExport(
  brand: WebsiteBrand,
  sections: WebsiteSection[]
): Record<string, string> {
  const files: Record<string, string> = {};
  const c = brand.colors;
  const t = brand.typography;

  // ── brand tokens ──
  files['src/lib/brand.ts'] = `// Auto-generated brand tokens — ${brand.companyName}
export const brand = {
  name: '${escStr(brand.companyName)}',
  tagline: '${escStr(brand.tagline)}',
  description: '${escStr(brand.description)}',
  colors: {
    primary:   '${c.primary}',
    secondary: '${c.secondary}',
    accent:    '${c.accent}',
    background:'${c.background}',
    surface:   '${c.surface}',
    text:      '${c.text}',
    textMuted: '${c.textMuted}',
  },
  fonts: {
    heading:       '${t.headingFont}',
    body:          '${t.bodyFont}',
    headingWeight: '${t.headingWeight}',
    style:         '${t.style}',
  },
} as const;

export type Brand = typeof brand;
`;

  // ── section data ──
  files['src/lib/sections.ts'] = `// Auto-generated section data
import type { WebsiteSection } from './types';

export const sections: WebsiteSection[] = ${JSON.stringify(sections, null, 2)};
`;

  // ── shared types ──
  files['src/lib/types.ts'] = `export interface WebsiteSection {
  type: string;
  headline: string;
  subheadline?: string;
  body?: string;
  items?: Array<{ title: string; description: string; icon?: string }>;
  cta?: { text: string; href: string };
  secondaryCta?: { text: string; href: string };
  image?: string;
  stats?: Array<{ value: string; label: string }>;
}
`;

  // ── individual section components ──
  const componentMap: Record<string, string> = {};
  const sectionImports: string[] = [];
  const sectionUsages: string[] = [];

  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const name = toPascalCase(s.type) + 'Section';
    if (componentMap[name]) continue; // skip duplicates
    componentMap[name] = true as any;

    sectionImports.push(`import { ${name} } from './sections/${name}';`);
    sectionUsages.push(`      <${name} data={sections[${i}]} />`);
    files[`src/sections/${name}.tsx`] = generateReactComponent(s, brand, name);
  }

  // ── App.tsx ──
  files['src/App.tsx'] = `import React, { useEffect } from 'react';
import { sections } from './lib/sections';
${sectionImports.join('\n')}

export default function App() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    document.querySelectorAll('.reveal, .stagger-children').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <main>
${sectionUsages.join('\n')}
    </main>
  );
}
`;

  // ── main.tsx ──
  files['src/main.tsx'] = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

  // ── index.css ──
  files['src/index.css'] = `@import 'tailwindcss';

:root {
  --primary: ${c.primary};
  --secondary: ${c.secondary};
  --accent: ${c.accent};
  --bg: ${c.background};
  --surface: ${c.surface};
  --text: ${c.text};
  --text-muted: ${c.textMuted};
  --heading-font: '${t.headingFont}', sans-serif;
  --body-font: '${t.bodyFont}', sans-serif;
  --heading-weight: ${t.headingWeight};
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }

body {
  margin: 0;
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--body-font);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4, h5 {
  font-family: var(--heading-font);
  font-weight: var(--heading-weight);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.reveal {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1),
              transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}
.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}

.stagger-children > * {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1),
              transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}
.stagger-children.visible > *:nth-child(1) { transition-delay: 0.1s; }
.stagger-children.visible > *:nth-child(2) { transition-delay: 0.2s; }
.stagger-children.visible > *:nth-child(3) { transition-delay: 0.3s; }
.stagger-children.visible > *:nth-child(4) { transition-delay: 0.4s; }
.stagger-children.visible > *:nth-child(5) { transition-delay: 0.5s; }
.stagger-children.visible > *:nth-child(6) { transition-delay: 0.6s; }
.stagger-children.visible > * {
  opacity: 1;
  transform: translateY(0);
}

.gradient-text {
  background: linear-gradient(135deg, var(--primary), var(--accent));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
`;

  // ── tailwind.config.ts ──
  files['tailwind.config.ts'] = `import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary:   '${c.primary}',
          secondary: '${c.secondary}',
          accent:    '${c.accent}',
          bg:        '${c.background}',
          surface:   '${c.surface}',
          text:      '${c.text}',
          muted:     '${c.textMuted}',
        }
      },
      fontFamily: {
        heading: ['${t.headingFont}', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body:    ['${t.bodyFont}', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: [],
} satisfies Config;
`;

  // ── index.html ──
  files['index.html'] = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${brand.companyName} — ${brand.tagline}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(t.headingFont)}:wght@400;600;700;800;900&family=${encodeURIComponent(t.bodyFont)}:wght@300;400;500;600&display=swap" rel="stylesheet" />
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
`;

  // ── package.json ──
  files['package.json'] = `{
  "name": "${brand.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-website",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0"
  }
}
`;

  // ── tsconfig.json ──
  files['tsconfig.json'] = `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"]
}
`;

  // ── vite.config.ts ──
  files['vite.config.ts'] = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`;

  // ── README.md ──
  files['README.md'] = `# ${brand.companyName} Website

Generated by Medientrupp Website Generator.

## Setup

\`\`\`bash
npm install
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
\`\`\`

## Tech Stack

- React 19 + TypeScript
- Tailwind CSS 4
- Vite 6
- Fonts: ${t.headingFont} + ${t.bodyFont}
`;

  return files;
}

// ── React component generator ───────────────────────────────────────────────────

function generateReactComponent(
  section: WebsiteSection,
  brand: WebsiteBrand,
  componentName: string
): string {
  const c = brand.colors;
  const t = brand.typography;

  // Each component receives its section data as a prop
  const propsType = `{ data: WebsiteSection }`;

  switch (section.type) {
    case 'hero-split':
    case 'hero':
      return `import React from 'react';
import type { WebsiteSection } from '../lib/types';
import { brand } from '../lib/brand';

export function ${componentName}({ data }: ${propsType}) {
  return (
    <section
      className="min-h-screen relative overflow-hidden"
      style={{
        background: \`
          radial-gradient(ellipse at 20% 50%, \${brand.colors.primary}15 0%, transparent 50%),
          radial-gradient(ellipse at 80% 20%, \${brand.colors.secondary}12 0%, transparent 50%),
          radial-gradient(ellipse at 50% 80%, \${brand.colors.accent}08 0%, transparent 50%),
          \${brand.colors.background}
        \`,
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 min-h-screen flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center w-full py-24 lg:py-0">
          <div className="reveal max-w-xl">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold mb-8"
              style={{ background: \`\${brand.colors.accent}15\`, color: brand.colors.accent, border: \`1px solid \${brand.colors.accent}20\` }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: brand.colors.accent }} />
              {brand.tagline}
            </div>
            <h1
              className="font-heading tracking-tight mb-6"
              style={{ fontSize: 'clamp(2.5rem, 5vw + 1rem, 5rem)', fontWeight: brand.fonts.headingWeight, lineHeight: 1.1 }}
            >
              {data.headline}
            </h1>
            {data.subheadline && (
              <p className="mb-10 leading-relaxed" style={{ fontSize: 'clamp(1.05rem, 1vw + 0.5rem, 1.35rem)', color: brand.colors.textMuted, maxWidth: 520 }}>
                {data.subheadline}
              </p>
            )}
            <div className="flex flex-wrap gap-4 items-center">
              {data.cta && (
                <a
                  href={data.cta.href}
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-full font-semibold text-white transition-all hover:-translate-y-0.5"
                  style={{ background: brand.colors.primary, boxShadow: \`0 8px 30px \${brand.colors.primary}30\` }}
                >
                  {data.cta.text} <span aria-hidden="true">&rarr;</span>
                </a>
              )}
              {data.secondaryCta && (
                <a
                  href={data.secondaryCta.href}
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-full font-semibold transition-all hover:-translate-y-0.5"
                  style={{ border: \`2px solid \${brand.colors.primary}\`, color: brand.colors.primary }}
                >
                  {data.secondaryCta.text}
                </a>
              )}
            </div>
          </div>
          <div className="reveal hidden lg:block" style={{ transitionDelay: '0.2s' }}>
            <div
              className="rounded-2xl overflow-hidden"
              style={{ aspectRatio: '4/3', background: \`linear-gradient(135deg, \${brand.colors.primary}, \${brand.colors.secondary})\`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <div style={{ color: 'rgba(255,255,255,0.15)', fontFamily: 'var(--heading-font)', fontWeight: 900, fontSize: '8rem', lineHeight: 1 }}>
                {brand.name.charAt(0)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
`;

    case 'footer':
      return `import React from 'react';
import type { WebsiteSection } from '../lib/types';
import { brand } from '../lib/brand';

export function ${componentName}({ data }: ${propsType}) {
  const items = data.items || [];
  const third = Math.ceil(items.length / 3);
  const cols = [items.slice(0, third), items.slice(third, third * 2), items.slice(third * 2)];
  const colNames = ['Company', 'Services', 'Connect'];

  return (
    <footer className="py-16 lg:py-20 px-6" style={{ background: '#0a0a0a' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div>
            <div className="font-heading text-white text-2xl mb-4" style={{ fontWeight: brand.fonts.headingWeight }}>
              {brand.name}
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {brand.description}
            </p>
          </div>
          {cols.filter(c => c.length > 0).map((col, idx) => (
            <div key={idx}>
              <h4 className="text-white text-sm font-semibold tracking-widest uppercase mb-6" style={{ letterSpacing: '0.15em' }}>
                {colNames[idx]}
              </h4>
              <ul className="space-y-3">
                {col.map((item, i) => (
                  <li key={i}>
                    <a href={item.description || '#'} className="text-sm transition-colors hover:text-white" style={{ color: 'rgba(255,255,255,0.5)' }}>
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            &copy; {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'Imprint'].map((link) => (
              <a key={link} href="#" className="text-xs transition-colors hover:text-white" style={{ color: 'rgba(255,255,255,0.35)' }}>
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
`;

    // Default: generic section component that works for any type
    default:
      return `import React from 'react';
import type { WebsiteSection } from '../lib/types';
import { brand } from '../lib/brand';

export function ${componentName}({ data }: ${propsType}) {
  return (
    <section className="py-28 lg:py-36 px-6 relative" style={{ background: brand.colors.${section.type === 'faq' || section.type === 'testimonials' ? 'surface' : 'background'} }}>
      <div className="max-w-7xl mx-auto">
        <div className="reveal text-center max-w-3xl mx-auto mb-16">
          <h2
            className="font-heading mb-6"
            style={{ fontSize: 'clamp(1.875rem, 3vw + 0.5rem, 3.25rem)', color: brand.colors.text }}
          >
            {data.headline}
          </h2>
          {data.subheadline && (
            <p className="leading-relaxed" style={{ fontSize: 'clamp(1.05rem, 1vw + 0.5rem, 1.35rem)', color: brand.colors.textMuted }}>
              {data.subheadline}
            </p>
          )}
        </div>

        {data.body && (
          <div className="reveal max-w-3xl mx-auto mb-12" style={{ color: brand.colors.textMuted, fontSize: '1.1rem', lineHeight: 1.8 }}>
            <p>{data.body}</p>
          </div>
        )}

        {(data.items ?? []).length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {(data.items ?? []).map((item, i) => (
              <div
                key={i}
                className="p-8 rounded-2xl transition-all hover:-translate-y-1"
                style={{ background: brand.colors.surface, border: \`1px solid \${brand.colors.text}06\` }}
              >
                {item.icon && <div className="text-2xl mb-4">{item.icon}</div>}
                <h3 className="font-heading text-lg font-bold mb-2" style={{ color: brand.colors.text }}>
                  {item.title}
                </h3>
                <p style={{ color: brand.colors.textMuted }}>{item.description}</p>
              </div>
            ))}
          </div>
        )}

        {data.stats && data.stats.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
            {data.stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="font-heading gradient-text mb-1" style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1 }}>
                  {stat.value}
                </div>
                <div className="text-sm" style={{ color: brand.colors.textMuted }}>{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {data.cta && (
          <div className="mt-12 text-center reveal">
            <a
              href={data.cta.href}
              className="inline-flex items-center gap-2 px-10 py-4 rounded-full font-semibold text-white transition-all hover:-translate-y-0.5"
              style={{ background: brand.colors.primary }}
            >
              {data.cta.text} <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
`;
  }
}

// ─── Full pipeline orchestrators ────────────────────────────────────────────────

export async function generateFromDomain(
  domain: string,
  tavilyKey: string,
  geminiKey: string,
  onStep: (step: GeneratorStep, label: string) => void
): Promise<GeneratedWebsite> {
  onStep('researching', `Researching ${domain}...`);
  const research = await researchDomain(domain, tavilyKey);

  onStep('extracting', 'Extracting brand identity...');
  const brand = await extractBrandFromResearchSystem(research, domain, geminiKey);

  onStep('planning', 'Planning page architecture...');
  const sectionTypes = await planPageStructure(brand, geminiKey);

  onStep('copywriting', 'Writing conversion copy...');
  const sections = await generateSectionCopy(brand, sectionTypes, geminiKey);

  onStep('assembling', 'Assembling premium website...');
  const htmlPreview = assembleHtmlPreview(brand, sections);
  const reactFiles = assembleReactExport(brand, sections);

  onStep('done', 'Website ready!');
  return { brand, sections, htmlPreview, reactFiles, research };
}

export async function generateFromPdfText(
  pdfText: string,
  geminiKey: string,
  onStep: (step: GeneratorStep, label: string) => void
): Promise<GeneratedWebsite> {
  onStep('extracting', 'Extracting brand from PDF...');
  const brand = await extractBrandFromPdfTextSystem(pdfText, geminiKey);

  onStep('planning', 'Planning page architecture...');
  const sectionTypes = await planPageStructure(brand, geminiKey);

  onStep('copywriting', 'Writing conversion copy...');
  const sections = await generateSectionCopy(brand, sectionTypes, geminiKey);

  onStep('assembling', 'Assembling premium website...');
  const htmlPreview = assembleHtmlPreview(brand, sections);
  const reactFiles = assembleReactExport(brand, sections);

  onStep('done', 'Website ready!');
  return { brand, sections, htmlPreview, reactFiles };
}

export async function generateFromPdfFile(
  file: File,
  geminiKey: string,
  onStep: (step: GeneratorStep, label: string) => void
): Promise<GeneratedWebsite> {
  onStep('extracting', 'Reading brand guide and extracting visual system...');
  const brand = await extractBrandFromPdfFile(file, geminiKey);

  onStep('planning', 'Planning page architecture...');
  const sectionTypes = await planPageStructure(brand, geminiKey);

  onStep('copywriting', 'Writing conversion copy...');
  const sections = await generateSectionCopy(brand, sectionTypes, geminiKey);

  onStep('assembling', 'Assembling premium website...');
  const htmlPreview = assembleHtmlPreview(brand, sections);
  const reactFiles = assembleReactExport(brand, sections);

  onStep('done', 'Website ready!');
  return { brand, sections, htmlPreview, reactFiles };
}

// ─── ZIP export with JSZip ──────────────────────────────────────────────────────

export async function downloadAsZip(
  files: Record<string, string>,
  projectName: string
): Promise<void> {
  const zip = new JSZip();
  const folderName = projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  for (const [path, content] of Object.entries(files)) {
    zip.file(`${folderName}/${path}`, content);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${folderName}-website.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Utilities ──────────────────────────────────────────────────────────────────

async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;

  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }

  return btoa(binary);
}

function parseJsonResponse(raw: string): any {
  return JSON.parse(raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim());
}

function normalizeImageUrls(urls: string[]): string[] {
  const seen = new Set<string>();
  const clean: string[] = [];

  for (const url of urls) {
    if (!url || typeof url !== 'string') continue;
    const normalized = url.trim();
    if (!/^https?:\/\//i.test(normalized)) continue;
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    clean.push(normalized);
  }

  return clean.slice(0, 12);
}

function inferCompanyNameFromDomain(domain: string): string {
  const clean = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0] || 'Brand';
  return clean
    .split('.')[0]
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function normalizeHex(input: string | undefined, fallback: string): string {
  const value = (input || '').trim();
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(value)) {
    const [, a, b, c] = value;
    return `#${a}${a}${b}${b}${c}${c}`.toUpperCase();
  }
  return fallback.toUpperCase();
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex, '#000000').slice(1);
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function shiftHex(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + amount, g + amount, b + amount);
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function pickAccessibleText(background: string): string {
  const light = '#F5F7FB';
  const dark = '#0B1220';
  return contrastRatio(background, light) >= contrastRatio(background, dark) ? light : dark;
}

function normalizeBrand(
  raw: any,
  options: {
    fallbackName?: string;
    fallbackImages?: string[];
    fallbackEvidence?: string[];
  } = {}
): WebsiteBrand {
  const defaults = {
    primary: '#2F6BFF',
    secondary: '#102A43',
    accent: '#4ADE80',
    background: '#07111F',
    surface: '#0F1B2D',
    text: '#F5F7FB',
    textMuted: '#9FB3C8',
  };

  const colors = {
    primary: normalizeHex(raw?.colors?.primary, defaults.primary),
    secondary: normalizeHex(raw?.colors?.secondary, defaults.secondary),
    accent: normalizeHex(raw?.colors?.accent, defaults.accent),
    background: normalizeHex(raw?.colors?.background, defaults.background),
    surface: normalizeHex(raw?.colors?.surface, defaults.surface),
    text: normalizeHex(raw?.colors?.text, defaults.text),
    textMuted: normalizeHex(raw?.colors?.textMuted, defaults.textMuted),
  };

  if (contrastRatio(colors.background, colors.text) < 7) {
    colors.text = pickAccessibleText(colors.background);
  }

  if (contrastRatio(colors.background, colors.textMuted) < 4.5) {
    colors.textMuted = shiftHex(colors.text, colors.text === '#F5F7FB' ? -80 : 80);
  }

  if (contrastRatio(colors.background, colors.surface) < 1.08) {
    colors.surface = shiftHex(colors.background, luminance(colors.background) < 0.35 ? 16 : -16);
  }

  const evidence = Array.isArray(raw?.evidence)
    ? raw.evidence.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  const services = Array.isArray(raw?.services)
    ? raw.services.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  return {
    companyName: raw?.companyName?.trim() || options.fallbackName || 'Brand System',
    industry: raw?.industry?.trim() || 'Professional Services',
    niche: raw?.niche?.trim() || 'Premium Digital Offering',
    targetAudience: raw?.targetAudience?.trim() || 'Growth-focused buyers who value clarity, speed, and measurable outcomes.',
    colors,
    typography: {
      headingFont: raw?.typography?.headingFont?.trim() || 'Space Grotesk',
      bodyFont: raw?.typography?.bodyFont?.trim() || 'Manrope',
      headingWeight: ['700', '800', '900'].includes(raw?.typography?.headingWeight) ? raw.typography.headingWeight : '800',
      style: raw?.typography?.style?.trim() || 'tech-precise',
    },
    tone: raw?.tone?.trim() || 'Confident, precise, and direct. Short sentences. Clear outcomes. No fluff.',
    tagline: raw?.tagline?.trim() || 'Move With Clarity',
    description: raw?.description?.trim() || 'A premium company positioned around clear outcomes, disciplined execution, and credible differentiation.',
    uniqueValue: raw?.uniqueValue?.trim() || 'A sharper system, presented with more clarity and more conviction than the alternatives.',
    services: services.length ? services.slice(0, 6) : ['Strategy', 'Design', 'Execution'],
    socialProof: raw?.socialProof?.trim() || options.fallbackEvidence?.[0] || '',
    evidence: (evidence.length ? evidence : options.fallbackEvidence || []).slice(0, 5),
    strategy: {
      primaryBottleneck: raw?.strategy?.primaryBottleneck?.trim() || 'Prospects need immediate confidence that this offer is credible and worth their time.',
      trustLayer: raw?.strategy?.trustLayer?.trim() || 'Use quantified proof, concrete outcomes, and visible authority markers early.',
      educationLayer: raw?.strategy?.educationLayer?.trim() || 'Show the process in plain language so the user never has to guess what happens next.',
      conversionMoment: raw?.strategy?.conversionMoment?.trim() || 'Ask for the next committed step only after clarity and trust are established.',
      visualDirection: raw?.strategy?.visualDirection?.trim() || 'High-contrast premium interface with structured whitespace and assertive typography.',
      imageDirection: raw?.strategy?.imageDirection?.trim() || 'Use product, system, or outcome-led visuals. Avoid generic smiling stock photography.',
    },
    extractedImages: normalizeImageUrls([
      ...(Array.isArray(raw?.extractedImages) ? raw.extractedImages : []),
      ...(options.fallbackImages || []),
    ]),
  };
}

const SECTION_ORDER = [
  'hero-split',
  'trust-bar',
  'services',
  'features',
  'process-steps',
  'benefits',
  'stats',
  'case-study',
  'comparison',
  'testimonials',
  'about',
  'pricing',
  'faq',
  'cta',
  'footer',
] as const;

function normalizeSectionTypes(sectionTypes: string[], brand: WebsiteBrand): string[] {
  const allowed = new Set<string>(SECTION_ORDER);
  const filtered = Array.isArray(sectionTypes)
    ? sectionTypes.filter((item): item is string => typeof item === 'string' && allowed.has(item))
    : [];

  const unique = Array.from(new Set(filtered));
  if (!unique.includes('hero-split')) unique.unshift('hero-split');
  if (brand.socialProof && !unique.includes('trust-bar')) unique.splice(1, 0, 'trust-bar');
  if (!unique.includes('faq')) unique.push('faq');
  if (!unique.includes('cta')) unique.push('cta');
  if (!unique.includes('footer')) unique.push('footer');

  const ordered = unique.sort((a, b) => SECTION_ORDER.indexOf(a as (typeof SECTION_ORDER)[number]) - SECTION_ORDER.indexOf(b as (typeof SECTION_ORDER)[number]));
  const withoutFooter = ordered.filter((item) => item !== 'footer');
  const withoutCta = withoutFooter.filter((item) => item !== 'cta');
  const withoutFaq = withoutCta.filter((item) => item !== 'faq');

  return [...withoutFaq, 'faq', 'cta', 'footer'].slice(0, 11).filter((item, index, array) => array.indexOf(item) === index);
}

function improveCtaText(text: string | undefined, brand: WebsiteBrand, fallback: string): string {
  const value = (text || '').trim();
  if (!value) return fallback;

  const lower = value.toLowerCase();
  if (['get started', 'learn more', 'submit', 'click here', 'book now'].includes(lower)) {
    return fallback;
  }

  return value;
}

function fallbackSection(type: string, brand: WebsiteBrand): WebsiteSection {
  const serviceItems = brand.services.slice(0, 4).map((service) => ({
    title: service,
    description: `${service} designed to move the buyer from uncertainty to a confident next step.`,
    icon: '•',
  }));

  switch (type) {
    case 'hero-split':
      return {
        type,
        headline: brand.tagline,
        subheadline: brand.description,
        cta: { text: `Book Your ${brand.companyName} Strategy Call`, href: '#contact' },
        secondaryCta: { text: 'Review The System', href: '#process' },
      };
    case 'trust-bar':
      return {
        type,
        headline: '',
        items: brand.evidence.slice(0, 4).map((item) => ({ title: item, description: item, icon: '•' })),
      };
    case 'services':
    case 'features':
    case 'benefits':
      return {
        type,
        headline: 'Built To Remove Friction',
        subheadline: brand.uniqueValue,
        items: serviceItems,
      };
    case 'process-steps':
      return {
        type,
        headline: 'A Clear Path To Execution',
        items: [
          { title: 'Audit The Inputs', description: 'We identify the real bottleneck before any production begins.', icon: '1' },
          { title: 'Build The System', description: 'Structure, messaging, and visuals are aligned into one conversion path.', icon: '2' },
          { title: 'Launch With Clarity', description: 'Every action is staged so the user knows what happens next.', icon: '3' },
        ],
      };
    case 'stats':
      return {
        type,
        headline: 'Signals That Reduce Doubt',
        stats: brand.evidence.slice(0, 3).map((item, index) => ({ value: `${index + 1}`, label: item })),
      };
    case 'faq':
      return {
        type,
        headline: 'Questions Serious Buyers Ask',
        items: [
          { title: 'How fast can we move?', description: 'Fast once the inputs are clear. The goal is not speed alone, but clean execution without avoidable revisions.' },
          { title: 'What happens after the first call?', description: 'You get a clear next-step path, not vague back-and-forth. Expectations are set before production begins.' },
          { title: 'How do you reduce risk?', description: 'By structuring proof, process, and output in the right order so nothing important is left implied.' },
        ],
      };
    case 'cta':
      return {
        type,
        headline: 'Move The Next Decision Forward',
        subheadline: brand.strategy.conversionMoment,
        cta: { text: `Start Your ${brand.companyName} Project Review`, href: '#contact' },
        secondaryCta: { text: 'See The Process First', href: '#process' },
      };
    case 'footer':
      return {
        type,
        headline: brand.companyName,
        items: [
          { title: 'Services', description: '#services' },
          { title: 'Process', description: '#process' },
          { title: 'Contact', description: '#contact' },
        ],
      };
    default:
      return {
        type,
        headline: brand.tagline,
        subheadline: brand.description,
      };
  }
}

function normalizeSections(rawSections: WebsiteSection[], brand: WebsiteBrand, requestedTypes: string[]): WebsiteSection[] {
  const normalizedTypes = normalizeSectionTypes(requestedTypes, brand);
  const byType = new Map<string, WebsiteSection>();

  for (const section of Array.isArray(rawSections) ? rawSections : []) {
    if (!section || typeof section.type !== 'string' || byType.has(section.type)) continue;
    byType.set(section.type, section);
  }

  return normalizedTypes.map((type) => {
    const base = fallbackSection(type, brand);
    const incoming = byType.get(type);
    const merged: WebsiteSection = {
      ...base,
      ...incoming,
      type,
      headline: (incoming?.headline || base.headline || '').trim(),
      subheadline: (incoming?.subheadline || base.subheadline || '').trim() || undefined,
      body: (incoming?.body || base.body || '').trim() || undefined,
      items: (incoming?.items || base.items || []).slice(0, type === 'faq' ? 6 : 6),
      stats: (incoming?.stats || base.stats || []).slice(0, 4),
      cta: incoming?.cta || base.cta,
      secondaryCta: incoming?.secondaryCta || base.secondaryCta,
      image: incoming?.image || base.image,
    };

    if (merged.cta) {
      merged.cta = {
        href: merged.cta.href || '#contact',
        text: improveCtaText(merged.cta.text, brand, base.cta?.text || 'Book Your Strategy Call'),
      };
    }

    if (merged.secondaryCta) {
      merged.secondaryCta = {
        href: merged.secondaryCta.href || '#process',
        text: improveCtaText(merged.secondaryCta.text, brand, base.secondaryCta?.text || 'See How It Works'),
      };
    }

    if (!merged.headline && type !== 'trust-bar') {
      merged.headline = base.headline || brand.tagline;
    }

    return merged;
  });
}

async function geminiCall(
  prompt: string,
  apiKey: string,
  maxTokens = 2048
): Promise<string> {
  const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: maxTokens,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as any).error?.message || `Gemini error ${response.status}`
    );
  }

  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  // Strip markdown fences if Gemini wraps them despite JSON mime type
  return raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
}

function toPascalCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

function escStr(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');
}
