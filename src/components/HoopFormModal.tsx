import { Camera, Loader2, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { uploadHoopPhoto } from '../lib/storage';
import {
  FABRIC_TYPES,
  HOOP_CATEGORIES,
  HOOP_SIZES,
  HOOP_STATUSES,
  type Hoop,
  type HoopCategory,
  type HoopInput,
  type HoopStatus,
} from '../types';

interface HoopFormModalProps {
  open: boolean;
  editingHoop: Hoop | null;
  onClose: () => void;
  onSave: (input: HoopInput, id?: string) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function HoopFormModal({
  open,
  editingHoop,
  onClose,
  onSave,
  onDelete,
}: HoopFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HoopCategory>('Floral');
  const [imageUrl, setImageUrl] = useState('');
  const [instagramReelUrl, setInstagramReelUrl] = useState('');
  const [hoopSize, setHoopSize] = useState('6-inch wooden hoop');
  const [fabricType, setFabricType] = useState('Raw Ivory Cotton Linen');
  const [colorsUsed, setColorsUsed] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<HoopStatus>('Ready');
  const [price, setPrice] = useState('');
  const [featured, setFeatured] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingHoop) {
      setTitle(editingHoop.title);
      setCategory(editingHoop.category);
      setImageUrl(editingHoop.image_url);
      setInstagramReelUrl(editingHoop.instagram_reel_url || '');
      setHoopSize(editingHoop.hoop_size);
      setFabricType(editingHoop.fabric_type);
      setColorsUsed(editingHoop.colors_used);
      setDescription(editingHoop.description);
      setStatus(editingHoop.status);
      setPrice(
        editingHoop.price !== null && editingHoop.price !== undefined
          ? String(editingHoop.price)
          : '',
      );
      setFeatured(editingHoop.featured);
    } else {
      setTitle('');
      setCategory('Floral');
      setImageUrl('');
      setInstagramReelUrl('');
      setHoopSize('6-inch wooden hoop');
      setFabricType('Raw Ivory Cotton Linen');
      setColorsUsed('');
      setDescription('');
      setStatus('Ready');
      setPrice('');
      setFeatured(false);
    }
  }, [open, editingHoop]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const uploadedUrl = await uploadHoopPhoto(file);
      setImageUrl(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Please add a title for this hoop.');
      return;
    }
    if (!imageUrl.trim()) {
      setError('Please upload an embroidery photo (or paste an image URL).');
      return;
    }
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          category,
          image_url: imageUrl.trim(),
          instagram_reel_url: instagramReelUrl.trim() || null,
          hoop_size: hoopSize.trim(),
          fabric_type: fabricType.trim(),
          colors_used: colorsUsed.trim(),
          description: description.trim(),
          status,
          price: price.trim() ? Number(price.trim()) : null,
          featured,
        },
        editingHoop?.id,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save hoop.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingHoop || !onDelete) return;
    if (!window.confirm(`Remove "${editingHoop.title}" from your studio?`)) return;
    setDeleting(true);
    try {
      await onDelete(editingHoop.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete hoop.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F2E4D]/55 p-0 sm:items-center sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={editingHoop ? 'Edit hoop' : 'Upload new hoop'}
      onClick={onClose}
    >
      <div
        className="animate-fade-up max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] border border-[#EAE0D2] bg-[#FAF6F0] p-5 shadow-2xl sm:rounded-3xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C95A7A]">
              Artist Studio
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1F2E4D]">
              {editingHoop ? 'Edit Hoop Piece' : 'Upload New Hoop Photo'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE0D2] bg-white text-[#2B2620] hover:bg-[#1F2E4D] hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Mobile-friendly photo uploader */}
          <div className="rounded-3xl border-2 border-dashed border-[#C69C3A]/45 bg-white p-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-[#EAE0D2] bg-[#F1E8DB]">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Hoop preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-[#8E8478]">
                    <Camera className="h-6 w-6" />
                    <span className="mt-1 text-[10px]">No photo</span>
                  </div>
                )}
                {uploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#FAF6F0]/80">
                    <Loader2 className="h-6 w-6 animate-spin text-[#2F4838]" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <p className="text-sm font-semibold text-[#1F2E4D]">
                  Snap or pick a hoop photo
                </p>
                <p className="mt-0.5 text-xs text-[#655C52]">
                  Works directly from your phone camera or photo library. Automatically
                  optimized for quick loading.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2F4838] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3D5B47] disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading…' : 'Choose / Take Photo'}
                  </button>
                </div>
                <input
                  type="text"
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="…or paste an image URL"
                  className="mt-2.5 w-full rounded-xl border border-[#EAE0D2] bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#2B2620] focus:border-[#C69C3A] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Hoop Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pastel Rose & Gold Lotus Hoop"
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Style Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HoopCategory)}
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              >
                {HOOP_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Project Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as HoopStatus)}
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              >
                {HOOP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Hoop Size
              </label>
              <select
                value={hoopSize}
                onChange={(e) => setHoopSize(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              >
                {HOOP_SIZES.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Fabric Type
              </label>
              <input
                list="fabric-type-options"
                type="text"
                value={fabricType}
                onChange={(e) => setFabricType(e.target.value)}
                placeholder="e.g. Cotton Linen"
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              />
              <datalist id="fabric-type-options">
                {FABRIC_TYPES.map((f) => (
                  <option key={f} value={f} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Fair Price (₹ INR)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 999"
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Thread Color Notes (comma-separated)
              </label>
              <input
                type="text"
                value={colorsUsed}
                onChange={(e) => setColorsUsed(e.target.value)}
                placeholder="e.g. Floral Rose, Forest Green, Royal Navy, Antique Gold"
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Instagram Reel / Post Link (optional)
              </label>
              <input
                type="url"
                value={instagramReelUrl}
                onChange={(e) => setInstagramReelUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/..."
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm focus:border-[#C69C3A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                Story / Stitch Notes
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Stitches used, inspiration, or gift occasion details..."
                className="mt-1 w-full rounded-2xl border border-[#EAE0D2] bg-white px-4 py-2.5 text-sm leading-relaxed focus:border-[#C69C3A] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#EAE0D2] bg-white px-4 py-3 text-sm font-medium text-[#1F2E4D]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#C69C3A]"
            />
            Feature this hoop on the Home page
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-[#C95A7A]/35 bg-[#F7E8ED] px-4 py-2.5 text-xs font-medium text-[#9E3A58]"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {editingHoop && onDelete ? (
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#C95A7A]/35 px-4 py-2.5 text-xs font-semibold text-[#C95A7A] transition hover:bg-[#F7E8ED] disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? 'Removing…' : 'Delete Hoop'}
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-[#EAE0D2] bg-white px-5 py-2.5 text-sm font-medium text-[#655C52] hover:bg-[#F1E8DB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-[#2F4838] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3D5B47] disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingHoop ? 'Save Changes' : 'Publish Hoop'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

