import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME}: News and insights for modern web developers`;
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
          justifyContent: "center",
          padding: 96,
          background: "#0a0a0a",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
          <svg width="48" height="42" viewBox="0 0 24 21" fill="#ffffff">
            <path d="M12 0l12 21H0z" />
          </svg>
          <span style={{ marginLeft: 20 }}>{SITE_NAME}</span>
        </div>
        <div style={{ marginTop: 40, fontSize: 80, lineHeight: 1.1 }}>
          News and insights for modern web developers.
        </div>
      </div>
    ),
    size,
  );
}
