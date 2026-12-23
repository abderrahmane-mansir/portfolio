import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

export const alt = "Abderrahmane Mansir — AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Echo the dotted Thinking Orb with a ribbon of points across the lower edge.
function Signal() {
  return (
    <svg
      width="1200"
      height="210"
      viewBox="0 0 1200 210"
      style={{ position: "absolute", bottom: 0, left: 0 }}
    >
      {Array.from({ length: 18 }, (_, row) => {
        const depth = row / 17;
        const y = 105 + depth * 80;
        return (
          <path
            key={row}
            d={`M -20 ${y} C 210 ${y - 240 + depth * 190}, 320 ${y + 185 - depth * 160}, 595 ${y - 10 - depth * 75} S 1010 ${y + 155}, 1240 ${y - 85}`}
            fill="none"
            stroke="#ff2843"
            strokeWidth={1.5 + depth * 2.5}
            strokeLinecap="round"
            strokeDasharray="0.5 10"
            opacity={0.22 + depth * 0.7}
          />
        );
      })}
    </svg>
  );
}

export default async function OpenGraphImage() {
  const [medium, bold, portrait, orb] = await Promise.all([
    readFile(join(process.cwd(), "app/og/geist-500.woff")),
    readFile(join(process.cwd(), "app/og/geist-700.woff")),
    sharp(join(process.cwd(), "public/My_Image.webp"))
      .resize(680)
      .jpeg({ quality: 94 })
      .toBuffer(),
    readFile(join(process.cwd(), "public/favicon.png")),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#020202",
        color: "#fafafa",
        fontFamily: "Geist",
        padding: "82px 68px",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -12,
          right: -56,
          width: 680,
          height: 680,
          backgroundImage: `url(data:image/jpeg;base64,${portrait.toString("base64")})`,
          backgroundSize: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          backgroundImage:
            "linear-gradient(90deg, #020202 42%, transparent 67%)",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontWeight: 500,
          fontSize: 35,
          letterSpacing: "-1px",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            backgroundImage: `url(data:image/png;base64,${orb.toString("base64")})`,
            backgroundSize: "cover",
          }}
        />
        AI Engineer
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginTop: 56,
          fontWeight: 700,
          fontSize: 91,
          letterSpacing: "-5px",
          lineHeight: 1.02,
        }}
      >
        <span>Abderrahmane</span>
        <div style={{ display: "flex" }}>
          Mansir<span style={{ color: "#ff2843" }}>.</span>
        </div>
      </div>
      <Signal />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Geist", data: medium, weight: 500 },
        { name: "Geist", data: bold, weight: 700 },
      ],
    }
  );
}
