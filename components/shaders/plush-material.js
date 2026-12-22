// Adapted from Plush Tile by Originkit. Instanced strands, cushion and artwork flow field.
// Segments per hair, drawn as two half-strands so every tip lands over every root.
const SEG = 4;
const HALF_SEG = SEG / 2;
const GRID = 48;
const ART = 256;
const FLOW = 64;
// ── shaders ──

const COMMON = /* glsl */ `
uniform vec2 uHalf;
uniform float uCorner, uBevel, uDome;
uniform mat3 uRot;
uniform float uCam;
uniform vec2 uFrame, uRollCS, uOff;

// Signed distance to the rounded-square footprint, and its gradient.
float sdTile(vec2 p, out vec2 g) {
    vec2 sp = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
    vec2 q = abs(p) - uHalf + uCorner;
    if (q.x > 0.0 && q.y > 0.0) { float l = length(q); g = q / l * sp; return l - uCorner; }
    g = q.x > q.y ? vec2(sp.x, 0.0) : vec2(0.0, sp.y);
    return max(q.x, q.y) - uCorner;
}
// Cushion: round bevel off the footprint edge plus a shallow dome.
vec3 surf(vec2 p, out vec3 n) {
    vec2 g; float d = sdTile(p, g);
    float e = max(-d, 0.0);
    float q = clamp(e / uBevel, 0.02, 1.0);
    float r = 1.0 - q;
    float rr = sqrt(1.0 - r * r);
    float z = uBevel * rr;
    float dz = r / rr;
    float span = min(uHalf.x, uHalf.y);
    float c = clamp(e / span, 0.0, 1.0);
    z += uDome * (1.0 - (1.0 - c) * (1.0 - c));
    dz += uDome * 2.0 * (1.0 - c) / span;
    n = normalize(vec3(g * dz, 1.0));
    return vec3(p, z);
}
// Tile-local point → NDC: turn, perspective, roll about the content centre, then offset.
vec2 toNdc(vec3 local) {
    vec3 w = uRot * local;
    vec2 xy = w.xy * (uCam / (uCam - w.z));
    xy = vec2(uRollCS.x * xy.x + uRollCS.y * xy.y, -uRollCS.y * xy.x + uRollCS.x * xy.y);
    return xy / uFrame + uOff;
}
vec3 toSrgb(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
`;

const SHADE = /* glsl */ `
uniform sampler2D uArt;  // sRGB texture: samples arrive linear
uniform vec3 uLight, uBounceC, uKeyC;
uniform vec2 uDown;
uniform float uKeyLow, uKey, uFade;
float keyGrad(vec3 P0) {
    // Softbox above the tile: brighter toward the light's side of the tile.
    vec2 ld = uLight.xy;
    float l = length(ld);
    float k = l > 1e-3 ? dot((uRot * P0).xy, ld / l) / max(uHalf.x, uHalf.y) : 0.0;
    // The cushion's lower roll sits in its own shadow above the floor.
    return mix(uKeyLow, 1.0, smoothstep(-1.15, 0.7, k)) * mix(0.5, 1.0, smoothstep(-1.1, -0.7, k));
}
vec2 artUv(vec2 p) { return vec2(p.x / uHalf.x, -p.y / uHalf.y) * 0.5 + 0.5; }
`;

const UNDER_VERT = /* glsl */ `#version 300 es
precision highp float;
${COMMON}
${SHADE}
uniform float uUnder;
out vec2 vP;
out vec3 vCol;
const int G = ${GRID};
void main() {
    int cell = gl_VertexID / 6;
    int k = gl_VertexID % 6;
    ivec2 off = k == 0 ? ivec2(0, 0) : k == 1 || k == 4 ? ivec2(1, 0) : k == 2 || k == 3 ? ivec2(0, 1) : ivec2(1, 1);
    vec2 g = vec2(ivec2(cell % G, cell / G) + off) / float(G);
    vec2 p = (g * 2.0 - 1.0) * uHalf;
    vec3 N;
    vec3 P = surf(p, N);
    vec3 Nw = normalize(uRot * N);
    vec3 alb = texture(uArt, artUv(p)).rgb;
    float lam = max(dot(Nw, uLight), 0.0) * 0.75 + 0.25;
    vCol = alb * uUnder * vec3(1.0, 0.85, 0.7) * (uKeyC * lam * keyGrad(P) * uKey + uBounceC * max(dot(Nw.xy, uDown), 0.0) * 0.5);
    vP = p;
    gl_Position = vec4(toNdc(P), 0.0, 1.0);
}`;

const UNDER_FRAG = /* glsl */ `#version 300 es
precision highp float;
${COMMON}
uniform float uPx;
uniform float uFade;
in vec2 vP;
in vec3 vCol;
out vec4 o;
void main() {
    vec2 g;
    // Slightly inside the footprint, so the rim's hair halo covers its edge.
    float d = sdTile(vP, g) + 0.012 * min(uHalf.x, uHalf.y);
    float a = (1.0 - smoothstep(-uPx, uPx, d)) * uFade;
    o = vec4(toSrgb(vCol) * a, a);
}`;

const HASH = /* glsl */ `
uint hashu(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float h01(uint x) { return float(hashu(x) >> 8) * (1.0 / 16777216.0); }
`;

/**
 * Per-hair setup, run once per change through transform feedback (in a unit
 * tile, so the entrance and Scale only rescale it): root, surface frame, lie
 * direction, tuft pull. The per-frame strand shader just reads it back.
 */
const PREP_VERT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
${COMMON}
${HASH}
uniform sampler2D uFlow;
uniform float uLift, uSpread, uClump, uCs, uRimFrac, uEmboss;
uniform uint uSeed;
out vec4 oA; // root, crimp phase
out vec4 oB; // normal, lift
out vec4 oC; // lie direction, tuft brightness
out vec4 oD; // tuft pull, length factor (0 = no hair)
void main() {
    uint id = uint(gl_VertexID);
    uint hb = hashu(id + uSeed * 7919u) * 16u;
    float h0 = h01(hb), h1 = h01(hb + 1u), h2 = h01(hb + 2u), h3 = h01(hb + 3u);
    float h4 = h01(hb + 4u), h5 = h01(hb + 5u), h7 = h01(hb + 7u);
    vec2 g;
    vec2 p;
    float alive = 1.0;
    bool rim = h0 < uRimFrac;
    if (rim) {
        // Rim roots: march from the centre out to the edge along a random heading,
        // then sink a little way in, so the halo rings the whole silhouette.
        float an = h1 * 6.2831853;
        vec2 dir = vec2(cos(an), sin(an));
        float t = 0.0;
        for (int i = 0; i < 6; i++) t -= sdTile(dir * t, g);
        p = dir * t;
        sdTile(p, g);
        p -= g * (h2 * h2 * 0.45 * uBevel);
    } else {
        // Interior roots on the R2 low-discrepancy sequence: even cover at any count,
        // and a lower Density is a prefix of a higher one.
        uint k = id + uSeed * 100003u;
        vec2 r2 = vec2(float(k * 3242174889u + 2147483648u), float(k * 2447445414u + 2147483648u)) * (1.0 / 4294967296.0);
        p = (r2 * 2.0 - 1.0) * uHalf;
        if (sdTile(p, g) > 0.0) alive = 0.0;
    }
    vec3 N;
    vec3 P0 = surf(p, N);
    vec2 uv = vec2(p.x / uHalf.x, -p.y / uHalf.y) * 0.5 + 0.5;

    // Appliqué: the artwork's pile stands proud of the base fur, so its upper
    // edges catch the softbox and its lower edges fall into shade.
    const float TX = 1.0 / float(${FLOW});
    float hC = texture(uFlow, uv).b;
    float hx = (texture(uFlow, uv + vec2(TX, 0.0)).b - texture(uFlow, uv - vec2(TX, 0.0)).b) / (4.0 * TX * uHalf.x);
    float hy = -(texture(uFlow, uv + vec2(0.0, TX)).b - texture(uFlow, uv - vec2(0.0, TX)).b) / (4.0 * TX * uHalf.y);
    float inside = smoothstep(0.0, uBevel, -sdTile(p, g));
    P0.z += uEmboss * hC * inside;
    N = normalize(N - vec3(hx, hy, 0.0) * uEmboss * inside);

    // Lie direction from the flow field, projected onto the surface, fanned a little.
    vec2 fl = texture(uFlow, uv).rg * 2.0 - 1.0;
    vec3 t3 = vec3(fl.x, -fl.y, 0.0);
    vec3 T = t3 - N * dot(t3, N);
    float tl = length(T);
    T = tl > 0.05 ? T / tl : normalize(cross(N, vec3(0.0, 1.0, 0.0)) + vec3(1e-4, 0.0, 0.0));
    float fan = (h3 - 0.5) * uSpread;
    T = T * cos(fan) + cross(N, T) * sin(fan);

    // Tufts: hairs gather toward the nearest clump centre, so their tips meet and
    // dark partings open between clumps, as in real plush.
    vec2 ci = floor(p / uCs);
    vec2 best = p;
    float bd = 1e9;
    uint cid = 0u;
    for (int j = -1; j <= 1; j++)
        for (int i = -1; i <= 1; i++) {
            ivec2 cc = ivec2(ci) + ivec2(i, j);
            uint hh = hashu(uint(cc.x + 8192) * 73856093u ^ uint(cc.y + 8192) * 19349663u ^ (uSeed * 83492791u));
            vec2 pt = (vec2(cc) + vec2(h01(hh), h01(hh ^ 0x9e3779b9u))) * uCs;
            float d2 = dot(pt - p, pt - p);
            if (d2 < bd) { bd = d2; best = pt; cid = hh; }
        }
    vec3 pull = vec3(best - p, 0.0);
    pull = (pull - N * dot(pull, N)) * (rim ? 0.3 * uClump : uClump);
    float tuft = 1.0 + (h01(cid ^ 0x5bd1e995u) - 0.5) * 0.3;

    // At the whorl's source hair stands up in a crown instead of parting to the skin.
    float crown = mix(3.0, 1.0, texture(uFlow, uv).a);
    float lift = (rim ? max(uLift, 1.4) : uLift * crown) * (0.6 + 0.8 * h4);
    oA = vec4(P0, h7 * 6.2831853);
    oB = vec4(N, lift);
    oC = vec4(T, tuft);
    oD = vec4(pull, alive * (0.55 + 0.9 * h5));
    gl_Position = vec4(0.0);
}`;

const PREP_FRAG = /* glsl */ `#version 300 es
precision highp float;
out vec4 o;
void main() { o = vec4(0.0); }`;

const STRAND_VERT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
${COMMON}
${SHADE}
${HASH}
layout(location = 0) in vec4 aA;
layout(location = 1) in vec4 aB;
layout(location = 2) in vec4 aC;
layout(location = 3) in vec4 aD;
uniform vec2 uRes;
uniform vec3 uGrav;
uniform vec4 uBrush;  // local xy, radius, strength
uniform float uLen, uFrizz, uGrow, uTime, uBreeze, uWidth;
uniform float uJitter, uTipFade, uRootShade, uSheen, uRim, uCount, uDepth;
uniform uint uSeed;
uniform int uSegBase;
out vec4 vCol;
out float vDist;
out float vHalf;
out vec2 vCrimp;  // position along the hair, glint phase
const int SEG = ${SEG};

void main() {
    if (aD.w <= 0.0) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vCol = vec4(0.0); vDist = 0.0; vHalf = 0.0; vCrimp = vec2(0.0); return; }
    int seg = (gl_VertexID >> 1) + uSegBase;
    float side = (gl_VertexID & 1) == 0 ? -1.0 : 1.0;
    float s = float(seg) / float(SEG);
    uint id = uint(gl_InstanceID);
    uint hb = hashu(id ^ (uSeed * 0x2545F491u) ^ 0xA511E9B3u);
    float hj = float(hb & 1023u) / 1023.0;
    float hw = float((hb >> 10) & 1023u) / 1023.0;
    float hc = float((hb >> 20) & 1023u) / 1023.0;

    float a = uHalf.x;
    vec3 P0 = aA.xyz * a;
    vec3 N = aB.xyz;
    vec3 T = aC.xyz;
    vec3 B = cross(N, T);
    float lift = aB.w;
    float ph0 = aA.w;
    float curlF = 2.0 + 4.0 * hc;
    vec3 pull = aD.xyz * a;
    // Halo hairs (lift > 1.2 marks the rim) are the short, fine fringe round the silhouette.
    bool rimHair = lift > 1.2;
    float L = uLen * aD.w * uGrow * (rimHair ? 0.75 : 1.0);

    // Finger through the fur: strands near the cursor lean away from it and flatten.
    vec2 dv = P0.xy - uBrush.xy;
    float dd = dot(dv, dv);
    float fb = uBrush.w * exp(-dd / (uBrush.z * uBrush.z));
    vec3 bp = vec3(dv * inversesqrt(dd + 1e-6), 0.0);
    bp -= N * dot(bp, N);
    vec3 D0 = normalize(N * lift * (1.0 - 0.7 * min(fb, 1.0)) + T + bp * fb * 1.5);
    vec3 bend = T * 0.6 + uGrav * (rimHair ? 0.2 : 0.35) - N * lift * 0.3 + bp * fb * 1.5;
    vec2 wv = vec2(sin(uTime * 1.7 + P0.x * 6.0 + P0.y * 2.5 + hc * 1.5), cos(uTime * 1.3 + P0.y * 5.0 - P0.x * 3.0 + hj * 2.0));
    bend += vec3(wv, 0.0) * uBreeze;

    // Position and tangent along the hair: rise, lie down along the flow, droop,
    // wander, a fine crimp, and the pull into its tuft toward the tip.
    float ph = ph0 + s * curlF;
    float k1 = uFrizz * 0.18, k2 = uFrizz * 0.08;
    vec3 cw = B * sin(ph) + N * 0.4 * cos(ph);
    float cr = ph0 * 3.0 + s * 9.0;
    vec3 curl = cw * (k1 * s) + B * (sin(cr) * k2);
    vec3 dcurl = (B * cos(ph) - N * 0.4 * sin(ph)) * (curlF * k1 * s) + cw * k1 + B * (cos(cr) * 9.0 * k2);
    float rs = sqrt(s);
    vec3 P = P0 + L * (D0 * s + bend * (0.5 * s * s) + curl) + pull * (s * rs);
    vec3 dP = L * (D0 + bend * s + dcurl) + pull * (1.5 * rs);

    vec2 ndc = toNdc(P);
    vec2 dpx = (toNdc(P + dP * 0.02) - ndc) * uRes;
    vec2 perp = normalize(vec2(-dpx.y, dpx.x) + 1e-6);
    float w = uWidth * (1.0 - 0.5 * s) * (0.8 + 0.4 * hw) * (rimHair ? 0.75 : 1.0);
    float cov = min(w, 1.0);
    w = max(w, 1.0);
    // Half a pixel past the edge is all the coverage ramp below reaches.
    float hwid = 0.5 * w + 0.6;
    vDist = side * hwid;
    vHalf = 0.5 * w;
    vCrimp = vec2(s, hc * 6.2831853);
    gl_Position = vec4(ndc + perp * (side * hwid * 2.0) / uRes, 0.0, 1.0);

    // Kajiya-Kay hair under a top softbox, floor bounce from below, backlit rim.
    // Hairs drawn later sit on top: the R2 order keeps every prefix even, so the
    // first-drawn (buried) hairs shade darker and the last-drawn catch the light.
    vec3 Nw = normalize(uRot * N);
    vec3 Tw = normalize(uRot * dP);
    float layer = mix(1.0 - uDepth, 1.0, sqrt(float(id) / uCount));
    // Follow part of each hair's bend when sampling the small wordmarks.
    // This keeps thin letter strokes legible without flattening the tuft edges.
    vec2 dye = mix(P0.xy, P.xy, 0.68);
    vec3 alb = texture(uArt, artUv(dye)).rgb * (1.0 + (hj - 0.5) * 2.0 * uJitter) * aC.w * layer;
    float kg = keyGrad(P0);
    float tl2 = dot(Tw, uLight);
    float kk = sqrt(max(1.0 - tl2 * tl2, 0.0));
    float lam = max(dot(Nw, uLight), 0.0) * 0.9 + 0.1;
    // Light that reaches deep into pale fur has scattered off other hairs: its roots stay
    // lighter and its shadows go amber, not grey. Dyed fur keeps its own hue.
    float pale = min(min(alb.r, alb.g), alb.b) / max(max(alb.r, alb.g), max(alb.b, 1e-4));
    float ao1 = mix(1.0 - uRootShade * (1.0 - 0.35 * pale), 1.0, smoothstep(0.0, 1.0, s));
    vec3 ao = ao1 * mix(vec3(1.0), vec3(1.12, 0.94, 0.78), (1.0 - ao1) * pale);
    vec3 H = normalize(uLight + vec3(0.0, 0.0, 1.0));
    float th = dot(Tw, H);
    float sh = max(1.0 - th * th, 0.0);
    float spec = pow(sh, 24.0) * uSheen * kg * smoothstep(0.15, 0.9, s);
    float rimL = pow(1.0 - abs(Nw.z), 2.0) * s * uRim * kg * kg;
    vec3 sheenC = mix(alb * 1.6, vec3(1.0), 0.15 + 0.85 * pale * pale);
    // Pale fur out of the key is lit by light that has passed through other hairs: amber.
    vec3 warm = mix(vec3(1.0, 0.8, 0.62), vec3(1.0), mix(1.0, smoothstep(0.08, 0.6, lam * kg), pale));
    vec3 col = alb * (uKeyC * warm * lam * (0.55 + 0.45 * kk) * kg * ao * uKey + uBounceC * max(dot(Nw.xy, uDown), 0.0) * ao + uKeyC * rimL)
             + uKeyC * (sheenC * spec + alb * pow(sh, 8.0) * uSheen * 0.35 * kg);
    float al = cov * uFade * (1.0 - uTipFade * smoothstep(0.55, 1.0, s));
    vCol = vec4(toSrgb(col) * al, al);
}`;

const STRAND_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform float uCrimpK;
in vec4 vCol;
in float vDist;
in float vHalf;
in vec2 vCrimp;
out vec4 o;
void main() {
    // Analytic coverage across the strand: smooth lines without MSAA.
    float cov = clamp(vHalf + 0.5 - abs(vDist), 0.0, 1.0);
    // A crimped fibre turns in and out of the light along its length: periodic glints,
    // far finer than the strand's own segments.
    float g = sin(vCrimp.x * 22.0 + vCrimp.y);
    float glint = 1.0 + uCrimpK * (g * g - 0.5);
    o = vec4(vCol.rgb * glint, vCol.a) * cov;
}`;

/**
 * Edge-tangent flow: hair lies along the artwork's edges (structure-tensor
 * minor eigenvector, heavily smoothed) and falls back to a combed radial
 * whorl where the picture is flat, as on the reference's white fur.
 */
export function buildFlow(small, art, mode, edge, fur, out) {
  const n = FLOW;
  let data = null;
  try {
    small.clearRect(0, 0, n, n);
    small.drawImage(art, 0, 0, n, n);
    data = small.getImageData(0, 0, n, n).data;
  } catch {
    data = null;
  }
  // Appliqué mask: wherever the picture departs from the base fur, the pile is raised.
  const mask = new Float32Array(n * n);
  if (data) {
    for (let i = 0; i < n * n; i++) {
      const dr = data[i * 4] / 255 - fur[0],
        dg = data[i * 4 + 1] / 255 - fur[1],
        db = data[i * 4 + 2] / 255 - fur[2];
      mask[i] = Math.min(1, Math.sqrt(dr * dr + dg * dg + db * db) * 2.5);
    }
    // Blurred to a padded cross-section: each shape domes up from its edges.
    const tmpM = new Float32Array(n * n);
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          let sum = 0;
          for (let k = -2; k <= 2; k++)
            sum += mask[y * n + Math.min(n - 1, Math.max(0, x + k))];
          tmpM[y * n + x] = sum / 5;
        }
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          let sum = 0;
          for (let k = -2; k <= 2; k++)
            sum += tmpM[Math.min(n - 1, Math.max(0, y + k)) * n + x];
          mask[y * n + x] = sum / 5;
        }
    }
  }
  if (mode !== "art" || edge <= 0) data = null;
  const E = new Float32Array(n * n);
  const F = new Float32Array(n * n);
  const G = new Float32Array(n * n);
  if (data) {
    const px = (x, y, c) =>
      data[
        ((Math.min(n - 1, Math.max(0, y)) * n +
          Math.min(n - 1, Math.max(0, x))) <<
          2) +
          c
      ] / 255;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let e = 0,
          f = 0,
          g = 0;
        for (let c = 0; c < 3; c++) {
          const gx =
            px(x + 1, y - 1, c) +
            2 * px(x + 1, y, c) +
            px(x + 1, y + 1, c) -
            px(x - 1, y - 1, c) -
            2 * px(x - 1, y, c) -
            px(x - 1, y + 1, c);
          const gy =
            px(x - 1, y + 1, c) +
            2 * px(x, y + 1, c) +
            px(x + 1, y + 1, c) -
            px(x - 1, y - 1, c) -
            2 * px(x, y - 1, c) -
            px(x + 1, y - 1, c);
          e += gx * gx;
          f += gx * gy;
          g += gy * gy;
        }
        const i = y * n + x;
        E[i] = e;
        F[i] = f;
        G[i] = g;
      }
    const tmp = new Float32Array(n * n);
    const blur = (a) => {
      const r = 3;
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            let s = 0;
            for (let k = -r; k <= r; k++)
              s += a[y * n + Math.min(n - 1, Math.max(0, x + k))];
            tmp[y * n + x] = s / (2 * r + 1);
          }
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            let s = 0;
            for (let k = -r; k <= r; k++)
              s += tmp[Math.min(n - 1, Math.max(0, y + k)) * n + x];
            a[y * n + x] = s / (2 * r + 1);
          }
      }
    };
    blur(E);
    blur(F);
    blur(G);
  }
  let maxMag = 0;
  for (let i = 0; i < n * n; i++) {
    const l1 =
      (E[i] + G[i]) / 2 + Math.sqrt(((E[i] - G[i]) / 2) ** 2 + F[i] * F[i]);
    maxMag = Math.max(maxMag, Math.sqrt(l1));
  }
  const ref = Math.max(0.4 * maxMag, 0.05);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const cx = (x + 0.5) / n - 0.5;
      const cy = (y + 0.5) / n - 0.5;
      const rl = Math.hypot(cx, cy) + 1e-6;
      let bx, by;
      if (mode === "down") {
        bx = cx * 0.4;
        by = 1;
      } else {
        // Combed whorl: outward from the centre with a little gravity, brushed
        // downward right at the centre so no starburst shows.
        const k = Math.min(1, rl * 5) / rl;
        bx = cx * k;
        by = cy * k + 0.1 + 0.9 * Math.max(0, 1 - rl * 4);
      }
      const bl = Math.hypot(bx, by) + 1e-6;
      bx /= bl;
      by /= bl;
      // Near the whorl's source the base field fades out; mark it so hair stands up there.
      let src = Math.min(1, bl / 0.6);
      let dx = bx,
        dy = by;
      if (data) {
        const e = E[i],
          f = F[i],
          g = G[i];
        const half = Math.sqrt(((e - g) / 2) ** 2 + f * f);
        const l1 = (e + g) / 2 + half;
        const l2 = (e + g) / 2 - half;
        let vx = e >= g ? l1 - g : f;
        let vy = e >= g ? f : l1 - e;
        const vl = Math.hypot(vx, vy);
        if (vl > 1e-9) {
          vx /= vl;
          vy /= vl;
          // Comb along the edge without choosing a direction for it: take the base
          // direction and remove only the part that would cross the edge (v is the
          // edge normal). Picking a sign for the edge tangent instead flips it
          // somewhere along every curved edge and opens a seam there.
          const coh = (l1 - l2) / (l1 + l2 + 1e-9);
          const w = Math.min(1, (Math.sqrt(l1) / ref) ** 2) * coh * edge;
          src = Math.max(src, w);
          const across = (bx * vx + by * vy) * Math.min(w, 0.92);
          dx = bx - vx * across;
          dy = by - vy * across;
          const dl = Math.hypot(dx, dy) + 1e-9;
          dx /= dl;
          dy /= dl;
        }
      }
      out[i * 4] = Math.round((dx * 0.5 + 0.5) * 255);
      out[i * 4 + 1] = Math.round((dy * 0.5 + 0.5) * 255);
      out[i * 4 + 2] = Math.round(mask[i] * 255);
      out[i * 4 + 3] = Math.round(src * 255);
    }
}

export {
  ART,
  FLOW,
  GRID,
  HALF_SEG,
  UNDER_VERT,
  UNDER_FRAG,
  PREP_VERT,
  PREP_FRAG,
  STRAND_VERT,
  STRAND_FRAG,
};
