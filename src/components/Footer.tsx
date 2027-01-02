import { Heart, Instagram, Lock, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/supabase';
import type { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 border-t-4 border-[#C69C3A] bg-[#2F4838] text-[#FAF6F0]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3 md:items-start">
          <div>
            <div className="inline-flex items-center gap-3 leading-none">
              <img
                src="/images/uma-logo.png"
                alt="Uma Hand Embroidery logo"
                className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-[#E6C572]/60 shadow-sm"
              />
              <div className="inline-flex flex-col leading-none">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-serif italic text-[28px] font-semibold tracking-[-0.02em] text-[#FAF6F0]">
                    Uma
                  </span>
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#E684A0]" aria-hidden="true" />
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="h-px w-4 bg-[#E6C572]" aria-hidden="true" />
                  <span className="text-[9px] font-medium uppercase tracking-[0.24em] text-[#D7E2DA]">
                    Hand Embroidery
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#D7E2DA]">
              Hand-stitched floral, lotus, and keepsake embroidery hoops made slowly with
              natural linen, cotton floss, patience, and warmth.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <h3 className="font-serif text-base font-semibold text-[#E6C572]">Explore</h3>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="cursor-pointer w-fit text-[#E6EFE9] transition-colors hover:text-[#E6C572]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className="cursor-pointer w-fit text-[#E6EFE9] transition-colors hover:text-[#E6C572]"
            >
              Hoop Gallery &amp; Reels
            </button>
            <button
              type="button"
              onClick={() => handleNav('order')}
              className="cursor-pointer w-fit text-[#E6EFE9] transition-colors hover:text-[#E6C572]"
            >
              Request a Custom Hoop
            </button>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                handleNav('admin');
              }}
              className="cursor-pointer inline-flex w-fit items-center gap-1.5 text-[#BFD0C4] transition-colors hover:text-[#E6C572]"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin
            </a>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-[#E6C572]">
              Connect &amp; Custom Orders
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#C95A7A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#B44A69]"
              >
                <Instagram className="h-4 w-4" />@{INSTAGRAM_HANDLE}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hi Uma! I loved your hand embroidery hoops and would love to ask about a custom gift hoop.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E6C572]/50 bg-white/10 px-4 py-2 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#C69C3A] hover:text-[#1F2E4D]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="stitch-border my-8 opacity-75" aria-hidden="true" />

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-[#D7E2DA] sm:flex-row">
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="h-3.5 w-3.5 fill-[#E684A0] text-[#E684A0]" /> as a
            gift for Uma Hand Embroidery
          </p>
          <p>© {new Date().getFullYear()} @{INSTAGRAM_HANDLE}</p>
        </div>
      </div>
    </footer>
  );
}

