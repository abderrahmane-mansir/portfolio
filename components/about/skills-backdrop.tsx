"use client";

import { useTheme } from "next-themes";
import { useEffect, useState, type ReactNode } from "react";
import GhostFibers from "@/components/shaders/ghost-fibers";

export function SkillsBackdrop(): ReactNode {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = resolvedTheme === "dark";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl"
    >
      <GhostFibers
        glowColor={isDark ? "#ef4444" : "#3b82f6"}
        lineColor={isDark ? "#fecaca" : "#bfdbfe"}
        secondaryColor={isDark ? "#b91c1c" : "#1d4ed8"}
        layers={3}
        twist={1.2}
        threads={72}
        fiberStyle="dots"
        depthOfField={0.85}
        hoverEffect="focus"
        intro
        mouseInteraction
        gradient="depth"
        waves={1}
        volume={0.7}
        spread={1}
        scale={1}
        rotation={18}
        perspective={0.65}
        density={1}
        thickness={1}
        tips={0}
        foldGlow={1}
        speed={0.5}
        flow={0.4}
        rollSpeed={0.15}
        focusDepth={0}
        particles={0.5}
        sparkle={0.5}
        glow={0.8}
        brightness={1}
        vignette={0.3}
        grain={0.06}
        mouseStrength={1}
        pulseOnClick
        lightMode={!isDark}
        dpr={undefined}
      />
    </div>
  );
}
