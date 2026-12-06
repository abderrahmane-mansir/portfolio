"use client";

import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import TechText from "./tech-text";

type ThemeTechTextProps = {
  text: string;
  className: string;
};

export function ThemeTechText({
  text,
  className,
}: ThemeTechTextProps): ReactNode {
  const { resolvedTheme } = useTheme();
  const accentColor = resolvedTheme === "light" ? "#2563eb" : "#d10000";

  return (
    <TechText
      text={text}
      // Font styling: weight, base pixel size, and spacing between letters.
      fontWeight={500}
      fontSize={150}
      fontFamily='"Geist Mono", monospace'
      letterSpacing={-0.02}
      color="currentColor"
      accentColor={accentColor}
      align="center"
      // Reveal behavior: which letter reacts, and how the first assembly plays.
      reveal="letter"
      intro="assemble"
      introDuration={2.2}
      // Dashed outline and particles around the active letter.
      dashLength={2}
      dashGap={2}
      specks={32}
      lineStyle="dashed"
      strokeWidth={1}
      // Cursor interaction and animation feel.
      reach={200}
      softness={0.7}
      speed={1}
      bounce={0.4}
      draggable
      sweep
      clickKick
      selection
      labels
      guides={false}
      style={{}}
      className={className}
    />
  );
}
