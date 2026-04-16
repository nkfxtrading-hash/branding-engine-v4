/**
 * Branding Engine — Figma automation types
 * Job lifecycle: queued → running → done | failed
 */
import type { BrandingData } from './branding';

export type FigmaJobStatus = 'queued' | 'running' | 'done' | 'failed';

export type FigmaOutputFormat = 'png' | 'svg' | 'html' | 'react';

export interface FigmaJob {
  id: string;
  clientId: string;
  clientName: string;
  figmaFileKey: string;
  figmaUrl: string;
  format: FigmaOutputFormat;
  status: FigmaJobStatus;
  branding: BrandingData;
  result?: FigmaJobResult;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FigmaJobResult {
  previewUrl?: string;     // PNG render
  svgUrl?: string;         // SVG if requested
  htmlSnippet?: string;    // Inline HTML
  reactSnippet?: string;   // React/TSX component
  figmaNodeId?: string;    // Node applied to
}

export interface BrandPdfImport {
  id: string;
  filename: string;
  extracted: BrandingData;
  confidence: number;      // 0-1
  rawText?: string;
  createdAt: string;
}
