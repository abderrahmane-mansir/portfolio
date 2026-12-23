// Run manually from the repository root with node scripts/generate-favicon.mjs.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";
import { MODE_FRAMES, resolvePreset } from "thinking-orbs/engine";

const { mode, opts } = resolvePreset("searching", 64);
const frames = [];
for (let i = 0; i < 24; i++) {
  // The globe spins at 0.5 rad/s. Rings of 8, 12 and 8 dots repeat after
  // a quarter turn. Center the sample on a tilt peak and scan once per loop.
  const time = Math.PI / 0.7 + (i / 24 - 0.5) * Math.PI;
  const { dots } = MODE_FRAMES[mode](64, time, {
    ...opts,
    latRings: 4,
    lonDensity: 12,
    scanMul: 1.25,
    dimBase: 0.8,
  });
  const circles = dots
    .map(
      ({ x, y, z, r, a }) =>
        `<circle cx="${x}" cy="${y}" r="${r * 4.2}" opacity="${Math.min(1, a * (0.81 + 0.39 * z))}"/>`
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 64 64" fill="#e51c34">${circles}</svg>`;
  const png = await sharp(Buffer.from(svg))
    .resize(64)
    .png({ palette: true, colours: 32, dither: 0, compressionLevel: 9 })
    .toBuffer();
  frames.push(png);
}
await writeFile("public/favicon.png", frames[0]);
// A single lazy chunk keeps all PNGs in memory without per-frame requests.
await writeFile(
  "components/layout/favicon-frames.json",
  JSON.stringify(
    frames.map((png) => "data:image/png;base64," + png.toString("base64")),
    null,
    2
  ) + "\n"
);
// Also serve the first PNG in an ICO container for legacy /favicon.ico requests.
const header = Buffer.from(
  "00000100010040400000010020000000000016000000",
  "hex"
);
header.writeUInt32LE(frames[0].length, 14);
await writeFile("public/favicon.ico", Buffer.concat([header, frames[0]]));
