import { Heart, Instagram, Lock, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/supabase';
import type { AppRoute } from '../types';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 border-t border-[#EAE0D2] bg-[#F5EFE6]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3 md:items-start">
          <div>
            <BrandMark compact />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#655C52]">
              Hand-stitched floral, lotus, and keepsake embroidery hoops made slowly with
              natural linen, cotton floss, patience, and warmth.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <h3 className="font-serif text-base font-semibold text-[#1F2E4D]">Explore</h3>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="cursor-pointer w-fit text-[#655C52] transition-colors hover:text-[#2F4838]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className="cursor-pointer w-fit text-[#655C52] transition-colors hover:text-[#2F4838]"
            >
              Hoop Gallery &amp; Reels
            </button>
            <button
              type="button"
              onClick={() => handleNav('order')}
              className="cursor-pointer w-fit text-[#655C52] transition-colors hover:text-[#2F4838]"
            >
              Request a Custom Hoop
            </button>
            <button
              type="button"
              onClick={() => handleNav('studio')}
              className="cursor-pointer inline-flex w-fit items-center gap-1.5 text-[#655C52] transition-colors hover:text-[#1F2E4D]"
            >
              <Lock className="h-3.5 w-3.5" />
              Artist Studio (Private)
            </button>
          </div>

          <div>
            <h3 className="font-serif text-base font-semibold text-[#1F2E4D]">
              Connect &amp; Custom Orders
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#C95A7A]/35 bg-white px-4 py-2 text-sm font-medium text-[#C95A7A] transition-colors hover:bg-[#F7E8ED]"
              >
                <Instagram className="h-4 w-4" />@{INSTAGRAM_HANDLE}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hi Uma! I loved your hand embroidery hoops and would love to ask about a custom gift hoop.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#2F4838]/30 bg-white px-4 py-2 text-sm font-medium text-[#2F4838] transition-colors hover:bg-[#2F4838] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="stitch-border my-8 opacity-60" aria-hidden="true" />

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-[#655C52] sm:flex-row">
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="h-3.5 w-3.5 fill-[#C95A7A] text-[#C95A7A]" /> as a
            gift for Uma Hand Embroidery
          </p>
          <p>© {new Date().getFullYear()} @{INSTAGRAM_HANDLE}</p>
        </div>
      </div>
    </footer>
  );
}

