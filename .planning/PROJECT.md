# Branding Engine - Project Context

**Status:** Initialization  
**Date:** 2026-04-15  
**Owner:** Chris  

## Vision

Integrate an automated branding template engine into the website builder that:
- Takes brand guidelines (PDF or direct input) and analyzes them
- Connects with Figma to access design templates
- Uses MPC services to automatically edit templates per brand specifications
- Exports final designs as production-ready code

## Core Problem

Manual template customization for each brand is time-consuming and error-prone. The branding engine automates this workflow so designers can quickly generate brand-compliant designs.

## Target Users

Internal team: designers and brand managers using the website builder

## Key Workflows

1. **Figma → MPC → Code Export**
   - Read templates from Figma
   - Use MPC to apply brand-specific edits
   - Export as executable code

2. **PDF/Guidelines → Analysis → Figma Update → Export**
   - Ingest brand guidelines (PDF, images, text)
   - Analyze color schemes, typography, assets
   - Apply extracted brand rules to Figma templates
   - Generate code export

## Success Criteria

- ✅ Integrated into website builder's branding-engine folder
- ✅ Supports both workflow paths (Figma-first and Guidelines-first)
- ✅ Ready for internal team use
- ✅ Exports code that works in production

## Constraints

- **Timeline:** ASAP (urgent)
- **Users:** Internal team only (not public-facing)
- **Integration:** Must fit into existing website builder architecture
- **Existing State:** Building on existing code in branding-engine folder

## Integration Points

- Website builder UI (entry point for templates/guidelines upload)
- Figma API (template source)
- MPC service (template editing engine)
- Code export system (output generation)
- Supabase (likely for storing brand/template metadata)

## Technical Context

- **Stack:** Full-stack (TypeScript/Node frontend + backend)
- **Current:** src/, package.json, supabase_schema.sql
- **Hosting:** Netlify (netlify.toml configured)

---

**Next Steps:**
1. Research Figma API, MPC integration, brand guideline processing
2. Define detailed requirements and feature scope
3. Create phase-based roadmap for execution
