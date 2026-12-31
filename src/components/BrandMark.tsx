interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

/**
 * Refined, fine-line artisan brand mark inspired by a wooden embroidery hoop,
 * a delicate botanical sprig, and a classic italic serif monogram.
 */
export function BrandMark({ compact = false, className = '' }: BrandMarkProps) {
  const size = compact ? 34 : 42;
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Minimalist brass clasp at top */}
        <line x1="27" y1="7.5" x2="37" y2="7.5" stroke="#B68B37" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="29.5" y="9" width="5" height="3.2" rx="1" stroke="#B68B37" strokeWidth="1.1" fill="#FAF6F0" />

        {/* Fine double wooden hoop rim */}
        <circle cx="32" cy="34.5" r="22.5" stroke="#A67F3C" strokeWidth="1.4" fill="#FFFDF9" />
        <circle cx="32" cy="34.5" r="19.6" stroke="#2F4838" strokeWidth="0.65" strokeDasharray="2 2.4" opacity="0.45" />

        {/* Delicate diagonal botanical sprig */}
        <path
          d="M21 44C26 39 34 31 42 23"
          stroke="#2F4838"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M28 37C24.5 36.2 22.8 33.8 23.2 31.2C26 31.5 28 33.5 28 37Z"
          fill="#2F4838"
          fillOpacity="0.82"
        />
        <path
          d="M35.5 29.5C36.4 26 38.8 24.4 41.3 24.6C41 27.3 39 29.4 35.5 29.5Z"
          fill="#2F4838"
          fillOpacity="0.78"
        />
        <path
          d="M32 33C35.2 33.5 37.3 35.8 37 38.5C34.2 38.2 32.1 36.1 32 33Z"
          fill="#2F4838"
          fillOpacity="0.62"
        />

        {/* Soft hand-drawn rose/lotus buds */}
        <circle cx="42.4" cy="22.4" r="2.9" fill="#C95A7A" fillOpacity="0.88" />
        <circle cx="29.6" cy="25.2" r="1.9" fill="#C95A7A" fillOpacity="0.65" />
        <circle cx="22.5" cy="43.5" r="1.4" fill="#C69C3A" fillOpacity="0.85" />

        {/* Classic slender italic monogram "U" */}
        <text
          x="32"
          y="42"
          textAnchor="middle"
          fill="#1F2E4D"
          fillOpacity="0.9"
          fontFamily="Playfair Display, Georgia, serif"
          fontStyle="italic"
          fontWeight="600"
          fontSize="18"
        >
          U
        </text>
      </svg>

      <div className="leading-none">
        <span className="block font-serif text-[20px] sm:text-[22px] font-medium tracking-[-0.01em] text-[#1F2E4D]">
          Uma
        </span>
        <span className="mt-1 block text-[9.5px] sm:text-[10px] font-medium tracking-[0.22em] uppercase text-[#655C52]">
          Hand Embroidery
        </span>
      </div>
    </div>
  );
}
