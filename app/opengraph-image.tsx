import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/metadata";

export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#0a0a0a",
          color: "#ededed",
        }}
      >
        <svg width="96" height="83" viewBox="0 0 76 65" fill="#ededed">
          <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
        </svg>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, marginTop: 40 }}>
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#a1a1a1", marginTop: 20, maxWidth: 900 }}>
          {SITE_DESCRIPTION}
        </div>
      </div>
    ),
    size,
  );
}
