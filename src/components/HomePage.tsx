import { ArrowRight, Gift, Heart, Instagram, Sparkles, Sprout } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/supabase';
import type { AppRoute, Hoop } from '../types';
import { HoopCard } from './HoopCard';

interface HomePageProps {
  hoops: Hoop[];
  onNavigate: (route: AppRoute) => void;
  onSelectHoop: (hoop: Hoop) => void;
  onEditHoop?: (hoop: Hoop) => void;
}

const STEPS = [
  {
    step: '01',
    title: 'Share Your Story',
    text: 'Tell Uma the occasion, favorite floral or lotus motifs, hoop size, and thread palette.',
    accent: 'text-white bg-[#C95A7A]',
    card: 'border-t-4 border-t-[#C95A7A] bg-gradient-to-b from-[#FDF5F8] to-white',
  },
  {
    step: '02',
    title: 'Stitched by Hand',
    text: 'Every petal, French knot, and golden outline is slowly traced and hand-embroidered onto natural linen.',
    accent: 'text-white bg-[#1F2E4D]',
    card: 'border-t-4 border-t-[#1F2E4D] bg-gradient-to-b from-[#F4F6FA] to-white',
  },
  {
    step: '03',
    title: 'Wrapped to Gift',
    text: 'Neatly finished at the back, framed in a warm wooden hoop, and ready to hang or gift with love.',
    accent: 'text-white bg-[#2F4838]',
    card: 'border-t-4 border-t-[#2F4838] bg-gradient-to-b from-[#F2F7F4] to-white',
  },
];

export function HomePage({
  hoops,
  onNavigate,
  onSelectHoop,
  onEditHoop,
}: HomePageProps) {
  const featured = hoops.filter((h) => h.featured).slice(0, 3);
  const displayFeatured = featured.length > 0 ? featured : hoops.slice(0, 3);

  const go = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* Cozy Hero Banner */}
      <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#EAE0D2] bg-[#F1E8DB] hoop-card-shadow">
          <div className="relative min-h-[460px] sm:min-h-[500px] lg:min-h-[540px] flex items-center">
            <img
              src="/images/hero-embroidery.jpg?v=2"
              alt="Hand-embroidered blush roses and eucalyptus wooden hoop flat-lay"
              className="absolute inset-0 h-full w-full object-cover object-right"
            />
            {/* Warm cream editorial scrim for effortless readability */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#FAF6F0]/95 via-[#FAF6F0]/86 to-[#FAF6F0]/22 sm:via-[#FAF6F0]/78 sm:to-transparent"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#FAF6F0]/90 via-transparent to-transparent sm:hidden"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-xl px-6 py-12 sm:px-12 sm:py-16 lg:px-14">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C95A7A]/30 bg-gradient-to-r from-[#F9E8EE] via-[#FFF9EE] to-[#E8F1EC] px-4 py-1.5 text-xs font-semibold tracking-wide text-[#8E3C56] shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-[#C69C3A]" />
                Handcrafted Hoop Art Studio
              </div>

              <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-[#1F2E4D] sm:text-5xl lg:text-[56px]">
                Uma Hand Embroidery
              </h1>

              <p className="mt-4 font-serif text-xl italic leading-snug text-[#C95A7A] sm:text-2xl">
                Handmade with Thread, Patience &amp; Love
              </p>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#4F473E] sm:text-base">
                Cozy botanical florals, sacred royal navy &amp; gold lotus hoops, and
                thoughtful custom gift pieces — stitched slowly one thread at a time.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => go('gallery')}
                  className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#2F4838] px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] shadow-sm transition-all hover:bg-[#3D5B47] hover:shadow-md"
                >
                  View Hoop Gallery
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C95A7A]/45 bg-white/90 px-5 py-3.5 text-sm font-semibold text-[#C95A7A] backdrop-blur-xs transition-all hover:border-[#C95A7A] hover:bg-[#F7E8ED]"
                >
                  <Instagram className="h-4 w-4" />@{INSTAGRAM_HANDLE}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Colorful craft promises strip */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#2F4838]/15 bg-gradient-to-br from-[#E6F1EA] to-[#F6FAF7] px-5 py-4 shadow-2xs">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2F4838] text-[#FAF6F0] shadow-xs">
              <Sprout className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#1F2E4D]">Natural Linen &amp; Cotton</p>
              <p className="text-xs text-[#4F5D54]">Warm beechwood &amp; bamboo hoops</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#C95A7A]/20 bg-gradient-to-br from-[#F9E6ED] to-[#FDF5F8] px-5 py-4 shadow-2xs">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C95A7A] text-white shadow-xs">
              <Heart className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#1F2E4D]">100% Hand-Stitched</p>
              <p className="text-xs text-[#70505C]">Every French knot &amp; petal by hand</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#C69C3A]/25 bg-gradient-to-br from-[#F8EFDB] to-[#FCF8EE] px-5 py-4 shadow-2xs">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C69C3A] text-[#1F2E4D] shadow-xs">
              <Gift className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#1F2E4D]">Custom Gift Keepsakes</p>
              <p className="text-xs text-[#6B5A32]">Tailored colors, dates &amp; florals</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Hoops */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-18">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C95A7A]">
              Curated Showcase
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#1F2E4D] sm:text-4xl">
              Featured Hoops
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#655C52] sm:text-[15px]">
              A few signature designs — from soft botanical florals to royal navy &amp; gold
              lotus work and heirloom custom gift hoops.
            </p>
          </div>
          <button
            type="button"
            onClick={() => go('gallery')}
            className="cursor-pointer inline-flex w-fit items-center gap-1.5 rounded-full border border-[#2F4838]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#2F4838] transition hover:bg-[#2F4838] hover:text-white"
          >
            Explore All Hoops ({hoops.length})
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayFeatured.map((hoop) => (
            <HoopCard
              key={hoop.id}
              hoop={hoop}
              onSelect={onSelectHoop}
              onEdit={onEditHoop}
            />
          ))}
        </div>
      </section>

      {/* Subtle stitched divider */}
      <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="stitch-border" aria-hidden="true" />
      </div>

      {/* How a custom hoop comes to life */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C69C3A]">
            Slow-Made Gifting
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#1F2E4D] sm:text-4xl">
            From Thread Idea to Keepsake Hoop
          </h2>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className={`rounded-3xl border border-[#EAE0D2] p-6 hoop-card-shadow ${item.card}`}
            >
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.accent}`}
              >
                Step {item.step}
              </span>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#1F2E4D]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#655C52]">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Warm Custom Order CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#1F2E4D]/15 bg-[#1F2E4D] px-6 py-12 text-center text-[#FAF6F0] sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border-[12px] border-[#C69C3A]/20"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-16 -left-12 h-56 w-56 rounded-full border-[12px] border-[#C95A7A]/20"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6C572]">
              Bespoke Commissions Open
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              Have a meaningful gift in mind?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#EAE0D2] sm:text-base">
              Anniversaries, birthdays, housewarmings, or a peaceful corner of your own home
              — let’s stitch something unforgettable together.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => go('order')}
                className="cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#C69C3A] px-7 py-3.5 text-sm font-semibold text-[#1F2E4D] transition hover:bg-[#D5AE51]"
              >
                Request a Custom Hoop
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Instagram className="h-4 w-4" />
                DM on Instagram
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

