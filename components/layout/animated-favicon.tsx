"use client";

import { useEffect } from "react";

export function AnimatedFavicon() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frames: string[] | undefined;
    let index = 0;
    let timer: number | undefined;
    let disposed = false;

    const fallback = "/favicon.png";
    const selector = 'link[rel="icon"][href="/favicon.png"]';
    let icon = document.head.querySelector<HTMLLinkElement>(selector);

    function show(url: string) {
      if (icon && icon.getAttribute("href") !== url) icon.href = url;
    }

    // Late hydration can insert a fresh metadata link if the original href
    // has already changed. Retire only our stale node and keep the same clock.
    const metadata = new MutationObserver(() => {
      const next = document.head.querySelector<HTMLLinkElement>(selector);
      if (!next || next === icon) return;
      icon?.remove();
      icon = next;
      if (frames && !motion.matches && !document.hidden) show(frames[index]!);
    });
    metadata.observe(document.head, { childList: true });
    function sync() {
      if (disposed) return;
      window.clearInterval(timer);
      if (motion.matches) {
        show(fallback);
        return;
      }
      if (document.hidden) return;
      if (!frames) {
        void import("./favicon-frames.json")
          .then(({ default: images }) => {
            frames = images;
            sync();
          })
          .catch(() => {
            // Keep the static metadata icon when the lazy chunk is unavailable.
          });
        return;
      }

      const sequence = frames;
      timer = window.setInterval(() => {
        index = (index + 1) % sequence.length;
        show(sequence[index]!);
      }, 100);
    }

    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      disposed = true;
      metadata.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      show(fallback);
    };
  }, []);

  return null;
}
