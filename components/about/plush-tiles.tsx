"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { createPlushRenderer } from "@/components/shaders/plush-renderer";

type Renderer = ReturnType<typeof createPlushRenderer>;

function animateTile(
  renderer: Renderer,
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  ink: string
) {
  const output = canvas.getContext("2d");
  if (!output) return;
  const draw = renderer.prepare(output, image, ink);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    over = false,
    frame = 0,
    start = -1,
    last = 0;
  let targetX = 0,
    targetY = 0,
    x = 0,
    y = 0,
    pressure = 0;

  function wake() {
    if (visible && !document.hidden && !frame)
      frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (start < 0) start = now;
    const dt = Math.min(50, now - last);
    last = now;
    const mix = 1 - Math.exp(-dt / 85);
    const target = over && !motion.matches ? 1 : 0;
    x += (targetX - x) * mix;
    y += (targetY - y) * mix;
    pressure += (target - pressure) * mix;
    const progress = motion.matches ? 1 : Math.min(1, (now - start) / 850);
    const moving =
      Math.abs(pressure - target) > 0.002 ||
      (over && Math.abs(x - targetX) + Math.abs(y - targetY) > 0.002);
    if (!moving || motion.matches) {
      pressure = target;
      x = targetX;
      y = targetY;
    }
    draw(x, y, pressure, 1 - (1 - progress) ** 3, (now - start) / 1000);
    if (canvas.dataset.ready === undefined) canvas.dataset.ready = "";
    if (!motion.matches && (moving || progress < 1)) wake();
  }
  function move(event: PointerEvent) {
    if (motion.matches) return;
    // Offsets stay local even when the tile's parent is rotated.
    targetX = (2 * event.offsetX) / canvas.clientWidth - 1;
    targetY = 1 - (2 * event.offsetY) / canvas.clientHeight;
    if (!over) {
      x = targetX;
      y = targetY;
    }
    over = true;
    wake();
  }
  function leave() {
    over = false;
    wake();
  }
  function up(event: PointerEvent) {
    if (event.pointerType !== "mouse") leave();
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    wake();
  });
  io.observe(canvas);
  const controller = new AbortController();
  const options = { signal: controller.signal };
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("pointerdown", move, options);
  canvas.addEventListener("pointerleave", leave, options);
  canvas.addEventListener("pointercancel", leave, options);
  canvas.addEventListener("pointerup", up, options);
  motion.addEventListener("change", leave, options);
  document.addEventListener("visibilitychange", wake, options);
  return () => {
    controller.abort();
    io.disconnect();
    cancelAnimationFrame(frame);
    delete canvas.dataset.ready;
  };
}

export function PlushTiles({ children }: { children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const root = row.current;
    if (!root) return;
    const surface = document.createElement("canvas");
    surface.width = surface.height = 240;
    let disposed = false;
    let renderer: Renderer | undefined;
    let pending = 0;
    const stops: (() => void)[] = [];
    function reset() {
      cancelAnimationFrame(pending);
      stops.splice(0).forEach((stop) => stop());
      renderer?.dispose();
      renderer = undefined;
    }
    async function enhance() {
      const { createPlushRenderer } =
        await import("@/components/shaders/plush-renderer");
      if (disposed) return;
      const gl = surface.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
      });
      if (!gl || gl.isContextLost()) return;
      const current = createPlushRenderer(gl);
      renderer = current;
      const tiles = Array.from(
        root!.querySelectorAll<HTMLCanvasElement>("canvas[data-logo]")
      );
      // Spread the one-time artwork and strand preparation across frames.
      function next() {
        if (current !== renderer) return;
        const canvas = tiles.shift();
        if (!canvas) return;
        const image = new Image();
        image.src = canvas.dataset.logo!;
        image.decode().then(() => {
          if (current !== renderer) return;
          pending = requestAnimationFrame(() => {
            try {
              const stop = animateTile(
                current,
                canvas,
                image,
                canvas.dataset.ink!
              );
              if (stop) stops.push(stop);
            } catch {
              // Keep this logo's static mark if its texture could not be prepared.
            }
            next();
          });
        }, next);
      }
      next();
    }
    function start() {
      // Keep the static marks if WebGL, shader compilation or the chunk fails.
      enhance().catch(reset);
    }
    function onLost(e: Event) {
      e.preventDefault();
      reset();
    }
    surface.addEventListener("webglcontextlost", onLost);
    surface.addEventListener("webglcontextrestored", start);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          near.disconnect();
          start();
        }
      },
      { rootMargin: "240px" }
    );
    near.observe(root);
    return () => {
      disposed = true;
      near.disconnect();
      surface.removeEventListener("webglcontextlost", onLost);
      surface.removeEventListener("webglcontextrestored", start);
      reset();
    };
  }, []);
  return (
    <ul
      ref={row}
      className="grid grid-cols-2 gap-x-3 gap-y-8 py-3 text-center sm:grid-cols-4"
      data-disable-splash-cursor
    >
      {children}
    </ul>
  );
}
