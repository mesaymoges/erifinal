import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  const bg = "#F5F5F5"; // var(--eri-light)
  const ink = "#2E2E2E"; // var(--eri-charcoal)
  const emerald = "#007B3E"; // var(--eri-emerald)
  const deepBlue = "#1E2A5E"; // var(--eri-deep-blue)
  const sun = "#FDB813"; // var(--eri-sun)

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: bg,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 32,
            padding: 48,
            borderRadius: 16,
            border: `2px solid ${ink}20`,
            background: "#ffffff",
          }}
        >
          {/* Logo mark */}
          <svg width="140" height="140" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="eri-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={emerald} />
                <stop offset="100%" stopColor={deepBlue} />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="30" fill="none" stroke="url(#eri-g)" strokeWidth="4" />
            <circle cx="48" cy="16" r="6" fill={sun} />
            <path d="M18 18h18M18 32h14M18 46h18" stroke={emerald} strokeWidth="4" strokeLinecap="round" />
            <path d="M34 18h8c5 0 8 3 8 7s-3 7-8 7h-8V18z" fill="none" stroke={deepBlue} strokeWidth="4" />
            <path d="M42 32l7 12" stroke={deepBlue} strokeWidth="4" strokeLinecap="round" />
            <circle cx="32" cy="32" r="3" fill={sun} />
          </svg>

          {/* Text block */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                color: deepBlue,
                lineHeight: 1.1,
                fontFamily: 'Montserrat, Arial, Helvetica, sans-serif',
              }}
            >
              Ethiopian Research Index
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 28,
                color: ink,
                fontFamily: 'Lato, Inter, Arial, Helvetica, sans-serif',
              }}
            >
              Weekly updates, rankings, and stories from Ethiopian research
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}