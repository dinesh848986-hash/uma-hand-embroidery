import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawKey &&
    rawUrl.startsWith('http') &&
    !rawUrl.includes('your-project-ref') &&
    !rawKey.includes('your-supabase-anon-key'),
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl!, rawKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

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

