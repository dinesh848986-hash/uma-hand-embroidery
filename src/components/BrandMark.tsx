interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className = '' }: BrandMarkProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer wooden embroidery hoop */}
        <circle cx="32" cy="34" r="24" fill="#FFFDF9" stroke="#C69C3A" strokeWidth="4.5" />
        {/* Brass clasp screw at top */}
        <rect x="27" y="4" width="10" height="5" rx="2" fill="#C69C3A" />
        <line x1="23" y1="6.5" x2="41" y2="6.5" stroke="#9B7524" strokeWidth="2" strokeLinecap="round" />
        {/* Inner running stitch ring */}
        <circle
          cx="32"
          cy="34"
          r="19.5"
          stroke="#2F4838"
          strokeWidth="1.25"
          strokeDasharray="3.5 2.5"
          opacity="0.6"
        />
        {/* Delicate lotus petal motif */}
        <path
          d="M32 19C36.5 24 39.5 28.5 39.5 33.5C39.5 38 36.2 41.5 32 41.5C27.8 41.5 24.5 38 24.5 33.5C24.5 28.5 27.5 24 32 19Z"
          fill="#C95A7A"
          opacity="0.92"
        />
        <path
          d="M21 37C24.5 36.5 28.5 38 32 42C35.5 38 39.5 36.5 43 37"
          stroke="#2F4838"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="32.5" r="2" fill="#FAF6F0" />
      </svg>
      <div className="leading-tight">
        <span className="block font-serif text-lg sm:text-[19px] font-semibold tracking-tight text-[#1F2E4D]">
          Uma Hand Embroidery
        </span>
        {!compact && (
          <span className="hidden sm:block text-[11px] tracking-[0.14em] uppercase text-[#655C52]">
            Stitched with Patience &amp; Love
          </span>
        )}
      </div>
    </div>
  );
}

