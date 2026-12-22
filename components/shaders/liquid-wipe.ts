const vertex = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 resolution, origin;
uniform vec3 accent, background;
uniform float progress, time;
uniform bool reveal;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float soft(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}

float field(vec2 p, float d, float reach, float q, float layer) {
  float t = time * 0.16;
  vec2 a = p * 1.7 + vec2(layer * 3.7 + 1.3, t);
  vec2 b = mat2(0.8, -0.6, 0.6, 0.8) * p * 3.1 + vec2(-t * 1.2, layer * 5.1 + 4.2);
  float swell = (soft(a) * 0.65 + soft(b) * 0.35) * (1.0 - exp(-d / 0.09));
  float body = q * reach - 0.24 * swell - d - 0.004;
  return reveal ? -body : body;
}

float coverage(float f, float q) {
  float w = max(fwidth(f), 0.00001) * 0.75 + sin(3.14159265 * q) * 0.005;
  return smoothstep(-w, w, f);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  uv.y = 1. - uv.y;
  vec2 scale = vec2(resolution.x / resolution.y, 1.);
  float d = length((uv - origin) * scale);
  float reach = length(max(origin, 1. - origin) * scale) + 0.37;
  const float lag = 0.3;
  float ta = reveal ? (progress - lag * 0.6) / (1. - lag * 0.6) : progress / (1. - lag * 0.4);
  float tb = reveal ? progress / (1. - lag) : (progress - lag) / (1. - lag);
  float qa = pow(clamp(ta, 0., 1.), 1.7);
  float qb = pow(clamp(tb, 0., 1.), 1.7);
  float fa = field(uv * scale, d, reach, qa, 0.);
  float fb = field(uv * scale, d, reach, qb, 1.);
  float ca = coverage(fa, qa);
  float cb = coverage(fb, qb);
  float moving = step(0.001, qa) * step(qa, 0.999);
  float shadow = exp(-max(-fa, 0.) * resolution.y / 46.) * 0.32 * moving;
  float shade = exp(-max(-fb, 0.) * resolution.y / 22.) * 0.3 * step(0.001, qb);
  float rim = exp(-pow(abs(fa) * resolution.y / 1.1, 2.)) * 0.28 * moving;
  vec3 edge = mix(accent * (1. - shade), vec3(1.), rim);
  float alpha = ca * (1. - cb) + cb;
  outColor = vec4(edge * ca * (1. - cb) + background * cb, alpha + shadow * (1. - alpha));
}`;

export function createLiquidWipe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const progress = uniform("progress");
  const time = uniform("time");

  let raf = 0;
  let finish: (() => void) | undefined;
  let disposed = false;
  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      finish?.();
      gl.deleteProgram(program);
    },
    animate(reveal: boolean, x: number, y: number, dark: boolean) {
      if (disposed || gl.isContextLost()) return Promise.resolve();
      if (canvas.width !== window.innerWidth) canvas.width = window.innerWidth;
      if (canvas.height !== window.innerHeight) canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniform("resolution"), canvas.width, canvas.height);
      gl.uniform2f(uniform("origin"), x, y);
      gl.uniform1i(uniform("reveal"), Number(reveal));
      gl.uniform3fv(uniform("accent"), dark ? [1, 0.12, 0.12] : [0, 0.4, 1]);
      gl.uniform3fv(
        uniform("background"),
        dark ? [0.039, 0.039, 0.039] : [1, 1, 1]
      );

      return new Promise<void>((resolve) => {
        finish = resolve;
        const start = performance.now();
        const tick = (now: number) => {
          if (!canvas.isConnected || gl.isContextLost()) return resolve();
          const t = Math.min(1, Math.max(0, (now - start) / 480));
          gl.uniform1f(progress, t);
          gl.uniform1f(time, now / 1000);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          if (t < 1) raf = requestAnimationFrame(tick);
          else resolve();
        };
        raf = requestAnimationFrame(tick);
      });
    },
  };
}
