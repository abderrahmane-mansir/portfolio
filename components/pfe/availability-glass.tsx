"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GlassCard } from "@/components/liquid-glass";

const optics = {
  bendCurve: 7,
  rimShine: 0.38,
  light: 0.25,
  borderAlpha: 0.1,
  dark: { tintColor: "#141414", tint: 0.7, borderAlpha: 0.35 },
};

export function AvailabilityGlass({ children }: { children: ReactNode }) {
  const holder = useRef<HTMLDivElement>(null);
  const [Card, setCard] = useState<typeof GlassCard | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const section = holder.current?.closest<HTMLElement>("[data-pfe]");
    if (!section) return;
    let disposed = false;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(motion.matches);
    preference();
    motion.addEventListener("change", preference);

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        void import("@/components/liquid-glass")
          .then(({ GlassCard }) => {
            if (!disposed) setCard(() => GlassCard);
          })
          .catch(() => {
            // The server-rendered card and mail link remain usable offline.
          });
      },
      { rootMargin: "80px 0px" }
    );
    near.observe(section);

    // GlassLayer observes its own viewport. Match its lifetime for the CSS tracks.
    let visible = false;
    const sync = () =>
      section.toggleAttribute("data-running", visible && !document.hidden);
    const inView = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      sync();
    });
    inView.observe(section);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      near.disconnect();
      inView.disconnect();
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", sync);
      section.removeAttribute("data-running");
    };
  }, []);

  return (
    <div ref={holder} className="pfe-holder">
      {Card ? (
        <Card
          className="pfe-card rounded-[32px]"
          backdrop="[data-pfe]"
          live={!paused && !reduced}
          blur={2.5}
          tint={0.77}
          optics={optics}
        >
          {children}
        </Card>
      ) : (
        <div className="pfe-card pfe-fallback">{children}</div>
      )}
      <button
        type="button"
        data-glass-skip=""
        className="pfe-motion focus-ring"
        aria-label={paused ? "Resume moving text" : "Pause moving text"}
        data-paused={paused}
        onClick={() => setPaused(!paused)}
      >
        <span aria-hidden="true" />
      </button>
    </div>
  );
}
