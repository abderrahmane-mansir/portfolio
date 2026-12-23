import type { NextConfig } from "next";

import { buildSync } from "esbuild";

// Run the canvas engine before hydration.
const orb = buildSync({
  entryPoints: ["components/ui/orb-element.ts"],
  bundle: true,
  minify: true,
  write: false,
  target: "es2020",
});
const nextConfig: NextConfig = {
  env: { ORB_SCRIPT: orb.outputFiles[0]!.text },
  productionBrowserSourceMaps: false,
  images: {
    dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
