"use client";

import { useTheme } from "next-themes";
import type { CSSProperties, ReactNode } from "react";
import ParticleText from "./particle-text";

type ThemeParticleTextProps = {
  text: string;
  className: string;
  style: CSSProperties;
};

export function ThemeParticleText({
  text,
  className,
  style,
}: ThemeParticleTextProps): ReactNode {
  const { resolvedTheme } = useTheme();
  const highlightColor = resolvedTheme === "light" ? "#2563eb" : "#ff0000";

  return (
    <ParticleText
      text={text}
      particleSize={2.2}
      density={4}
      color="currentColor"
      highlightColor={highlightColor}
      highlightMode="motion"
      shape="circle"
      intro="gather"
      scatter={190}
      gatherDuration={1600}
      stagger={420}
      clickBurst
      burstStrength={1}
      pointerRepel={42}
      repelRadius={120}
      idleDrift={0.8}
      trigger="mount"
      fontSize="clamp(3.5rem, 13vw, 9rem)"
      fontWeight={800}
      fontFamily="inherit"
      glow
      className={className}
      style={style}
    />
  );
}
