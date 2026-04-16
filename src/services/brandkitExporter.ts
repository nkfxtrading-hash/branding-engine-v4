import JSZip from 'jszip';
import { BrandingData } from '../types/branding';
import { saveAs } from 'file-saver';

// Helper function to draw image to canvas and extract as Blob
const resizeImage = (srcStr: string, width: number, height: number, bgColor: string | null = null, padding = 0): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject('No Canvas 2D Support');

      // Draw Background
      if (bgColor) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, width, height);
      }

      // Calculate scale to fit padding
      const targetWidth = width - (padding * 2);
      const targetHeight = height - (padding * 2);
      const scale = Math.min(targetWidth / img.width, targetHeight / img.height);
      const drawWidth = img.width * scale;
      const drawHeight = img.height * scale;

      // Center Image
      const dx = (width - drawWidth) / 2;
      const dy = (height - drawHeight) / 2;

      ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject('Canvas toBlob failed');
      }, 'image/png');
    };
    img.onerror = () => reject('Image load failed');
    img.src = srcStr;
  });
};

export const exportBrandkit = async (branding: BrandingData, projectName: string) => {
  if (!branding.logoUrl) throw new Error('No logo found to generate brandkit.');
  
  const zip = new JSZip();
  const rawLogo = branding.logoUrl;
  const primaryColor = branding.colors.find(c => c.role === 'primary')?.hex || '#000000';

  // 1. Logos
  const logoFolder = zip.folder('Logos');
  if (logoFolder) {
    // Favicons
    const favicon32 = await resizeImage(rawLogo, 32, 32, null, 0);
    logoFolder.file('favicon-32x32.png', favicon32);
    const favicon180 = await resizeImage(rawLogo, 180, 180, primaryColor, 20); // Apple touch icon
    logoFolder.file('apple-touch-icon.png', favicon180);

    // Standard Logos
    const logo500 = await resizeImage(rawLogo, 500, 500, null, 0);
    logoFolder.file('logo-500x500-transparent.png', logo500);
    
    // Social / Banner
    const socialBanner = await resizeImage(rawLogo, 1200, 630, primaryColor, 200);
    logoFolder.file('social-card-1200x630.png', socialBanner);
  }

  // 2. Color Guidelines
  const colorsFolder = zip.folder('Colors');
  if (colorsFolder) {
    const cssVars = branding.colors.map(c => `--brand-${c.role}: ${c.hex}; /* ${c.name} */`).join('\n');
    colorsFolder.file('colors.css', `:root {\n${cssVars}\n}`);
    colorsFolder.file('palette.json', JSON.stringify(branding.colors, null, 2));
  }

  // 3. Typo & Voice
  const guidelines = `
BRAND GUIDELINES: ${projectName}
================================

Personality: ${branding.brandPersonality}
Tone of Voice: ${branding.brandVoice?.tone || 'Professional'}
Adjectives: ${branding.brandVoice?.adjectives?.join(', ') || ''}

TYPOGRAPHY
----------
Primary Font: ${branding.typography.primary}
Secondary Font: ${branding.typography.secondary}

TAGLINES
--------
${branding.taglines?.map(t => '- ' + t).join('\n') || 'None'}
`;
  zip.file('brand-guidelines.txt', guidelines.trim());

  // Wait for all ops and export
  const content = await zip.generateAsync({ type: 'blob' });
  const safeName = projectName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  saveAs(content, `${safeName}-brandkit.zip`);
};
