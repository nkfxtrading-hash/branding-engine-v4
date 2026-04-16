import { createClient } from '@supabase/supabase-js';

const configuredUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const configuredKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabaseConfigured = Boolean(configuredUrl && configuredKey);

const supabaseUrl = configuredUrl || 'https://placeholder.supabase.co';
const supabaseKey = configuredKey || 'missing-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

const MAX_FILE_MB = 5;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
const BUCKET = 'uploads';

export interface UploadResult {
  url: string;
  path: string;
  name: string;
  size: number;
  mimeType: string;
}

/**
 * Upload a file to Supabase Storage (max 5MB).
 * Requires the 'uploads' bucket to be created in Supabase Dashboard → Storage.
 */
export async function uploadFile(file: File): Promise<UploadResult> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`Datei zu groß. Maximum: ${MAX_FILE_MB}MB`);
  }

  const ext  = file.name.split('.').pop() || 'bin';
  const path = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) throw new Error(`Upload fehlgeschlagen: ${error.message}`);

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(path);

  return {
    url:      publicUrl,
    path,
    name:     file.name,
    size:     file.size,
    mimeType: file.type,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileIcon(mimeType: string, name: string): string {
  if (mimeType.startsWith('image/'))     return '🖼️';
  if (mimeType === 'application/pdf')    return '📄';
  if (name.endsWith('.tsx') || name.endsWith('.ts') || name.endsWith('.js') || name.endsWith('.jsx')) return '⚛️';
  if (name.endsWith('.zip') || name.endsWith('.rar')) return '📦';
  if (name.endsWith('.mp4') || name.endsWith('.mov')) return '🎬';
  return '📎';
}
