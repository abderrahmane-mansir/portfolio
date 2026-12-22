"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { useReducedMotion } from "@/lib/motion";

type Glass = typeof import("@/components/liquid-glass/glass-layer");

export const glassActionProps = {
  "data-glass-host": "",
  "data-glass-tempo": "quick",
  className:
    "focus-ring relative isolate inline-flex h-11 items-center rounded-full bg-[#0a6cff] pr-9 pl-4 text-[13px] font-semibold whitespace-nowrap text-white select-none sm:pr-10 sm:pl-5 sm:text-sm dark:bg-[#e51c34]",
};

// Keep the layer and droplet as direct children of the native link or button.
export function GlassActionFace({
  label,
  icon,
  merged = false,
  spacer,
}: {
  label: string;
  icon: ReactNode;
  merged?: boolean;
  spacer?: Ref<HTMLSpanElement>;
}) {
  const labelRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [glass, setGlass] = useState<Glass | null>(null);

  useEffect(() => {
    const host = labelRef.current?.parentElement;
    if (!host || reduced || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        import("@/components/liquid-glass/glass-layer")
          .then(setGlass)
          .catch(() => {
            // The tinted CSS link is usable without the glass renderer.
          });
      },
      { rootMargin: "300px" }
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <>
      {glass && !reduced && (
        <glass.GlassLayer
          material="tinted"
          droplet={merged ? "merged" : "apart"}
        />
      )}
      <span ref={labelRef} aria-hidden="true" className="scale-(--glass-bend)">
        {glass ? <glass.GlassSwap>{label}</glass.GlassSwap> : label}
      </span>
      <span
        ref={spacer}
        aria-hidden="true"
        className={`transition-[width] duration-300 ${merged ? "w-0" : "w-8"}`}
      />
      <span
        data-glass-drop=""
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 grid size-11 place-items-center transition-transform ${merged ? "-translate-x-1" : ""}`}
      >
        {icon}
      </span>
    </>
  );
}
