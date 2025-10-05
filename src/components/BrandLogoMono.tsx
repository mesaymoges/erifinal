import * as React from "react";

export type BrandLogoMonoProps = {
  className?: string;
  title?: string;
};

// Monochrome variant uses currentColor for strokes/fills so it adapts to context
export const BrandLogoMono: React.FC<BrandLogoMonoProps> = ({ className = "h-8 w-8", title = "Ethiopian Research Index" }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="48" cy="16" r="6" fill="currentColor" />
      <path d="M18 18h18M18 32h14M18 46h18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M34 18h8c5 0 8 3 8 7s-3 7-8 7h-8V18z" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M42 32l7 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="3" fill="currentColor" />
    </svg>
  );
};

export default BrandLogoMono;