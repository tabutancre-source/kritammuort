import { ImageResponse } from "next/og";
import { MOCK_SITE_SETTINGS } from "@/lib/mock-artworks";
import { SITE_CONFIG } from "@/lib/site";

export const alt = SITE_CONFIG.fullTitle;
export const size = {
  width: 1200,
  height: 630,
};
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
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(180deg, #1E1236 0%, #3B2468 58%, #8A4F9E 100%)",
          color: "#FFF3F8",
          padding: "64px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "48px 64px",
            borderRadius: "40px",
            background: "rgba(30, 18, 54, 0.58)",
            border: "2px solid rgba(255, 255, 255, 0.28)",
          }}
        >
          <div
            style={{
              fontSize: 28,
              color: "#FF8FC7",
              marginBottom: 16,
              fontWeight: 600,
            }}
          >
            Galleria d&apos;arte digitale
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              color: "#FFF3F8",
              marginBottom: 20,
            }}
          >
            {MOCK_SITE_SETTINGS.siteTitle}
          </div>
          <div
            style={{
              fontSize: 30,
              color: "#C9D3EA",
              maxWidth: 820,
              lineHeight: 1.35,
            }}
          >
            {MOCK_SITE_SETTINGS.tagline}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
