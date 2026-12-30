import { ImageResponse } from "next/og";

// The preview card shown when the site's link is shared (LinkedIn, Slack, texts).
export const alt = "Dean Ramirez, Full Stack & ERP Developer";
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
          padding: "0 96px",
          backgroundColor: "rgb(54, 69, 79)",
          borderLeft: "24px solid orange",
        }}
      >
        <div style={{ display: "flex", fontSize: 88, fontWeight: 700, color: "orange" }}>
          Dean Ramirez
        </div>
        <div style={{ display: "flex", fontSize: 44, color: "white", marginTop: 16 }}>
          Full Stack &amp; ERP Developer
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "rgba(255,255,255,0.65)", marginTop: 24 }}>
          Data conversion · Integrations · Reporting · SQL
        </div>
      </div>
    ),
    size,
  );
}
