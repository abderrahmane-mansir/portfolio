"use client";

import { Gem } from "lucide-react";
import { useEffect, useRef } from "react";

export function FooterGem() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        import("@/components/shaders/refract-gem")
          .then(({ createGem }) => {
            if (!disposed) cleanup = createGem(canvas);
          })
          .catch(() => {
            // Keep the static gemstone when the module or WebGL is unavailable.
          });
      },
      { rootMargin: "280px" }
    );
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <footer
      aria-hidden="true"
      data-disable-splash-cursor
      className="relative mx-auto aspect-[3/2] w-full max-w-[min(60rem,100svh)] overflow-clip"
    >
      <canvas
        ref={ref}
        className="peer absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 transition-opacity active:cursor-grabbing data-ready:opacity-100"
      />
      <Gem
        strokeWidth={1}
        className="pointer-events-none absolute bottom-0 left-1/2 h-auto w-4/5 -translate-x-1/2 translate-y-[35%] opacity-60 peer-data-ready:hidden"
      />
    </footer>
  );
}
