import { Film, Pencil, Sparkles } from 'lucide-react';
import { parseThreadColors } from '../lib/instagram';
import type { Hoop, HoopStatus } from '../types';

interface HoopCardProps {
  hoop: Hoop;
  onSelect: (hoop: Hoop) => void;
  onEdit?: (hoop: Hoop) => void;
  showStatus?: boolean;
}

const STATUS_BADGE: Record<HoopStatus, string> = {
  Idea: 'bg-[#F6EFE0] text-[#8E6B1E] border-[#C69C3A]/35',
  Tracing: 'bg-[#EEF1F6] text-[#1F2E4D] border-[#1F2E4D]/20',
  Stitching: 'bg-[#F7E8ED] text-[#A84362] border-[#C95A7A]/30',
  'Ready / Posted': 'bg-[#E9F0EB] text-[#2F4838] border-[#2F4838]/25',
};

const CATEGORY_ACCENT: Record<Hoop['category'], string> = {
  Floral: 'text-[#C95A7A] bg-[#F7E8ED]',
  'Lotus & Traditional': 'text-[#1F2E4D] bg-[#EEF1F6]',
  'Custom Gifts': 'text-[#2F4838] bg-[#E9F0EB]',
};

export function HoopCard({ hoop, onSelect, onEdit, showStatus = false }: HoopCardProps) {
  const swatches = parseThreadColors(hoop.colors_used).slice(0, 5);
  const hasReel = Boolean(hoop.instagram_reel_url?.trim());

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#EAE0D2] bg-white hoop-card-shadow transition-all duration-300 hover:-translate-y-1 hover:hoop-card-shadow-hover"
    >
      <button
        type="button"
        onClick={() => onSelect(hoop)}
        className="cursor-pointer relative block aspect-square w-full overflow-hidden bg-[#F1E8DB] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C69C3A]"
        aria-label={`Inspect ${hoop.title}`}
      >
        <img
          src={hoop.image_url}
          alt={hoop.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Top overlays */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {hoop.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-[#8E6B1E] shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[#C69C3A]" />
              Featured
            </span>
          )}
          {hasReel && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1F2E4D]/88 px-2.5 py-1 text-[11px] font-medium text-white shadow-sm backdrop-blur-sm">
              <Film className="h-3 w-3 text-[#E6C572]" />
              Reel
            </span>
          )}
        </div>

        {/* Bottom hoop size chip */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#FAF6F0]/92 px-3 py-1 text-[11px] font-medium text-[#2B2620] shadow-sm backdrop-blur-sm">
          {hoop.hoop_size}
        </div>
      </button>

      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(hoop);
          }}
          className="cursor-pointer absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE0D2] bg-white/95 text-[#1F2E4D] shadow-sm transition hover:bg-[#1F2E4D] hover:text-white"
          title="Edit hoop"
          aria-label={`Edit ${hoop.title}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${CATEGORY_ACCENT[hoop.category]}`}
          >
            {hoop.category}
          </span>
          {showStatus && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE[hoop.status]}`}
            >
              {hoop.status}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(hoop)}
          className="cursor-pointer mt-2.5 text-left"
        >
          <h3 className="font-serif text-lg font-semibold leading-snug text-[#1F2E4D] transition-colors group-hover:text-[#2F4838]">
            {hoop.title}
          </h3>
        </button>

        <p className="mt-1 text-xs text-[#655C52]">{hoop.fabric_type}</p>

        {swatches.length > 0 && (
          <div className="mt-auto pt-3.5">
            <div className="flex items-center gap-1.5">
              <div className="flex -space-x-1">
                {swatches.map((swatch, idx) => (
                  <span
                    key={`${swatch.name}-${idx}`}
                    title={swatch.name}
                    className="inline-block h-4 w-4 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>
              <span className="truncate text-[11px] text-[#655C52]">
                {swatches.map((s) => s.name).join(', ')}
              </span>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

