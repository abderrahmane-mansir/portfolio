"use client";

import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import SplashCursor from "./splash-cursor";

export function ThemeSplashCursor(): ReactNode {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return (
    <SplashCursor
      colors={isLight ? ["#3030ff"] : ["#ff3030"]}
      rainbow={false}
      size={1.6}
      force={0.5}
      swirl={10}
      trail={1.5}
      clickSplash
      colorSpeed={0.9}
      intensity={0.5}
      momentum={1}
      shading={0.25}
      glow={0}
      quality="high"
      intro
      contained={false}
      theme={isLight ? "light" : "dark"}
      zIndex={40}
      style={{}}
    />
  );
}
