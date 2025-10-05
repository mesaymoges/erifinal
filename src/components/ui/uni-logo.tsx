"use client";

import * as React from "react";

export type UniLogoProps = {
  name?: string | null;
  size?: number; // pixels
  className?: string;
  title?: string;
};

// Lightweight placeholder "logo": colored circle with initials.
// Replace later with actual logo URLs when available.
export const UniLogo: React.FC<UniLogoProps> = ({ name, size = 16, className, title }) => {
  const text = (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  // deterministic color from name
  const hue = (() => {
    const n = (name || "u").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return n % 360;
  })();
  const bg = `hsl(${hue} 70% 90%)`;
  const fg = `hsl(${hue} 50% 30%)`;

  return (
    <span
      className={className}
      title={title || name || "University"}
      aria-label={title || name || "University"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        borderRadius: 9999,
        background: bg,
        color: fg,
        fontSize: Math.max(9, Math.floor(size * 0.55)),
        lineHeight: 1,
        fontWeight: 700,
      }}
    >
      {text}
    </span>
  );
};