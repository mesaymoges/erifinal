import * as React from "react";

export type BrandLogoProps = {
  className?: string;
  title?: string;
};

// Inline SVG logo built for ERI brand tokens defined in globals.css
// Colors: emerald (var(--eri-emerald)), deep blue (var(--eri-deep-blue)), sun (var(--eri-sun))
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = "h-8 w-8", title = "Ethiopian Research Index" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="eri-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--eri-emerald)" />
          <stop offset="100%" stopColor="var(--eri-deep-blue)" />
        </linearGradient>
      </defs>
      {/* Outer ring */}
      <circle cx="32" cy="32" r="30" fill="none" stroke="url(#eri-g)" strokeWidth="4" />
      {/* Sun node */}
      <circle cx="48" cy="16" r="6" fill="var(--eri-sun)" />
      {/* Stylized E */}
      <path d="M18 18h18M18 32h14M18 46h18" stroke="var(--eri-emerald)" strokeWidth="4" strokeLinecap="round" />
      {/* Stylized R (curve) */}
      <path d="M34 18h8c5 0 8 3 8 7s-3 7-8 7h-8V18z" fill="none" stroke="var(--eri-deep-blue)" strokeWidth="4" />
      <path d="M42 32l7 12" stroke="var(--eri-deep-blue)" strokeWidth="4" strokeLinecap="round" />
      {/* Central node (research dot) */}
      <circle cx="32" cy="32" r="3" fill="var(--eri-sun)" />
    </svg>
  );
};

export default BrandLogo;