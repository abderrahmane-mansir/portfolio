"use client";

import { useCallback, useState } from "react";
import { ThinkingOrb, type OrbState } from "thinking-orbs";

// These presets project their dots onto a sphere. Keep the choice across routes.
const spheres: OrbState[] = ["searching", "solving", "listening"];
let visit: OrbState | undefined;

function chooseSphere(): OrbState {
  if (visit) return visit;
  const key = "mansir:last-intro-orb";
  try {
    const last = sessionStorage.getItem(key);
    const options = spheres.filter((mode) => mode !== last);
    visit = options[Math.floor(Math.random() * options.length)]!;
    sessionStorage.setItem(key, visit);
  } catch {
    visit ??= spheres[Math.floor(Math.random() * spheres.length)]!;
  }
  return visit;
}

export function PortfolioOrb() {
  const [orb, setOrb] = useState<{ state: OrbState; size: 32 | 64 } | null>(
    null
  );
  const attach = useCallback((slot: HTMLSpanElement | null) => {
    if (!slot) return;
    const state = chooseSphere();
    const origin = document.querySelector<HTMLElement>(".intro-orb");
    const layer = slot.firstElementChild as HTMLSpanElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => setOrb({ state, size: 32 });
    if (
      !origin ||
      !document.documentElement.dataset.portfolioIntro ||
      motion.matches
    ) {
      settle();
      return;
    }

    // One canvas. Only the wrapper travels, leaving the greeting's layout intact.
    setOrb({ state, size: 64 });
    const place = () => {
      const from = origin.getBoundingClientRect();
      if (!from.width) return;
      const to = slot.getBoundingClientRect();
      const x = from.left - to.left + (from.width - to.width) / 2;
      const y = from.top - to.top + (from.height - to.height) / 2;
      layer.style.transform = `translate(${x}px, ${y}px) scale(2)`;
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(document.documentElement);
    resize.observe(slot.parentElement!);
    let flight: Animation | undefined;
    const land = () => {
      resize.disconnect();
      const transform = layer.style.transform;
      layer.style.transform = "";
      if (!transform || motion.matches || !layer.animate || document.hidden) {
        settle();
        return;
      }
      flight = layer.animate([{ transform }, { transform: "none" }], {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
      flight.onfinish = settle;
    };
    window.addEventListener("portfolio:intro-dismissed", land, { once: true });
    return () => {
      resize.disconnect();
      flight?.cancel();
      layer.style.transform = "";
      window.removeEventListener("portfolio:intro-dismissed", land);
    };
  }, []);

  return (
    <span ref={attach} className="greeting-orb" aria-hidden="true">
      <span>
        {orb && (
          <ThinkingOrb
            state={orb.state}
            size={orb.size}
            style={{ width: "100%", height: "100%" }}
            data-orb-state={orb.state}
            data-orb-size={orb.size}
          />
        )}
      </span>
    </span>
  );
}
