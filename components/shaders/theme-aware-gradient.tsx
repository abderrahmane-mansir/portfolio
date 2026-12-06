"use client";

import { useTheme } from "next-themes";
import GradientASCII from "./gradient-ascii";
import type { ReactNode } from "react";

const DARK_COLORS = ["#cd1313", "#f6f8ff", "#ffa5a5", "#f83b38"];
const LIGHT_COLORS = ["#1c1cfd", "#000000", "#020297", "#0909ca"];

export function ThemeAwareGradient(): ReactNode {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return (
    <GradientASCII
      colors={isLight ? LIGHT_COLORS : DARK_COLORS}
      shape="horizon"
      characters=" 01"
      cellSize={18}
      density={0.8}
      glyphOpacity={0.85}
      glow={0.2}
      depthOfField={0}
      flicker={0.2}
      softness={0.5}
      scale={1}
      flow={0.5}
      speed={1}
      gradientOpacity={0.9}
      grain={0.08}
      variation={0}
      mouseInteraction
      scrambleRadius={0.1}
      clickEffect="wave"
      intro
      lightMode={isLight}
      className="h-full w-full"
    />
  );
}
