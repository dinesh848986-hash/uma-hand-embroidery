import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnv(value: string | undefined): string {
  if (!value) return '';
  return value.trim().replace(/^["']+|["']+$/g, '').trim();
}

const rawUrl = cleanEnv(
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
    (import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined),
).replace(/\/+$/, '');

const rawKey = cleanEnv(
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
    (import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
    (import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined),
);

function isValidSupabaseUrl(url: string): boolean {
  if (!url || url.includes('your-project-ref')) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createSafeSupabaseClient(): SupabaseClient | null {
  if (
    !rawKey ||
    rawKey.includes('your-supabase-anon-key') ||
    !isValidSupabaseUrl(rawUrl)
  ) {
    return null;
  }

  try {
    return createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } catch (err) {
    console.error('Supabase initialization failed; falling back to preview mode:', err);
    return null;
  }
}

export const supabase: SupabaseClient | null = createSafeSupabaseClient();
export const isSupabaseConfigured = Boolean(supabase);

export function getSupabaseConfigStatus() {
  const hasUrl = Boolean(rawUrl);
  const hasValidUrl = isValidSupabaseUrl(rawUrl);
  const hasKey = Boolean(rawKey && !rawKey.includes('your-supabase-anon-key'));
  return { hasUrl, hasValidUrl, hasKey };
}

export const INSTAGRAM_HANDLE =
  (import.meta.env.VITE_INSTAGRAM_HANDLE as string | undefined)?.replace(/^@/, '') ||
  'uma_hand_embroidery1628';

export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

export const WHATSAPP_NUMBER = (
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '918220795535'
).replace(/[^\d]/g, '');

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  if (WHATSAPP_NUMBER) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

