"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export type PortraitMorphProps = {
  srcA: string;
  srcB: string;
  alt: string;
  className?: string;
};

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uProgress;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uImageSize;
uniform vec2 uOrigin;
uniform vec2 uDirection;

varying vec2 vUv;

vec2 coverUv(vec2 uv) {
  vec2 ratio = vec2(
    min((uResolution.x / uResolution.y) / (uImageSize.x / uImageSize.y), 1.0),
    min((uResolution.y / uResolution.x) / (uImageSize.y / uImageSize.x), 1.0)
  );
  return vec2(
    uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    uv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 baseUv = coverUv(uv);

  float p = uProgress;
  float bell = 4.0 * p * (1.0 - p);

  vec2 dir = normalize(uDirection + vec2(0.0001));
  float along = dot(uv - uOrigin, dir);
  float distGradient = (along + 1.4) / 2.8;

  float warpLow = fbm(uv * 1.8 + uTime * 0.05) - 0.5;
  float warpHi = fbm(uv * 5.5 - uTime * 0.04 + 13.0) - 0.5;
  float warp = warpLow * 0.55 + warpHi * 0.18;

  float field = distGradient + warp;

  float remapped = mix(-0.25, 1.25, p);
  float edgeWidth = 0.07;
  float mask = smoothstep(remapped - edgeWidth, remapped + edgeWidth, field);
  mask = 1.0 - mask;

  vec2 perp = vec2(-dir.y, dir.x);
  float ripplePhase = (field - remapped) * 14.0;
  float ripple = sin(ripplePhase) * 0.5 + 0.5;
  float edgeBand = 1.0 - smoothstep(0.0, edgeWidth * 1.6, abs(field - remapped));
  float pushAmount = ripple * edgeBand * 0.025 * bell;
  vec2 pushUv = uv + perp * pushAmount;
  vec2 baseUvA = coverUv(pushUv);
  vec2 baseUvB = coverUv(pushUv);

  vec4 texA = texture2D(uTexA, baseUvA);
  vec4 texB = texture2D(uTexB, baseUvB);

  vec4 color = mix(texA, texB, mask);

  float darken = edgeBand * 0.35 * bell;
  color.rgb *= 1.0 - darken;

  gl_FragColor = color;
}
`;

export function PortraitMorph({
  srcA,
  srcB,
  alt,
  className,
}: PortraitMorphProps): ReactNode {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [revision, setRevision] = useState(0);
  const hoverRef = useRef(false);
  const progressRef = useRef(0);
  const originRef = useRef<[number, number]>([0.5, 0.5]);
  const directionRef = useRef<[number, number]>([1, 0]);
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(
    null
  );

  useEffect(() => {
    const container = containerRef.current;

    const image = imageRef.current;
    if (!container || !image) return;

    const events = new AbortController();
    const signal = events.signal;
    let visible = false;
    let started = false;
    let wake = () => {};
    let release = () => {};

    // The HTML image is also the first texture. Only a potential interaction
    // needs a second texture, OGL and a WebGL context.
    async function prepare(host: HTMLDivElement, photo: HTMLImageElement) {
      const hover = new Image();
      hover.src = srcB;
      const [{ Renderer, Program, Transform, Texture, Triangle, Mesh }] =
        await Promise.all([import("ogl"), photo.decode(), hover.decode()]);
      if (signal.aborted) return;

      const renderer = new Renderer({
        alpha: true,
        premultipliedAlpha: false,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
      const gl = renderer.gl;
      const canvas = gl.canvas as HTMLCanvasElement;
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:absolute;inset:0;visibility:hidden";
      host.appendChild(canvas);
      const scene = new Transform();
      const texA = new Texture(gl, { generateMipmaps: false, image: photo });
      const texB = new Texture(gl, { generateMipmaps: false });
      // The largest square below md is under 720 CSS px, at up to 2x DPR.
      // Downsample from the original once, with no second lossy encode.
      const maxEdge = Math.min(1440, gl.getParameter(gl.MAX_TEXTURE_SIZE));
      const scaled = document.createElement("canvas");
      scaled.width = scaled.height = Math.min(maxEdge, hover.naturalWidth);
      const context = scaled.getContext("2d");
      if (context) {
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";
        context.drawImage(hover, 0, 0, scaled.width, scaled.height);
      }
      texB.image = context ? scaled : hover;
      const geometry = new Triangle(gl);
      const program = new Program(gl, {
        vertex: VERTEX_SHADER,
        fragment: FRAGMENT_SHADER,
        uniforms: {
          uTexA: { value: texA },
          uTexB: { value: texB },
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uResolution: { value: [1, 1] },
          uImageSize: { value: [photo.naturalWidth, photo.naturalHeight] },
          uOrigin: { value: originRef.current },
          uDirection: { value: directionRef.current },
        },
        transparent: true,
      });
      const mesh = new Mesh(gl, { geometry, program });
      mesh.setParent(scene);

      let raf = 0;
      let last = 0;
      let lost = false;
      let firstDraw = true;
      const start = performance.now();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)");
      const tick = (now: number) => {
        raf = 0;
        if (!visible || lost || signal.aborted || document.hidden) return;
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const target = hoverRef.current ? 1 : 0;
        const stiffness = hoverRef.current ? 2.4 : 2;
        const next =
          target + (progressRef.current - target) * Math.exp(-stiffness * dt);
        progressRef.current =
          reduce.matches || Math.abs(target - next) < 0.0001 ? target : next;
        program.uniforms.uTime.value = (now - start) / 1000;
        program.uniforms.uProgress.value = progressRef.current;
        program.uniforms.uOrigin.value = originRef.current;
        program.uniforms.uDirection.value = directionRef.current;
        renderer.render({ scene });
        if (!gl.isContextLost()) {
          if (firstDraw) performance.mark("portfolio:portrait-frame");
          firstDraw = false;
          if (progressRef.current === 0) canvas.style.visibility = "hidden";
          else if (canvas.style.visibility === "hidden") canvas.style.visibility = "visible";
        }
        if (progressRef.current !== target) raf = requestAnimationFrame(tick);
      };
      wake = () => {
        if (raf || lost || signal.aborted || !visible || document.hidden)
          return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      function resize() {
        const w = host.clientWidth,
          h = host.clientHeight;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        if (!w || !h) return;
        if (
          renderer.width !== w ||
          renderer.height !== h ||
          renderer.dpr !== ratio
        ) {
          renderer.dpr = ratio;
          renderer.setSize(w, h);
          canvas.style.width = canvas.style.height = "100%";
          program.uniforms.uResolution.value = [w * ratio, h * ratio];
        }
        wake();
      }
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      window.addEventListener("resize", resize, { signal });
      canvas.addEventListener(
        "webglcontextlost",
        (e) => {
          e.preventDefault();
          lost = true;
          canvas.style.visibility = "hidden";
        },
        { signal }
      );
      canvas.addEventListener(
        "webglcontextrestored",
        () => setRevision((r) => r + 1),
        { signal }
      );
      release = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        geometry.remove();
        program.remove();
        gl.deleteTexture(texA.texture);
        gl.deleteTexture(texB.texture);
        canvas.remove();
        if (!gl.isContextLost())
          gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
      resize();
    }

    const arm = (event?: PointerEvent) => {
      if (started || !visible || document.hidden) return;
      if (event) {
        const box = container.getBoundingClientRect();
        if (
          event.clientX < box.left - 144 ||
          event.clientX > box.right + 144 ||
          event.clientY < box.top - 144 ||
          event.clientY > box.bottom + 144
        ) return;
      }
      started = true;
      window.removeEventListener("pointermove", arm);
      window.removeEventListener("pointerdown", arm);
      void prepare(container, image).catch(() => {
        // Keep the server-rendered portrait on network or renderer failure.
        release();
      });
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible && (hoverRef.current || revision > 0)) arm();
      wake();
    });
    io.observe(container);
    document.addEventListener("visibilitychange", () => wake(), { signal });
    window.addEventListener("pointermove", arm, { passive: true, signal });
    window.addEventListener("pointerdown", arm, { passive: true, signal });
    const computeEdgeDirection = (x: number, y: number): [number, number] => {
      const dxLeft = x;
      const dxRight = 1 - x;
      const dyBottom = y;
      const dyTop = 1 - y;
      const minDist = Math.min(dxLeft, dxRight, dyBottom, dyTop);
      if (minDist === dxLeft) return [1, 0];
      if (minDist === dxRight) return [-1, 0];
      if (minDist === dyBottom) return [0, 1];
      return [0, -1];
    };

    const onPointerEnter = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      originRef.current = [x, y];
      directionRef.current = computeEdgeDirection(x, y);
      lastPointerRef.current = { x, y, t: performance.now() };
      hoverRef.current = true;
      arm();
      wake();
    };
    const onPointerLeave = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      // A fast exit can deliver a point well beyond the edge of the image.
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
      originRef.current = [x, y];
      directionRef.current = computeEdgeDirection(x, y).map((v) => -v) as [
        number,
        number,
      ];
      hoverRef.current = false;
      wake();
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      const last = lastPointerRef.current;
      if (
        last &&
        performance.now() - last.t < 80 &&
        progressRef.current < 0.15
      ) {
        const vx = x - last.x;
        const vy = y - last.y;
        const mag = Math.hypot(vx, vy);
        if (mag > 0.01) {
          directionRef.current = [vx / mag, vy / mag];
        }
      }
      lastPointerRef.current = { x, y, t: performance.now() };
    };

    container.addEventListener("pointerenter", onPointerEnter, { signal });
    container.addEventListener("pointerleave", onPointerLeave, { signal });
    container.addEventListener("pointercancel", onPointerLeave, { signal });
    container.addEventListener("pointermove", onPointerMove, { signal });
    if (container.matches(":hover")) hoverRef.current = true;
    return () => {
      events.abort();
      io.disconnect();
      release();
    };
  }, [srcA, srcB, revision]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%" }}
    >
      <img
        ref={imageRef}
        data-portrait=""
        fetchPriority="high"
        width={1080}
        height={1080}
        src={srcA}
        alt={alt}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover select-none"
      />
    </div>
  );
}
