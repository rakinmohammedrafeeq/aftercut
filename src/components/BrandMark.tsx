import React from "react";

interface BrandMarkProps {
  className?: string;
  size?: number;
}

/**
 * Original AfterCut mark: a cinema frame split by an angled editorial splice.
 */
export function BrandMark({ className = "", size = 24 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 8.5C4 7.67157 4.67157 7 5.5 7H15.6L11.8 25H5.5C4.67157 25 4 24.3284 4 23.5V8.5Z"
        fill="currentColor"
      />
      <path
        d="M19.8 7H26.5C27.3284 7 28 7.67157 28 8.5V23.5C28 24.3284 27.3284 25 26.5 25H16L19.8 7Z"
        fill="currentColor"
        fillOpacity="0.82"
      />
      <path
        d="M17.4 4L12.6 28"
        stroke="#E06D3B"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({ className = "", showTagline = false }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark size={24} className="text-[#F3EFE6] shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-sans text-[17px] font-semibold tracking-[-0.03em] text-[#F3EFE6]">
          After<span className="font-serif italic font-normal text-[20px] text-[#E06D3B] ml-[0.5px]">Cut</span>
        </span>
        {showTagline && (
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7F776A] mt-0.5">
            Release Studio
          </span>
        )}
      </span>
    </span>
  );
}
