import { Instagram, Lock, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../lib/supabase';
import type { AppRoute } from '../types';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isOwnerSignedIn: boolean;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'gallery', label: 'Hoop Gallery' },
  { route: 'order', label: 'Custom Order' },
];

export function Navbar({ currentRoute, onNavigate, isOwnerSignedIn }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE0D2]/80 bg-[#FAF6F0]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69C3A] rounded-lg"
          aria-label="Go to Uma Hand Embroidery home"
        >
          <BrandMark />
        </button>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#2F4838] text-[#FAF6F0]'
                    : 'text-[#2B2620] hover:bg-[#F1E8DB] hover:text-[#2F4838]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="mx-2 h-5 w-px bg-[#EAE0D2]" aria-hidden="true" />

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C95A7A]/35 bg-white/80 px-3.5 py-2 text-sm font-medium text-[#C95A7A] transition-all hover:border-[#C95A7A] hover:bg-[#F7E8ED]"
            title={`@${INSTAGRAM_HANDLE} on Instagram`}
          >
            <Instagram className="h-4 w-4" />
            <span className="hidden lg:inline">@{INSTAGRAM_HANDLE}</span>
            <span className="lg:hidden">Instagram</span>
          </a>

          <button
            type="button"
            onClick={() => handleNav('studio')}
            className={`cursor-pointer ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-all ${
              currentRoute === 'studio'
                ? 'bg-[#1F2E4D] text-white'
                : isOwnerSignedIn
                  ? 'border border-[#2F4838]/30 bg-[#E9F0EB] text-[#2F4838]'
                  : 'text-[#655C52] hover:bg-[#F1E8DB] hover:text-[#1F2E4D]'
            }`}
            title={isOwnerSignedIn ? 'Open Artist Admin Studio' : 'Artist Admin Sign-In'}
            aria-label={isOwnerSignedIn ? 'Open Artist Admin Studio' : 'Artist Admin Sign-In'}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{isOwnerSignedIn ? 'Admin Studio' : 'Admin'}</span>
          </button>
        </nav>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C95A7A]/35 bg-white text-[#C95A7A]"
            aria-label="Instagram profile"
          >
            <Instagram className="h-4.5 w-4.5" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="cursor-pointer inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE0D2] bg-white text-[#2F4838]"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down drawer */}
      {menuOpen && (
        <div className="border-t border-[#EAE0D2] bg-[#FAF6F0] px-4 pb-5 pt-3 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`cursor-pointer w-full rounded-xl px-4 py-3 text-left text-base font-medium transition-colors ${
                    active
                      ? 'bg-[#2F4838] text-white'
                      : 'text-[#2B2620] hover:bg-[#F1E8DB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('studio')}
              className={`cursor-pointer mt-1 flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-base font-medium transition-colors ${
                currentRoute === 'studio'
                  ? 'bg-[#1F2E4D] text-white'
                  : 'border border-[#1F2E4D]/20 bg-white text-[#1F2E4D]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Private Artist Studio
              </span>
              {isOwnerSignedIn && (
                <span className="rounded-full bg-[#C69C3A]/20 px-2.5 py-0.5 text-xs font-semibold text-[#C69C3A]">
                  Signed in
                </span>
              )}
            </button>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border border-[#C95A7A]/35 bg-[#F7E8ED] px-4 py-3 text-sm font-semibold text-[#C95A7A]"
            >
              <Instagram className="h-4 w-4" />
              Follow @{INSTAGRAM_HANDLE}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

