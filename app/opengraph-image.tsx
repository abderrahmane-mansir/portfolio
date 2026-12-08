import { ImageResponse } from "next/og";

export const alt = "Abderrahmane MANSIR — AI Engineer";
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
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "24px",
            color: "#a3a3a3",
          }}
        >
          <span style={{ color: "#fafafa", fontWeight: 600 }}>MANSIR</span>
          <span>AI Engineer</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            Abderrahmane MANSIR
          </div>
          <div
            style={{
              fontSize: "34px",
              color: "#a3a3a3",
              lineHeight: 1.35,
            }}
          >
            Designing Workflows · Building Intelligent Systems
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "22px",
            color: "#737373",
          }}
        >
          <span>Agentic Workflows</span>
          <span>·</span>
          <span>RAG &amp; Retrieval</span>
          <span>·</span>
          <span>Applied AI Systems</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
