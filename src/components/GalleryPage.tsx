import { Film, Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HOOP_CATEGORIES, type Hoop, type HoopCategory } from '../types';
import { HoopCard } from './HoopCard';

interface GalleryPageProps {
  hoops: Hoop[];
  isOwnerSignedIn: boolean;
  onSelectHoop: (hoop: Hoop) => void;
  onOpenNewHoop?: () => void;
  onEditHoop?: (hoop: Hoop) => void;
}

type FilterValue = 'All' | HoopCategory;

const ACTIVE_FILTER_STYLE: Record<FilterValue, string> = {
  All: 'bg-[#1F2E4D] text-[#FAF6F0] shadow-sm',
  Floral: 'bg-[#C95A7A] text-white shadow-sm',
  'Lotus & Traditional': 'bg-[#C69C3A] text-[#1F2E4D] shadow-sm',
  'Custom Gifts': 'bg-[#2F4838] text-[#FAF6F0] shadow-sm',
};

const INACTIVE_FILTER_STYLE: Record<FilterValue, string> = {
  All: 'bg-[#EEF1F6] text-[#1F2E4D] hover:bg-[#E1E7F0]',
  Floral: 'bg-[#F8E7ED] text-[#A83E5F] hover:bg-[#F3D8E2]',
  'Lotus & Traditional': 'bg-[#F7EFE0] text-[#8E6B1E] hover:bg-[#EFE2C8]',
  'Custom Gifts': 'bg-[#E7F0EA] text-[#2F4838] hover:bg-[#D8E7DD]',
};

export function GalleryPage({
  hoops,
  isOwnerSignedIn,
  onSelectHoop,
  onOpenNewHoop,
  onEditHoop,
}: GalleryPageProps) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>('All');
  const [onlyReels, setOnlyReels] = useState(false);
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      All: hoops.length,
      Floral: 0,
      'Lotus & Traditional': 0,
      'Custom Gifts': 0,
    };
    hoops.forEach((h) => {
      map[h.category] += 1;
    });
    return map;
  }, [hoops]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return hoops.filter((hoop) => {
      if (activeFilter !== 'All' && hoop.category !== activeFilter) return false;
      if (onlyReels && !hoop.instagram_reel_url?.trim()) return false;
      if (!needle) return true;
      return (
        hoop.title.toLowerCase().includes(needle) ||
        hoop.colors_used.toLowerCase().includes(needle) ||
        hoop.fabric_type.toLowerCase().includes(needle) ||
        hoop.hoop_size.toLowerCase().includes(needle) ||
        hoop.description.toLowerCase().includes(needle)
      );
    });
  }, [hoops, activeFilter, onlyReels, query]);

  const filters: FilterValue[] = ['All', ...HOOP_CATEGORIES];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C95A7A]">
            Portfolio &amp; Reels Showcase
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#1F2E4D] sm:text-5xl">
            Hoop Gallery
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#655C52] sm:text-base">
            Tap any hoop to inspect thread color notes, fabric texture, wooden hoop size,
            and linked Instagram Reels.
          </p>
        </div>

        {isOwnerSignedIn && onOpenNewHoop && (
          <button
            type="button"
            onClick={onOpenNewHoop}
            className="cursor-pointer inline-flex w-fit items-center gap-2 rounded-full bg-[#2F4838] px-5 py-3 text-sm font-semibold text-[#FAF6F0] shadow-sm transition hover:bg-[#3D5B47]"
          >
            <Plus className="h-4 w-4" />
            Add New Hoop
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-[#EAE0D2] bg-white p-4 sm:p-5 hoop-card-shadow">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`cursor-pointer inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active ? ACTIVE_FILTER_STYLE[filter] : INACTIVE_FILTER_STYLE[filter]
                }`}
              >
                <span>{filter}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                    active ? 'bg-black/15 text-current' : 'bg-white/75 text-current'
                  }`}
                >
                  {counts[filter]}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setOnlyReels((prev) => !prev)}
            className={`cursor-pointer ml-auto inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
              onlyReels
                ? 'border-[#1F2E4D] bg-[#1F2E4D] text-white'
                : 'border-[#EAE0D2] bg-white text-[#1F2E4D] hover:bg-[#EEF1F6]'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            Reels Only
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#655C52]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by hoop title, thread color (e.g. gold, lotus, rose), or fabric..."
            className="w-full rounded-2xl border border-[#EAE0D2] bg-[#FAF6F0] py-2.5 pl-10 pr-10 text-sm text-[#2B2620] placeholder:text-[#8E8478] focus:border-[#C69C3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C69C3A]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#655C52] hover:bg-[#EAE0D2]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Masonry / Instagram-style Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#C69C3A]/45 bg-white/70 px-6 py-16 text-center">
          <p className="font-serif text-xl font-semibold text-[#1F2E4D]">
            No hoops match that filter yet
          </p>
          <p className="mt-2 text-sm text-[#655C52]">
            Try switching to “All” or clearing your search note.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('All');
              setOnlyReels(false);
              setQuery('');
            }}
            className="cursor-pointer mt-5 rounded-full bg-[#2F4838] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3D5B47]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((hoop) => (
            <HoopCard
              key={hoop.id}
              hoop={hoop}
              onSelect={onSelectHoop}
              onEdit={isOwnerSignedIn ? onEditHoop : undefined}
              showStatus={isOwnerSignedIn}
            />
          ))}
        </div>
      )}
    </div>
  );
}

