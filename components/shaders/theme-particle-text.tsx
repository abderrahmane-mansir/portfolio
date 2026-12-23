"use client";

import { useTheme } from "next-themes";
import type { CSSProperties, ReactNode } from "react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const ParticleText = dynamic(() => import("./particle-text"), { ssr: false });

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

  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} style={style} className="w-full">
      {near && (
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
      )}
    </div>
  );
}
