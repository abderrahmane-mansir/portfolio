"use client";

import { useTheme } from "next-themes";
import type { ReactNode } from "react";
import StringLights from "./string-lights";

type ThemeStringLightsProps = {
  className?: string;
};

export function ThemeStringLights({
  className = "",
}: ThemeStringLightsProps): ReactNode {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return (
    <StringLights
      theme={isLight ? "light" : "dark"}
      className={className}
    />
  );
}
