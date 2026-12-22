"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { useReducedMotion } from "@/lib/motion";
import "./aero-shards.css";

type Effect = typeof import("./aero-shards").default;

export function ContactShards() {
  const ref = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const reduced = useReducedMotion();
  const [Effect, setEffect] = useState<Effect | null>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || reduced || !("gpu" in navigator)) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        import("./aero-shards")
          .then(({ default: Shards }) => {
            if (!cancelled) setEffect(() => Shards);
          })
          .catch(() => {});
      },
      { rootMargin: "150px" }
    );
    observer.observe(host);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [reduced]);

  return (
    <div aria-hidden ref={ref} className="contact-shards">
      <div className="shard-fallback">
        {Array.from({ length: 94 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 101) + "%",
              top: 50 + Math.sin(i * 0.37) * 26 + Math.cos(i * 13) * 19 + "%",
              rotate: i * 137 + "deg",
              scale: 0.45 + ((i * 17) % 23) / 16,
              animationDelay: -i * 0.31 + "s",
            }}
          />
        ))}
      </div>
      {Effect && !reduced && (
        <Effect
          lightMode={!dark}
          shardColor={dark ? "#e51c34" : "#0a6cff"}
          accentColor={dark ? "#ff4242" : "#169bff"}
          intro={false}
          spread={1.45}
          count={1300}
          shardSize={1.2}
          glow={0.52}
          dpr={1.5}
          onError={(error: Error) => {
            console.warn("AeroShards fallback", error.message);
            setEffect(null);
          }}
        />
      )}
    </div>
  );
}
