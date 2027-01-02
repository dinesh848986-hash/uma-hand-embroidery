import {
  ExternalLink,
  Film,
  Instagram,
  Layers,
  MessageCircle,
  Pencil,
  Ruler,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  formatHoopPrice,
  normalizeExternalUrl,
  parseInstagramEmbedUrl,
  parseThreadColors,
} from '../lib/instagram';
import { buildWhatsAppUrl, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/supabase';
import type { Hoop } from '../types';

interface HoopDetailModalProps {
  hoop: Hoop | null;
  onClose: () => void;
  onEdit?: (hoop: Hoop) => void;
  onRequestSimilar: (hoop: Hoop) => void;
}

export function HoopDetailModal({
  hoop,
  onClose,
  onEdit,
  onRequestSimilar,
}: HoopDetailModalProps) {
  const [showEmbed, setShowEmbed] = useState(false);

  useEffect(() => {
    setShowEmbed(false);
  }, [hoop?.id]);

  useEffect(() => {
    if (!hoop) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [hoop, onClose]);

  if (!hoop) return null;

  const swatches = parseThreadColors(hoop.colors_used);
  const priceLabel = formatHoopPrice(hoop.price);
  const reelLink = normalizeExternalUrl(hoop.instagram_reel_url);
  const embedUrl = parseInstagramEmbedUrl(hoop.instagram_reel_url);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2E4D]/55 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={hoop.title}
      onClick={onClose}
    >
      <div
        className="animate-fade-up relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#EAE0D2] bg-[#FAF6F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer sticky right-3 top-3 float-right z-20 m-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE0D2] bg-white/95 text-[#2B2620] shadow-sm transition hover:bg-[#1F2E4D] hover:text-white"
          aria-label="Close detail view"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="clear-none grid md:grid-cols-2">
          {/* Image / Embed column */}
          <div className="relative bg-[#F1E8DB] p-4 sm:p-6">
            {showEmbed && embedUrl ? (
              <div className="overflow-hidden rounded-2xl border border-[#EAE0D2] bg-white">
                <iframe
                  src={embedUrl}
                  title={`Instagram Reel for ${hoop.title}`}
                  className="h-[460px] w-full border-0"
                  allow="encrypted-media; picture-in-picture"
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="aspect-square overflow-hidden rounded-2xl border border-white/60 shadow-sm">
                <img
                  src={hoop.image_url}
                  alt={hoop.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {reelLink && (
              <div className="mt-3 flex flex-wrap gap-2">
                {embedUrl && (
                  <button
                    type="button"
                    onClick={() => setShowEmbed((prev) => !prev)}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-[#1F2E4D]/25 bg-white px-4 py-2 text-xs font-semibold text-[#1F2E4D] transition hover:bg-[#1F2E4D] hover:text-white"
                  >
                    <Film className="h-3.5 w-3.5" />
                    {showEmbed ? 'Show Photo' : 'Preview Reel Embed'}
                  </button>
                )}
                <a
                  href={reelLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C95A7A]/35 bg-[#F7E8ED] px-4 py-2 text-xs font-semibold text-[#C95A7A] transition hover:bg-[#C95A7A] hover:text-white"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  Watch on Instagram
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Details column */}
          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 pr-10">
              <span className="rounded-full bg-[#F7E8ED] px-3 py-1 text-xs font-medium text-[#C95A7A]">
                {hoop.category}
              </span>
              <span className="rounded-full border border-[#2F4838]/25 bg-[#E9F0EB] px-3 py-1 text-xs font-medium text-[#2F4838]">
                {hoop.status}
              </span>
            </div>

            <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold leading-tight text-[#1F2E4D]">
              {hoop.title}
            </h2>

            {priceLabel && (
              <p className="mt-2 inline-flex items-baseline gap-2">
                <span className="font-serif text-2xl font-semibold text-[#2F4838]">
                  {priceLabel}
                </span>
                <span className="text-xs text-[#7D7368]">Hand-stitched to order</span>
              </p>
            )}

            {hoop.description && (
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#655C52]">
                {hoop.description}
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE0D2] bg-white p-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-[#C69C3A]" />
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#655C52]">
                    Hoop Size
                  </span>
                  <span className="text-sm font-medium text-[#2B2620]">
                    {hoop.hoop_size}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#2F4838]" />
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#655C52]">
                    Fabric Base
                  </span>
                  <span className="text-sm font-medium text-[#2B2620]">
                    {hoop.fabric_type}
                  </span>
                </div>
              </div>
            </div>

            {swatches.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#655C52]">
                  Thread Color Notes
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {swatches.map((swatch, idx) => (
                    <span
                      key={`${swatch.name}-${idx}`}
                      className="inline-flex items-center gap-2 rounded-full border border-[#EAE0D2] bg-white px-3 py-1.5 text-xs font-medium text-[#2B2620]"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      {swatch.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-auto flex flex-col gap-2.5 pt-7">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestSimilar(hoop);
                }}
                className="cursor-pointer w-full rounded-full bg-[#2F4838] px-5 py-3 text-sm font-semibold text-[#FAF6F0] transition hover:bg-[#3D5B47]"
              >
                Request a Custom Hoop Like This
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C95A7A]/35 bg-white px-4 py-2.5 text-xs font-semibold text-[#C95A7A] transition hover:bg-[#F7E8ED]"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  DM @{INSTAGRAM_HANDLE.slice(0, 14)}…
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hi Uma! I loved "${hoop.title}" (${hoop.hoop_size}). Can we create a custom version?`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#2F4838]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#2F4838] transition hover:bg-[#E9F0EB]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>

              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    const target = hoop;
                    onClose();
                    onEdit(target);
                  }}
                  className="cursor-pointer mt-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#1F2E4D]/25 bg-[#EEF1F6] px-4 py-2.5 text-xs font-semibold text-[#1F2E4D] transition hover:bg-[#1F2E4D] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Hoop Details in Studio
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

