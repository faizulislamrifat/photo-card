import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Photo Card — বাংলা নিউজ ফটো কার্ড স্টুডিও";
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
          padding: "64px",
          background: "linear-gradient(135deg, #264653 0%, #1b3a44 55%, #12272f 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "18px",
                background: "linear-gradient(135deg, #2A9D8F, #264653)",
                border: "3px solid #E9C46A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 900,
                color: "#E9C46A",
              }}
            >
              PC
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "36px", fontWeight: 900, letterSpacing: "-0.5px" }}>
                Photo Card
              </span>
              <span style={{ fontSize: "18px", color: "#E9C46A", fontWeight: 700 }}>
                Bangla News Photo Card Studio
              </span>
            </div>
          </div>

          <div
            style={{
              background: "#E76F51",
              color: "#ffffff",
              padding: "10px 24px",
              borderRadius: "999px",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            74+ Viral Templates
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "960px" }}>
          <div style={{ fontSize: "62px", fontWeight: 900, lineHeight: 1.12 }}>
            Paste a News Link.{" "}
            <span style={{ color: "#E9C46A" }}>Get a Pro Photo Card</span> in 5 Seconds.
          </div>
          <div style={{ fontSize: "24px", color: "#cbd5e1", lineHeight: 1.4 }}>
            Auto URL Fetch · Brand Kit · 1-Click BG Remover · Facebook / Instagram / YouTube / LinkedIn Sizes · Carousel & Batch Maker
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(233,196,106,0.3)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#E9C46A",
            fontWeight: 700,
          }}
        >
          <span>HD PNG · JPEG · WebP · SVG Export</span>
          <span>photo-card-swart.vercel.app</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
