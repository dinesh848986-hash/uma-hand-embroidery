import { Film, Pencil } from 'lucide-react';
import { formatHoopPrice, parseThreadColors } from '../lib/instagram';
import type { Hoop, HoopStatus } from '../types';

interface HoopCardProps {
  hoop: Hoop;
  onSelect: (hoop: Hoop) => void;
  onEdit?: (hoop: Hoop) => void;
  showStatus?: boolean;
}

const STATUS_BADGE: Record<HoopStatus, string> = {
  Idea: 'bg-[#F6EFE0] text-[#8E6B1E]',
  Tracing: 'bg-[#EEF1F6] text-[#1F2E4D]',
  Stitching: 'bg-[#F7E8ED] text-[#A84362]',
  Ready: 'bg-[#E9F0EB] text-[#2F4838]',
  Poster: 'bg-[#F6EFE0] text-[#6B5014]',
};

const CATEGORY_STYLE: Record<Hoop['category'], { pill: string; bar: string }> = {
  Floral: {
    pill: 'bg-[#F8E5EC] text-[#A83E5F]',
    bar: 'bg-[#C95A7A]',
  },
  Lotus: {
    pill: 'bg-[#E8ECF4] text-[#1F2E4D]',
    bar: 'bg-[#1F2E4D]',
  },
  Traditional: {
    pill: 'bg-[#F7EFE0] text-[#8E6B1E]',
    bar: 'bg-[#C69C3A]',
  },
  'Custom Gift': {
    pill: 'bg-[#E5EFE8] text-[#2F4838]',
    bar: 'bg-[#2F4838]',
  },
};

export function HoopCard({ hoop, onSelect, onEdit, showStatus = false }: HoopCardProps) {
  const swatches = parseThreadColors(hoop.colors_used).slice(0, 4);
  const hasReel = Boolean(hoop.instagram_reel_url?.trim());
  const catStyle = CATEGORY_STYLE[hoop.category];
  const priceLabel = formatHoopPrice(hoop.price);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#EAE0D2]/90 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D9CBB6] hover:shadow-[0_14px_34px_rgba(43,38,32,0.1)]">
      <div className={`h-1 w-full ${catStyle.bar} opacity-80`} aria-hidden="true" />
      <button
        type="button"
        onClick={() => onSelect(hoop)}
        className="cursor-pointer relative block aspect-[4/4.2] w-full overflow-hidden bg-[#F1E8DB] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C69C3A]"
        aria-label={`Inspect ${hoop.title}`}
      >
        <img
          src={hoop.image_url}
          alt={hoop.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Minimal natural photo corner cue — only show Reel icon if present */}
        {hasReel && (
          <span
            title="Includes Instagram Reel"
            className="pointer-events-none absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1F2E4D]/75 text-white backdrop-blur-xs"
          >
            <Film className="h-3.5 w-3.5" />
          </span>
        )}
      </button>

      {onEdit && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(hoop);
          }}
          className="cursor-pointer absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/92 px-3 py-1.5 text-[11px] font-semibold text-[#1F2E4D] shadow-sm backdrop-blur-xs transition hover:bg-[#1F2E4D] hover:text-white"
          title="Edit or replace this hoop photo"
          aria-label={`Edit ${hoop.title}`}
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
      )}

      <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.04em] uppercase ${catStyle.pill}`}>
            {hoop.category}
          </span>
          {showStatus ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[hoop.status]}`}
            >
              {hoop.status}
            </span>
          ) : priceLabel ? (
            <span className="text-sm font-semibold text-[#2F4838]">
              {priceLabel}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onSelect(hoop)}
          className="cursor-pointer mt-1.5 text-left"
        >
          <h3 className="font-serif text-[19px] font-medium leading-snug text-[#1F2E4D] transition-colors group-hover:text-[#2F4838]">
            {hoop.title}
          </h3>
        </button>

        <p className="mt-1 text-xs text-[#655C52]">
          {hoop.hoop_size} <span aria-hidden="true">·</span> {hoop.fabric_type}
        </p>

        {swatches.length > 0 && (
          <div className="mt-auto flex items-center gap-2 pt-3">
            <div className="flex items-center gap-1">
              {swatches.map((swatch, idx) => (
                <span
                  key={`${swatch.name}-${idx}`}
                  title={swatch.name}
                  className="inline-block h-2.5 w-2.5 rounded-full border border-black/10"
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
            <span className="truncate text-[11px] text-[#7D7368]">
              {swatches.map((s) => s.name).join(', ')}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
