interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

/**
 * Timeless pure typographic studio wordmark — zero clipart or heavy icons.
 * Matches warm editorial linen photography and boutique hand-embroidery tags.
 */
export function BrandMark({ compact = false, className = '' }: BrandMarkProps) {
  return (
    <div className={`inline-flex flex-col leading-none ${className}`}>
      <div className="flex items-baseline gap-1.5">
        <span
          className={`font-serif italic font-semibold tracking-[-0.02em] text-[#1F2E4D] ${
            compact ? 'text-[24px]' : 'text-[27px] sm:text-[30px]'
          }`}
        >
          Uma
        </span>
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-[#C95A7A]"
          aria-hidden="true"
        />
      </div>
      <div className="mt-0.5 flex items-center gap-2">
        <span className="h-px w-4 bg-[#C69C3A]" aria-hidden="true" />
        <span
          className={`font-sans font-medium uppercase tracking-[0.26em] text-[#655C52] ${
            compact ? 'text-[8.5px]' : 'text-[9px] sm:text-[9.5px]'
          }`}
        >
          Hand Embroidery
        </span>
      </div>
    </div>
  );
}
