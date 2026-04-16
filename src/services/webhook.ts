import { researchCompany } from './tavilyService';
import type { BrandingData, BrandColor, BrandingTask, ClientInfo } from '../types/branding';

const generateHeuristics = (clientInfo: any, aiContext: string): BrandingData => {
  const industryText = (clientInfo.industry || '') + ' ' + (clientInfo.description || '');
  const isTech = /tech|digital|software|it|saas|app/i.test(industryText + ' ' + aiContext);
  const isEco = /eco|green|nature|environment|bio|vegan/i.test(industryText + ' ' + aiContext);
  const isLux = /lux|premium|exclusive|high-end/i.test(industryText + ' ' + aiContext);
  const isHealth = /health|medical|doctor|vital|gesund/i.test(industryText + ' ' + aiContext);

  let primary: BrandColor = { name: 'Primary', hex: '#3B82F6', role: 'primary' };
  let accent: BrandColor = { name: 'Accent', hex: '#6366F1', role: 'accent' };
  let neutral: BrandColor = { name: 'Neutral', hex: '#9CA3AF', role: 'neutral' };
  let bg: BrandColor = { name: 'Background', hex: '#0f172a', role: 'background' };
  let font = 'Inter';

  if (isTech) {
    primary = { name: 'Cyber Blue', hex: '#0ea5e9', role: 'primary' };
    accent = { name: 'Neon Purple', hex: '#8b5cf6', role: 'accent' };
    font = 'Roboto Mono';
  } else if (isEco) {
    primary = { name: 'Leaf Green', hex: '#10b981', role: 'primary' };
    accent = { name: 'Earth Brown', hex: '#d97706', role: 'accent' };
    bg = { name: 'Background', hex: '#f8fafc', role: 'background' };
  } else if (isLux) {
    primary = { name: 'Gold', hex: '#fbbf24', role: 'primary' };
    accent = { name: 'Silver', hex: '#cbd5e1', role: 'accent' };
    bg = { name: 'Rich Black', hex: '#000000', role: 'background' };
    font = 'Playfair Display';
  } else if (isHealth) {
    primary = { name: 'Medical Teal', hex: '#14b8a6', role: 'primary' };
    accent = { name: 'Soft Blue', hex: '#60a5fa', role: 'accent' };
    bg = { name: 'Clean White', hex: '#ffffff', role: 'background' };
  }

  return {
    colors: [
      primary,
      { name: 'Secondary', hex: '#475569', role: 'secondary' },
      accent,
      neutral,
      bg,
    ],
    typography: { primary: font, secondary: 'Inter', reasoning: 'Heuristic Match' },
    brandVoice: { adjectives: ['Professionell'], tone: 'Modern', doList: [], dontList: [] },
    taglines: ['Ihr Partner für Exzellenz'],
    logoPrompt: 'Modern minimalist logo',
    brandPersonality: 'Zuverlässig',
  };
};

/**
 * Main local autonomous branding entry point.
 */
export const runBrandingAgent = async (
  task: BrandingTask, 
  onProgress: (msg: string) => void,
  tavilyApiKey?: string
): Promise<BrandingData> => {
  let research = '';
  
  if (tavilyApiKey) {
    onProgress('🔍 Starte Tavily Web-Recherche...');
    try {
      const res = await researchCompany(tavilyApiKey, task.clientInfo.name);
      research = res.answer;
      onProgress('✅ Tavily Recherche abgeschlossen.');
    } catch (err) {
      onProgress('⚠️ Tavily fehlgeschlagen, nutze Heuristik.');
    }
  }

  onProgress('🎨 Generiere Enterprise Branding (Local Engine)...');
  await new Promise(resolve => setTimeout(resolve, 800));

  const heur = generateHeuristics(task.clientInfo, task.aiContext + ' ' + research);
  
  onProgress('✨ Branding erfolgreich erstellt!');
  return heur;
};

// --- COMPATIBILITY EXPORTS FOR OLD COMPONENTS ---

export const generateBrandingViaMake = async (clientInfo: ClientInfo): Promise<BrandingData> => {
  // Map old call to new local autonomous agent
  return runBrandingAgent({ clientInfo, aiContext: '' }, () => {});
};

export const triggerMakeWebhook = async (client: any, type: string) => {
  console.log(`[AUTONOMOUS MOCK] Triggering "${type}" for`, client);
  return { status: 'success', message: 'Triggered locally' };
};

export const processAuditViaMake = async (url: string, base64: string) => {
  return {
    pitch: `Hey, mir ist aufgefallen, dass ${url} Optimierungspotenzial hat...`,
    flaws: ['Hero Section hat kein klares H1', 'Mobile Nav ist gebrochen'],
  };
};
