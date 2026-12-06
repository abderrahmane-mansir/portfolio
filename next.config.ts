import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  images: {
    dangerouslyAllowSVG: true,
  },
};

export default nextConfig;
