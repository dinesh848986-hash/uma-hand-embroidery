import { SEED_HOOPS, SEED_INQUIRIES } from '../data/seedHoops';
import type {
  CustomInquiry,
  CustomInquiryInput,
  EncryptedNoteRow,
  Hoop,
  HoopInput,
  InquiryStatus,
} from '../types';
import { fileToCompressedBlob, fileToCompressedDataUrl } from './imageUtils';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEYS = {
  hoops: 'uma_embroidery_hoops_v2',
  notes: 'uma_embroidery_encrypted_notes_v1',
  inquiries: 'uma_embroidery_inquiries_v1',
  demoSession: 'uma_embroidery_demo_studio_session_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// -----------------------------------------------------------------------------
// Hoops CRUD & Photo Upload
// -----------------------------------------------------------------------------

export async function fetchHoops(): Promise<Hoop[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('hoops')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Hoop[];
  }

  const local = readLocal<Hoop[] | null>(STORAGE_KEYS.hoops, null);
  if (!local) {
    writeLocal(STORAGE_KEYS.hoops, SEED_HOOPS);
    return SEED_HOOPS;
  }
  return local;
}

export async function createHoop(input: HoopInput): Promise<Hoop> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('hoops')
      .insert({
        ...input,
        instagram_reel_url: input.instagram_reel_url?.trim() || null,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as Hoop;
  }

  const newHoop: Hoop = {
    id: makeId(),
    ...input,
    instagram_reel_url: input.instagram_reel_url?.trim() || null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const existing = await fetchHoops();
  const next = [newHoop, ...existing];
  writeLocal(STORAGE_KEYS.hoops, next);
  return newHoop;
}

export async function updateHoop(
  id: string,
  patch: Partial<HoopInput>,
): Promise<Hoop> {
  if (isSupabaseConfigured && supabase) {
    const payload = {
      ...patch,
      ...(patch.instagram_reel_url !== undefined
        ? { instagram_reel_url: patch.instagram_reel_url?.trim() || null }
        : {}),
    };
    const { data, error } = await supabase
      .from('hoops')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as Hoop;
  }

  const existing = await fetchHoops();
  let updated: Hoop | null = null;
  const next = existing.map((item) => {
    if (item.id !== id) return item;
    updated = {
      ...item,
      ...patch,
      instagram_reel_url:
        patch.instagram_reel_url !== undefined
          ? patch.instagram_reel_url?.trim() || null
          : item.instagram_reel_url,
      updated_at: new Date().toISOString(),
    };
    return updated;
  });
  if (!updated) throw new Error('Hoop not found.');
  writeLocal(STORAGE_KEYS.hoops, next);
  return updated;
}

export async function deleteHoop(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('hoops').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const existing = await fetchHoops();
  writeLocal(
    STORAGE_KEYS.hoops,
    existing.filter((item) => item.id !== id),
  );
}

export async function uploadHoopPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP photo.');
  }

  if (isSupabaseConfigured && supabase) {
    const blob = await fileToCompressedBlob(file, 1600, 0.88);
    const filename = `hoops/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await supabase.storage
      .from('hoop-photos')
      .upload(filename, blob, {
        contentType: 'image/jpeg',
        cacheControl: '3600',
        upsert: false,
      });
    if (error) throw new Error(`Photo upload failed: ${error.message}`);

    const { data } = supabase.storage.from('hoop-photos').getPublicUrl(filename);
    return data.publicUrl;
  }

  return fileToCompressedDataUrl(file, 1080, 0.82);
}

// -----------------------------------------------------------------------------
// Custom Inquiries
// -----------------------------------------------------------------------------

export async function submitCustomInquiry(
  input: CustomInquiryInput,
): Promise<CustomInquiry> {
  if (isSupabaseConfigured && supabase) {
    const payload = {
      name: input.name.trim(),
      contact_info: input.contact_info.trim(),
      occasion: input.occasion.trim() || 'Custom Gift',
      preferred_colors: input.preferred_colors.trim(),
      hoop_size: input.hoop_size.trim(),
      message: input.message.trim(),
      status: 'New' as InquiryStatus,
    };
    // Insert without SELECT because public visitors cannot read custom_inquiries (RLS).
    const { error } = await supabase.from('custom_inquiries').insert(payload);
    if (error) throw new Error(error.message);

    return {
      id: makeId(),
      ...payload,
      created_at: new Date().toISOString(),
    };
  }

  const created: CustomInquiry = {
    id: makeId(),
    name: input.name.trim(),
    contact_info: input.contact_info.trim(),
    occasion: input.occasion.trim() || 'Custom Gift',
    preferred_colors: input.preferred_colors.trim(),
    hoop_size: input.hoop_size.trim(),
    message: input.message.trim(),
    status: 'New',
    created_at: new Date().toISOString(),
  };
  const existing = readLocal<CustomInquiry[]>(STORAGE_KEYS.inquiries, SEED_INQUIRIES);
  writeLocal(STORAGE_KEYS.inquiries, [created, ...existing]);
  return created;
}

export async function fetchCustomInquiries(): Promise<CustomInquiry[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('custom_inquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as CustomInquiry[];
  }

  const local = readLocal<CustomInquiry[] | null>(STORAGE_KEYS.inquiries, null);
  if (!local) {
    writeLocal(STORAGE_KEYS.inquiries, SEED_INQUIRIES);
    return SEED_INQUIRIES;
  }
  return local;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('custom_inquiries')
      .update({ status })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const existing = await fetchCustomInquiries();
  writeLocal(
    STORAGE_KEYS.inquiries,
    existing.map((inq) => (inq.id === id ? { ...inq, status } : inq)),
  );
}

export async function deleteInquiry(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('custom_inquiries').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const existing = await fetchCustomInquiries();
  writeLocal(
    STORAGE_KEYS.inquiries,
    existing.filter((inq) => inq.id !== id),
  );
}

// -----------------------------------------------------------------------------
// Encrypted Notes Vault (strictly ciphertext, iv, salt, created_at)
// -----------------------------------------------------------------------------

export async function fetchEncryptedNotes(): Promise<EncryptedNoteRow[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('encrypted_notes')
      .select('id, ciphertext, iv, salt, created_at, updated_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as EncryptedNoteRow[];
  }

  return readLocal<EncryptedNoteRow[]>(STORAGE_KEYS.notes, []);
}

export async function insertEncryptedNote(blob: {
  ciphertext: string;
  iv: string;
  salt: string;
}): Promise<EncryptedNoteRow> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('encrypted_notes')
      .insert({
        ciphertext: blob.ciphertext,
        iv: blob.iv,
        salt: blob.salt,
      })
      .select('id, ciphertext, iv, salt, created_at, updated_at')
      .single();
    if (error) throw new Error(error.message);
    return data as EncryptedNoteRow;
  }

  const row: EncryptedNoteRow = {
    id: makeId(),
    ciphertext: blob.ciphertext,
    iv: blob.iv,
    salt: blob.salt,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const existing = readLocal<EncryptedNoteRow[]>(STORAGE_KEYS.notes, []);
  writeLocal(STORAGE_KEYS.notes, [row, ...existing]);
  return row;
}

export async function updateEncryptedNote(
  id: string,
  blob: { ciphertext: string; iv: string; salt: string },
): Promise<EncryptedNoteRow> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('encrypted_notes')
      .update({
        ciphertext: blob.ciphertext,
        iv: blob.iv,
        salt: blob.salt,
      })
      .eq('id', id)
      .select('id, ciphertext, iv, salt, created_at, updated_at')
      .single();
    if (error) throw new Error(error.message);
    return data as EncryptedNoteRow;
  }

  const existing = readLocal<EncryptedNoteRow[]>(STORAGE_KEYS.notes, []);
  let updated: EncryptedNoteRow | null = null;
  const next = existing.map((row) => {
    if (row.id !== id) return row;
    updated = {
      ...row,
      ciphertext: blob.ciphertext,
      iv: blob.iv,
      salt: blob.salt,
      updated_at: new Date().toISOString(),
    };
    return updated;
  });
  if (!updated) throw new Error('Encrypted note not found.');
  writeLocal(STORAGE_KEYS.notes, next);
  return updated;
}

export async function deleteEncryptedNote(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('encrypted_notes').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const existing = readLocal<EncryptedNoteRow[]>(STORAGE_KEYS.notes, []);
  writeLocal(
    STORAGE_KEYS.notes,
    existing.filter((row) => row.id !== id),
  );
}

// -----------------------------------------------------------------------------
// Local Gift Preview Demo Studio Session Helpers
// -----------------------------------------------------------------------------

export function getDemoSessionActive(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.demoSession) === 'true';
  } catch {
    return false;
  }
}

export function setDemoSessionActive(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(STORAGE_KEYS.demoSession, 'true');
    else sessionStorage.removeItem(STORAGE_KEYS.demoSession);
  } catch {
    // ignore storage errors
  }
}

export function resetLocalDemoHoops(): Hoop[] {
  writeLocal(STORAGE_KEYS.hoops, SEED_HOOPS);
  return SEED_HOOPS;
}

