"use client";

import { useEffect, useRef } from "react";
import { FRAG, VERT } from "./glass-key-shader";

// Monochrome marks from Lobe Icons, printed in white on the glass.
const agents = [
  { name: "ChatGPT", icon: "openai", turn: -27, roll: 6 },
  { name: "Codex", icon: "codex", turn: 14, roll: -5 },
  { name: "Claude", icon: "claude", turn: 37, roll: 4 },
  { name: "Gemini", icon: "gemini", turn: 27, roll: -7 },
  { name: "Antigravity", icon: "antigravity", turn: -12, roll: 4 },
  { name: "Copilot", icon: "githubcopilot", turn: -35, roll: -4 },
];

const rad = Math.PI / 180;

export function Agents() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let dispose: (() => void) | undefined;
    let visible = false;
    let loading = false;
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (!visible || loading) return;
      loading = true;
      const images = agents.map(({ icon }) => {
        const img = new Image();
        img.src = "/agents/" + icon + ".svg";
        return img;
      });
      Promise.all(images.map((img) => img.decode()))
        .then(() => {
          if (!cancelled) dispose = renderKeys(canvas, images, () => visible);
        })
        .catch((error) => console.warn("Glass keycaps unavailable", error));
    });
    observer.observe(canvas);
    return () => {
      cancelled = true;
      observer.disconnect();
      dispose?.();
    };
  }, []);
  return (
    <>
      <h3 className="mt-6 text-[15px] font-semibold tracking-tight">
        AI Agents
      </h3>
      <div
        className="relative overflow-hidden rounded-4xl bg-[#050509] p-2 text-white sm:p-3"
        data-disable-splash-cursor
      >
        <div className="relative aspect-3/2">
          <canvas
            aria-hidden
            ref={ref}
            className="peer absolute inset-0 size-full touch-pan-y opacity-0 transition-opacity data-ready:opacity-100"
          />
          <ul className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-2 peer-data-ready:[&_span]:hidden">
            {agents.map(({ name, icon, turn }) => (
              <li
                key={icon}
                className="relative flex items-end justify-center pb-[3%] text-xs font-medium tracking-tight sm:text-sm"
              >
                <span
                  aria-hidden
                  className="absolute top-[12%] grid size-[55%] place-items-center rounded-[24%] border border-white/70 bg-linear-to-br from-orange-400/70 via-fuchsia-500/20 to-blue-600/80 shadow-[0_0_18px_#8448ff55,inset_0_0_9px_#fff9]"
                  style={{ rotate: turn / 2 + "deg" }}
                >
                  <span
                    className="size-3/5 bg-white"
                    style={{
                      mask:
                        "url(/agents/" +
                        icon +
                        ".svg) center / contain no-repeat",
                    }}
                  />
                </span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function renderKeys(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  visible: () => boolean
) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const u: Record<string, WebGLUniformLocation | null> = {};
  for (
    let i = 0;
    i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    i++
  ) {
    const name = gl.getActiveUniform(program, i)!.name;
    u[name] = gl.getUniformLocation(program, name);
  }
  const uniform = (name: string) => u[name] ?? null;
  // Keep Originkit's studio lights, hollow shell and spectral dispersion.
  gl.uniform4f(uniform("uShape"), 1, 0.72, 1.22, 0.16);
  gl.uniform3f(uniform("uDish"), 3, 0.08, 0.07);
  gl.uniform2f(uniform("uWall"), 0.1, 1.04);
  gl.uniform3f(uniform("uC0"), 1, 0.35, 0.16);
  gl.uniform3f(uniform("uC1"), 1, 0.25, 0.66);
  gl.uniform3f(uniform("uC2"), 0.23, 0.36, 1);
  gl.uniform3f(uniform("uC3"), 0.85, 0.84, 0.9);
  gl.uniform4f(uniform("uAz"), 172 * rad, 152 * rad, 186 * rad, 183 * rad);
  gl.uniform3f(uniform("uKeyCol"), 0.96, 0.96, 1);
  gl.uniform2f(uniform("uKeyDir"), 0, 65 * rad);
  gl.uniform1f(uniform("uRimPow"), 3);
  gl.uniform3f(uniform("uLegendCol"), 1, 1, 1);
  gl.uniform1f(uniform("uLegendSize"), 1.44);
  gl.uniform1f(uniform("uTint"), 1);
  gl.uniform3f(uniform("uBg"), 0.02, 0.02, 0.035);
  gl.uniform1f(uniform("uGrain"), 0.06);
  const print = document.createElement("canvas");
  print.width = print.height = 256;
  const ctx = print.getContext("2d")!;
  const keys = images.map((image, i) => {
    ctx.clearRect(0, 0, 256, 256);
    ctx.drawImage(image, 42, 42, 172, 172);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, print);
    gl.generateMipmap(gl.TEXTURE_2D);
    return { ...agents[i]!, texture, hover: 0, press: 0, x: 0, y: 0 };
  });
  let active = -1,
    x = 0,
    y = 0,
    down = false;
  function point(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const col = ((event.clientX - rect.left) * 3) / rect.width;
    const row = ((event.clientY - rect.top) * 2) / rect.height;
    x = ((col % 1) - 0.5) * 2;
    y = (0.59 - (row % 1)) * 2;
    active =
      Math.hypot(x, y) < 0.82 ? Math.floor(row) * 3 + Math.floor(col) : -1;
    down = event.buttons === 1;
  }
  function leave() {
    active = -1;
    down = false;
  }
  function release(event: PointerEvent) {
    down = false;
    if (event.pointerType !== "mouse") leave();
  }
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    last = -100,
    time = 0,
    dirty = true;
  const resize = new ResizeObserver(() => {
    dirty = true;
  });
  resize.observe(canvas);
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (!visible() || now - last < 1000 / 32 || (motion.matches && !dirty))
      return;
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    if (!motion.matches) time += dt;
    if (dirty) {
      const size = Math.min(
        256,
        Math.round((canvas.clientWidth * window.devicePixelRatio) / 3)
      );
      canvas.width = size * 3;
      canvas.height = size * 2;
      dirty = false;
    }
    const size = canvas.width / 3;
    const scale = size * 0.25;
    gl.uniform2f(uniform("uRes"), size, size);
    gl.uniform2f(uniform("uCentre"), size * 0.5, size * 0.59);
    gl.uniform1f(uniform("uPx"), scale);
    gl.uniform1f(
      uniform("uLegLod"),
      Math.max(0, Math.log2(192 / (1.44 * scale)))
    );
    gl.uniform1f(uniform("uSeed"), Math.floor(time * 30) % 4096);
    keys.forEach((key, i) => {
      const t = time + i * 1.37;
      const over = active === i;
      const ease = 1 - Math.exp(-dt * 12);
      key.hover += ((over ? 1 : 0) - key.hover) * ease;
      key.x += ((over ? x : 0) - key.x) * ease;
      key.y += ((over ? y : 0) - key.y) * ease;
      const pulse = motion.matches
        ? 0
        : Math.max(0, 1 - Math.abs((t % 8) - 0.25) * 5);
      key.press += ((over ? (down ? 1 : 0.3) : pulse) - key.press) * ease;
      const { hover, press } = key;
      const yaw = (key.turn + 10 * Math.sin(t * 0.78) + key.x * 26) * rad;
      const nod = (4 * Math.sin(t * 1.05) - key.y * 16 + press * 2) * rad;
      const cy = Math.cos(yaw),
        sy = Math.sin(yaw),
        cx = Math.cos(nod),
        sx = Math.sin(nod);
      const elevation = (52 + 4 * Math.sin(i * 2)) * rad;
      gl.viewport((i % 3) * size, (1 - Math.floor(i / 3)) * size, size, size);
      gl.bindTexture(gl.TEXTURE_2D, key.texture);
      gl.uniformMatrix3fv(uniform("uInv"), false, [
        cy,
        0,
        sy,
        sx * sy,
        cx,
        -sx * cy,
        -cx * sy,
        sx,
        cx * cy,
      ]);
      gl.uniform2f(
        uniform("uRoll"),
        Math.cos(key.roll * rad),
        Math.sin(key.roll * rad)
      );
      gl.uniform1f(uniform("uElev"), elevation);
      gl.uniform3f(
        uniform("uTarget"),
        0,
        0.61 - 0.14 * Math.SQRT2 * Math.tan(elevation),
        0
      );
      gl.uniform3f(
        uniform("uOff"),
        key.x * 0.1,
        0.09 * Math.sin(t * 1.57) - 0.25 * press,
        0
      );
      gl.uniform2f(
        uniform("uIor"),
        1.55,
        0.09 * (1 + 0.4 * press + 0.7 * hover)
      );
      gl.uniform1f(
        uniform("uEnvRot"),
        22 * rad * Math.sin(t * 0.52) + key.x * 0.4
      );
      gl.uniform3f(
        uniform("uPtr"),
        (key.x * 0.5 + 0.5) * size,
        (key.y * 0.5 + 0.59) * size,
        size * 0.22
      );
      gl.uniform1f(uniform("uPtrGain"), hover);
      gl.uniform4f(uniform("uPL"), key.x * 0.7, key.y * 0.35, hover, 0);
      gl.uniform1f(uniform("uLight"), 2.7 * (1 + 0.3 * hover));
      gl.uniform1f(
        uniform("uRim"),
        0.8 * (1 + 0.3 * press) * (1 + 0.35 * hover)
      );
      gl.uniform1f(uniform("uGlow"), 0.06 * (1 + 0.5 * hover));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    canvas.dataset.ready = "";
  };
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerdown", point);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("pointercancel", leave);
  canvas.addEventListener("pointerup", release);
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    canvas.removeEventListener("pointermove", point);
    canvas.removeEventListener("pointerdown", point);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("pointercancel", leave);
    canvas.removeEventListener("pointerup", release);
    keys.forEach((key) => gl.deleteTexture(key.texture));
    gl.deleteProgram(program);
    delete canvas.dataset.ready;
  };
}
