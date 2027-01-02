export type HoopCategory = 'Floral' | 'Lotus' | 'Traditional' | 'Custom Gift';

export type HoopStatus = 'Idea' | 'Tracing' | 'Stitching' | 'Ready' | 'Poster';

export type InquiryStatus = 'New' | 'In Progress' | 'Completed';

export type AppRoute = 'home' | 'gallery' | 'order' | 'admin';

export interface Hoop {
  id: string;
  title: string;
  category: HoopCategory;
  image_url: string;
  instagram_reel_url?: string | null;
  hoop_size: string;
  fabric_type: string;
  colors_used: string;
  description: string;
  status: HoopStatus;
  price?: number | null;
  featured: boolean;
  created_at: string;
  updated_at?: string;
}

export interface HoopInput {
  title: string;
  category: HoopCategory;
  image_url: string;
  instagram_reel_url?: string | null;
  hoop_size: string;
  fabric_type: string;
  colors_used: string;
  description: string;
  status: HoopStatus;
  price?: number | null;
  featured: boolean;
}

export interface EncryptedNoteRow {
  id: string;
  ciphertext: string;
  iv: string;
  salt: string;
  created_at: string;
  updated_at?: string;
}

export interface NotePayload {
  title: string;
  body: string;
  tag: 'Client Order' | 'Gift Message' | 'Phone / Contact' | 'Design Idea' | 'Personal';
  clientName?: string;
  phone?: string;
  updatedAt: string;
}

export interface DecryptedNote {
  row: EncryptedNoteRow;
  payload: NotePayload | null;
  error?: string;
}

export interface CustomInquiry {
  id: string;
  name: string;
  contact_info: string;
  delivery_address: string;
  occasion: string;
  preferred_colors: string;
  hoop_size: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export interface CustomInquiryInput {
  name: string;
  contact_info: string;
  delivery_address: string;
  occasion: string;
  preferred_colors: string;
  hoop_size: string;
  message: string;
}

export const INQUIRY_STATUSES: InquiryStatus[] = [
  'New',
  'In Progress',
  'Completed',
];

export const HOOP_CATEGORIES: HoopCategory[] = [
  'Floral',
  'Lotus',
  'Traditional',
  'Custom Gift',
];

export const HOOP_STATUSES: HoopStatus[] = [
  'Idea',
  'Tracing',
  'Stitching',
  'Ready',
  'Poster',
];

export const HOOP_SIZES = [
  '4-inch wooden hoop',
  '6-inch wooden hoop',
  '7-inch wooden hoop',
  '8-inch wooden hoop',
  '10-inch wooden hoop',
];

export const FABRIC_TYPES = [
  'Raw Ivory Cotton Linen',
  'Warm White Cotton',
  'Natural Handloom',
  'Deep / Royal Cotton',
  'Natural Oatmeal Linen',
  'Deep Forest Green Cotton',
  'Warm Cream Duck Canvas',
];
