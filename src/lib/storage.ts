import { SEED_HOOPS, SEED_INQUIRIES } from '../data/seedHoops';
import type {
  CustomInquiry,
  CustomInquiryInput,
  EncryptedNoteRow,
  Hoop,
  HoopCategory,
  HoopInput,
  HoopStatus,
  InquiryStatus,
} from '../types';
import type { PasswordHashRecord } from './crypto';
import { fileToCompressedBlob, fileToCompressedDataUrl } from './imageUtils';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEYS = {
  hoops: 'uma_embroidery_hoops_v3',
  notes: 'uma_embroidery_encrypted_notes_v1',
  inquiries: 'uma_embroidery_inquiries_v1',
  adminSession: 'uma_embroidery_admin_session_v1',
  adminPasswordHash: 'uma_embroidery_admin_pw_v1',
};

const ADDRESS_MARKER = '\n\nDelivery Address: ';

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
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeHoopCategory(raw: string | null | undefined): HoopCategory {
  if (raw === 'Lotus' || raw === 'Lotus & Traditional') return 'Lotus';
  if (raw === 'Traditional') return 'Traditional';
  if (raw === 'Custom Gift' || raw === 'Custom Gifts') return 'Custom Gift';
  return 'Floral';
}

function normalizeHoopStatus(raw: string | null | undefined): HoopStatus {
  if (raw === 'Idea' || raw === 'Tracing' || raw === 'Stitching' || raw === 'Poster') {
    return raw;
  }
  return 'Ready';
}

function normalizeHoopRow(row: Hoop): Hoop {
  return {
    ...row,
    category: normalizeHoopCategory(row.category),
    status: normalizeHoopStatus(row.status),
    price:
      row.price !== null && row.price !== undefined && !Number.isNaN(Number(row.price))
        ? Number(row.price)
        : null,
  };
}

function normalizeInquiryStatus(raw: string | null | undefined): InquiryStatus {
  if (raw === 'In Progress' || raw === 'Replied' || raw === 'Booked') {
    return 'In Progress';
  }
  if (raw === 'Completed' || raw === 'Archived') {
    return 'Completed';
  }
  return 'New';
}

function normalizeInquiryRow(row: Record<string, unknown>): CustomInquiry {
  let message = String(row.message ?? '');
  let deliveryAddress = String(row.delivery_address ?? '').trim();

  if (!deliveryAddress) {
    const idx = message.lastIndexOf(ADDRESS_MARKER);
    if (idx !== -1) {
      deliveryAddress = message.slice(idx + ADDRESS_MARKER.length).trim();
      message = message.slice(0, idx).trim();
    }
  }

  return {
    id: String(row.id ?? makeId()),
    name: String(row.name ?? ''),
    contact_info: String(row.contact_info ?? ''),
    delivery_address: deliveryAddress,
    occasion: String(row.occasion ?? 'Custom Gift'),
    preferred_colors: String(row.preferred_colors ?? ''),
    hoop_size: String(row.hoop_size ?? '6-inch wooden hoop'),
    message,
    status: normalizeInquiryStatus(typeof row.status === 'string' ? row.status : undefined),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function isMissingColumnError(message: string, column: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes(column.toLowerCase()) && (lower.includes('column') || lower.includes('schema cache'));
}

// -----------------------------------------------------------------------------
// Hoops CRUD & Photo Upload (mutable in both localStorage and Supabase)
// -----------------------------------------------------------------------------

export async function fetchHoops(): Promise<Hoop[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('hoops')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    const rows = ((data ?? []) as Hoop[]).map(normalizeHoopRow);
    writeLocal(STORAGE_KEYS.hoops, rows);
    return rows;
  }

  const local = readLocal<Hoop[] | null>(STORAGE_KEYS.hoops, null);
  if (local === null) {
    writeLocal(STORAGE_KEYS.hoops, SEED_HOOPS);
    return [...SEED_HOOPS];
  }
  return local.map(normalizeHoopRow);
}

export async function createHoop(input: HoopInput): Promise<Hoop> {
  if (isSupabaseConfigured && supabase) {
    const payload = {
      ...input,
      instagram_reel_url: input.instagram_reel_url?.trim() || null,
    };
    let result = await supabase
      .from('hoops')
      .insert(payload)
      .select('*')
      .single();
    if (result.error && isMissingColumnError(result.error.message, 'price')) {
      const { price: _p, ...withoutPrice } = payload;
      result = await supabase
        .from('hoops')
        .insert(withoutPrice)
        .select('*')
        .single();
    }
    if (result.error) throw new Error(result.error.message);
    const created = normalizeHoopRow(result.data as Hoop);
    const cached = readLocal<Hoop[]>(STORAGE_KEYS.hoops, []);
    writeLocal(STORAGE_KEYS.hoops, [created, ...cached.filter((h) => h.id !== created.id)]);
    return created;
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
    let result = await supabase
      .from('hoops')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (result.error && isMissingColumnError(result.error.message, 'price')) {
      const { price: _p, ...withoutPrice } = payload;
      result = await supabase
        .from('hoops')
        .update(withoutPrice)
        .eq('id', id)
        .select('*')
        .single();
    }
    if (result.error) throw new Error(result.error.message);
    const updated = normalizeHoopRow(result.data as Hoop);
    const cached = readLocal<Hoop[]>(STORAGE_KEYS.hoops, []);
    writeLocal(
      STORAGE_KEYS.hoops,
      cached.map((item) => (item.id === id ? updated : item)),
    );
    return updated;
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
    const cached = readLocal<Hoop[]>(STORAGE_KEYS.hoops, []);
    writeLocal(
      STORAGE_KEYS.hoops,
      cached.filter((item) => item.id !== id),
    );
    return;
  }

  const existing = await fetchHoops();
  writeLocal(
    STORAGE_KEYS.hoops,
    existing.filter((item) => item.id !== id),
  );
}

export async function restoreDefaultHoops(): Promise<Hoop[]> {
  if (isSupabaseConfigured && supabase) {
    const rowsToInsert = SEED_HOOPS.map(({ id: _id, created_at: _c, updated_at: _u, ...rest }) => rest);
    const { data, error } = await supabase
      .from('hoops')
      .insert(rowsToInsert)
      .select('*');
    if (error) throw new Error(error.message);
    const inserted = (data ?? []) as Hoop[];
    const all = await fetchHoops();
    return all.length > 0 ? all : inserted;
  }

  const restored = SEED_HOOPS.map((h) => ({ ...h }));
  writeLocal(STORAGE_KEYS.hoops, restored);
  return restored;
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
// Custom Orders & Inquiries
// -----------------------------------------------------------------------------

export async function submitCustomInquiry(
  input: CustomInquiryInput,
): Promise<CustomInquiry> {
  const cleanName = input.name.trim();
  const cleanContact = input.contact_info.trim();
  const cleanAddress = input.delivery_address.trim();
  const cleanOccasion = input.occasion.trim() || 'Custom Gift';
  const cleanColors = input.preferred_colors.trim();
  const cleanSize = input.hoop_size.trim();
  const cleanMessage = input.message.trim();

  if (isSupabaseConfigured && supabase) {
    const payload = {
      name: cleanName,
      contact_info: cleanContact,
      delivery_address: cleanAddress,
      occasion: cleanOccasion,
      preferred_colors: cleanColors,
      hoop_size: cleanSize,
      message: cleanMessage,
      status: 'New' as InquiryStatus,
    };

    // Insert without SELECT because public visitors cannot read custom_inquiries (RLS).
    const { error } = await supabase.from('custom_inquiries').insert(payload);
    if (error && isMissingColumnError(error.message, 'delivery_address')) {
      const fallbackMessage = cleanAddress
        ? `${cleanMessage}${ADDRESS_MARKER}${cleanAddress}`
        : cleanMessage;
      const { error: retryError } = await supabase.from('custom_inquiries').insert({
        name: cleanName,
        contact_info: cleanContact,
        occasion: cleanOccasion,
        preferred_colors: cleanColors,
        hoop_size: cleanSize,
        message: fallbackMessage,
        status: 'New',
      });
      if (retryError) throw new Error(retryError.message);
    } else if (error) {
      throw new Error(error.message);
    }

    return {
      id: makeId(),
      ...payload,
      created_at: new Date().toISOString(),
    };
  }

  const created: CustomInquiry = {
    id: makeId(),
    name: cleanName,
    contact_info: cleanContact,
    delivery_address: cleanAddress,
    occasion: cleanOccasion,
    preferred_colors: cleanColors,
    hoop_size: cleanSize,
    message: cleanMessage,
    status: 'New',
    created_at: new Date().toISOString(),
  };
  const existing = readLocal<CustomInquiry[] | null>(STORAGE_KEYS.inquiries, null);
  const base = existing === null ? [...SEED_INQUIRIES] : existing;
  writeLocal(STORAGE_KEYS.inquiries, [created, ...base]);
  return created;
}

export async function fetchCustomInquiries(): Promise<CustomInquiry[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('custom_inquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => normalizeInquiryRow(row as Record<string, unknown>));
  }

  const local = readLocal<CustomInquiry[] | null>(STORAGE_KEYS.inquiries, null);
  if (local === null) {
    writeLocal(STORAGE_KEYS.inquiries, SEED_INQUIRIES);
    return [...SEED_INQUIRIES];
  }
  return local.map((row) => normalizeInquiryRow(row as unknown as Record<string, unknown>));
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
    if (error && error.message.toLowerCase().includes('status_check')) {
      const legacyStatus =
        status === 'In Progress' ? 'Booked' : status === 'Completed' ? 'Archived' : 'New';
      const { error: retryError } = await supabase
        .from('custom_inquiries')
        .update({ status: legacyStatus })
        .eq('id', id);
      if (retryError) throw new Error(retryError.message);
      return;
    }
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
// Fallback Local Admin Session (persists in localStorage when Supabase is unset)
// -----------------------------------------------------------------------------

export function getLocalAdminSessionActive(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.adminSession) === 'true';
  } catch {
    return false;
  }
}

export function setLocalAdminSessionActive(active: boolean): void {
  try {
    if (active) localStorage.setItem(STORAGE_KEYS.adminSession, 'true');
    else localStorage.removeItem(STORAGE_KEYS.adminSession);
  } catch {
    // ignore storage errors
  }
}

export function getStoredAdminPasswordHash(): PasswordHashRecord | null {
  const parsed = readLocal<PasswordHashRecord | null>(STORAGE_KEYS.adminPasswordHash, null);
  if (!parsed || typeof parsed.hash !== 'string' || typeof parsed.salt !== 'string') {
    return null;
  }
  return parsed;
}

export function setStoredAdminPasswordHash(record: PasswordHashRecord): void {
  writeLocal(STORAGE_KEYS.adminPasswordHash, record);
}
