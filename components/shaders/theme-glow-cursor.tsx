"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore, type ReactNode } from "react";
import GlowCursor from "./glow-cursor";

const subscribe = () => () => {};

export function ThemeGlowCursor(): ReactNode {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const isLight = mounted && resolvedTheme === "light";

  return (
    <GlowCursor
      color={isLight ? "#2563eb" : "#220000"}
      intensity={1.3}
      trailWidth={3}
      linger={1.4}
      glow={1.2}
      clickBurst
      theme={isLight ? "light" : "dark"}
      contained={false}
      zIndex={40}
    />
  );
}
