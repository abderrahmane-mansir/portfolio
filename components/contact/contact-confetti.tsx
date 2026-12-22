"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import PaperConfetti, {
  type PaperConfettiHandle,
  type ConfettiBurst,
} from "@/components/shaders/paper-confetti";

const ConfettiContext = createContext<(button: HTMLElement) => void>(() => {});
export const useContactConfetti = () => useContext(ConfettiContext);

export function ContactConfetti({ children }: { children: ReactNode }) {
  const confetti = useRef<PaperConfettiHandle>(null);
  const pending = useRef<ConfettiBurst[]>([]);
  const [clicks, setClicks] = useState(0);

  function celebrate(button: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = button.getBoundingClientRect();
    pending.current.push({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      angle: rect.left < window.innerWidth / 2 ? -68 : -112,
      power: 0.26,
      spread: 130,
    });
    setClicks((count) => count + 1);
  }

  useEffect(() => {
    if (!clicks) return;
    // React can batch several clicks before the WebGL layers are ready.
    const frame = requestAnimationFrame(() => {
      const effect = confetti.current;
      if (!effect) return;
      for (const burst of pending.current.splice(0)) effect.fire(burst);
    });
    // Release both WebGL layers after the longest particle lifetime.
    const timer = window.setTimeout(() => setClicks(0), 12000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [clicks]);

  return (
    <ConfettiContext.Provider value={celebrate}>
      {children}
      {clicks > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[150] overflow-hidden"
        >
          <PaperConfetti
            ref={confetti}
            intro={false}
            fireOnClick={false}
            colors={[
              "#FFFFFF",
              "#D4D4D4",
              "#A3A3A3",
              "#737373",
              "#525252",
              "#262626",
              "#0A0A0A",
            ]}
            finish="metallic"
          />
        </div>
      )}
    </ConfettiContext.Provider>
  );
}
