import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "AfterCut — AI Release Studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0D0D0C",
          padding: "72px 84px",
          color: "#F3EFE6",
          fontFamily: "system-ui, sans-serif",
          border: "1px solid #2B2823",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 48,
              height: 48,
              background: "#191816",
              border: "1px solid #3E3932",
              borderRadius: 8,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
              <path
                d="M4 8.5C4 7.67157 4.67157 7 5.5 7H15.6L11.8 25H5.5C4.67157 25 4 24.3284 4 23.5V8.5Z"
                fill="#F3EFE6"
              />
              <path
                d="M19.8 7H26.5C27.3284 7 28 7.67157 28 8.5V23.5C28 24.3284 27.3284 25 26.5 25H16L19.8 7Z"
                fill="#F3EFE6"
                fillOpacity="0.82"
              />
              <path
                d="M17.4 4L12.6 28"
                stroke="#E06D3B"
                strokeWidth="2.6"
                strokeLinecap="square"
              />
            </svg>
          </div>
          <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.03em" }}>
            After<span style={{ color: "#E06D3B", fontStyle: "italic" }}>Cut</span>
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 880 }}>
          <div
            style={{
              fontSize: 16,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#E06D3B",
            }}
          >
            AI Release Studio
          </div>
          <div
            style={{
              fontSize: 70,
              lineHeight: 1.04,
              fontWeight: 500,
              letterSpacing: "-0.035em",
            }}
          >
            One idea. A complete release campaign.
          </div>
          <div style={{ fontSize: 26, color: "#B8B0A1", lineHeight: 1.35 }}>
            Compare creative directions before generating your film or music release kit.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2B2823",
            paddingTop: 24,
            fontSize: 16,
            color: "#7F776A",
          }}
        >
          <span>01 Brief  →  02 Creative Direction  →  03 Release Kit</span>
          <span>Built for independent film &amp; music</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
