"use client";

import { useEffect, type CSSProperties } from "react";

const answer =
  "An AI Engineer designing workflows and building intelligent systems.";

export function PortfolioIntro() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.portfolioIntro !== "active") return;

    // Wait only for this hero. The DOM and anchors stay usable throughout.
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const image = hero?.querySelector<HTMLImageElement>("[data-portrait]");
    const gradient = document.querySelector(".gradient-ascii-canvas");
    const end = () => window.dispatchEvent(new Event("portfolio:intro-end"));
    let cancelled = false;
    let delay = 0;
    let exit = 0;
    let frame = 0;
    const cancelReadiness = () => {
      cancelled = true;
      clearTimeout(delay);
      clearTimeout(exit);
      cancelAnimationFrame(frame);
      gradient?.removeEventListener("portfolio:frame", resolveFrame);
    };
    window.addEventListener("portfolio:intro-dismissed", cancelReadiness, {
      once: true,
    });
    const minimum = new Promise<void>((resolve) => {
      const start =
        performance.getEntriesByName("portfolio:intro-start")[0]?.startTime ??
        0;
      delay = window.setTimeout(
        resolve,
        Math.max(0, start + 1500 - performance.now())
      );
    });
    const ready = new Promise<void>((resolve) => {
      frame = requestAnimationFrame(() => resolve());
    });
    let shaderReady: () => void;
    const shader = new Promise<void>((resolve) => {
      shaderReady = resolve;
      if (!gradient || gradient.hasAttribute("data-frame")) resolve();
      else
        gradient.addEventListener("portfolio:frame", resolveFrame, {
          once: true,
        });
    });
    function resolveFrame() {
      shaderReady();
    }

    const font =
      hero &&
      document.fonts?.load(
        `500 20px ${getComputedStyle(hero).fontFamily}`,
        "Abderrahmane Mansir"
      );
    void Promise.allSettled([
      minimum,
      font,
      ready,
      image?.decode(),
      shader,
    ]).then(() => {
      if (cancelled || !root.dataset.portfolioIntro) return;
      performance.mark("portfolio:hero-ready");
      root.dataset.portfolioIntro = "leaving";
      exit = window.setTimeout(end, 420);
    });
    return () => {
      window.removeEventListener("portfolio:intro-dismissed", cancelReadiness);
      cancelReadiness();
      // A strict-mode effect replay keeps the hero mounted.
      if (!hero?.isConnected) end();
    };
  }, []);

  return (
    <div className="portfolio-intro">
      <div aria-hidden="true" className="intro-copy min-w-0">
        <p className="intro-question">Who is Abderrahmane Mansir?</p>
        <div className="intro-reply">
          <span className="intro-status">
            <span>Thinking…</span>
            <span>Retrieving context</span>
            <span>Analyzing experience</span>
            <span>Assembling portfolio</span>
          </span>
          <span className="intro-answer">
            {answer.split(" ").map((word, index) => (
              <span key={word} style={{ "--word": index } as CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </span>
        </div>
      </div>
      <button
        type="button"
        data-skip-intro
        className="focus-ring"
        aria-label="Skip introduction"
      >
        Skip <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
