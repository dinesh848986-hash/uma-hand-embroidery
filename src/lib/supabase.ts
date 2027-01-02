import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnv(value: string | undefined): string {
  if (!value) return '';
  return value.trim().replace(/^["']+|["']+$/g, '').trim();
}

const rawUrl = cleanEnv(import.meta.env.VITE_SUPABASE_URL).replace(/\/+$/, '');
const rawKey = cleanEnv(import.meta.env.VITE_SUPABASE_ANON_KEY);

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
    console.error('Supabase initialization failed:', err);
    return null;
  }
}

export const supabase: SupabaseClient | null = createSafeSupabaseClient();
export const isSupabaseConfigured = Boolean(supabase);

// Fallback PIN for local-only Admin login when Supabase is not configured.
export const LOCAL_ADMIN_PIN = cleanEnv(import.meta.env.VITE_ADMIN_PIN) || '1628';

export const INSTAGRAM_HANDLE =
  cleanEnv(import.meta.env.VITE_INSTAGRAM_HANDLE).replace(/^@/, '') ||
  'uma_hand_embroidery1628';

export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

export const WHATSAPP_NUMBER = (
  cleanEnv(import.meta.env.VITE_WHATSAPP_NUMBER) || '918220795535'
).replace(/[^\d]/g, '');

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  if (WHATSAPP_NUMBER) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
