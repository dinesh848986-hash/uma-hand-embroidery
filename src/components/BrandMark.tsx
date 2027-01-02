interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

/**
 * Uma Hand Embroidery circular floral emblem logo paired with the studio wordmark.
 */
export function BrandMark({ compact = false, className = '' }: BrandMarkProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 leading-none ${className}`}>
      <img
        src="/images/uma-logo.png"
        alt="Uma Hand Embroidery logo"
        className={`shrink-0 rounded-full object-cover ring-1 ring-[#C69C3A]/45 shadow-2xs ${
          compact ? 'h-10 w-10' : 'h-11 w-11 sm:h-12 sm:w-12'
        }`}
      />
      <div className="inline-flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-serif italic font-semibold tracking-[-0.02em] text-[#1F2E4D] ${
              compact ? 'text-[22px]' : 'text-[24px] sm:text-[26px]'
            }`}
          >
            Uma
          </span>
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-[#C95A7A]"
            aria-hidden="true"
          />
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span className="h-px w-3.5 bg-[#C69C3A]" aria-hidden="true" />
          <span
            className={`font-sans font-medium uppercase tracking-[0.22em] text-[#655C52] ${
              compact ? 'text-[8px]' : 'text-[8.5px] sm:text-[9px]'
            }`}
          >
            Hand Embroidery
          </span>
        </div>
      </div>
    </div>
  );
}
