// Refract Gem — Originkit. Brilliant cut and shader settings from the supplied preset.
import * as THREE from "three";

const GEM_VERTEX = /* glsl */ `
varying vec3 vNormalV;
varying vec3 vViewV;
varying vec3 vLocal;

void main() {
    vLocal = position;
    vNormalV = normalize( normalMatrix * normal );
    vec4 mv = modelViewMatrix * vec4( position, 1.0 );
    vViewV = -mv.xyz;
    gl_Position = projectionMatrix * mv;
}
`;

const GEM_FRAGMENT = /* glsl */ `
uniform vec3 uTint;
uniform vec3 uAccent;
uniform vec3 uShine;
uniform float uDetail;
uniform float uSourceEdge;
uniform float uSpecular;
uniform float uFacetTip;
uniform float uDispersion;
uniform float uIndex;
uniform float uBrightness;
uniform float uEdgeGlow;

varying vec3 vNormalV;
varying vec3 vViewV;
varying vec3 vLocal;

float hash31( vec3 p ) {
    return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453123 );
}

// Hard-edged studio panels give each facet a crisp reflection.
vec3 sky( vec3 dir ) {
    float up = dir.y * 0.5 + 0.5;
    vec3 col = mix( vec3( 0.02, 0.03, 0.055 ), vec3( 0.34, 0.40, 0.52 ), pow( up, 2.0 ) );

    // Overhead panel: a broad hard-bordered slab of light above the stone.
    float key = smoothstep( 0.34 - uSourceEdge, 0.34 + uSourceEdge, dir.y )
              * smoothstep( -0.55 - uSourceEdge, -0.55 + uSourceEdge, dir.x );
    col += uShine * key * 1.5;

    // A narrow strip low to one side, so facets pointing down still have
    // something to find. Two sources, because with one every facet facing away
    // from it goes uniformly black and the stone loses its interior.
    float strip = smoothstep( -0.18 - uSourceEdge, -0.18 + uSourceEdge, dir.y )
                * ( 1.0 - smoothstep( 0.02 - uSourceEdge, 0.02 + uSourceEdge, dir.y ) )
                * smoothstep( 0.1 - uSourceEdge, 0.1 + uSourceEdge, dir.x );
    col += uShine * strip * 0.85;

    // The horizon itself, kept tight: a facet sweeping across it flashes.
    col += uShine * exp( -pow( dir.y / 0.035, 2.0 ) ) * 0.3;
    return col;
}

void main() {
    vec3 n = normalize( vNormalV );
    if ( !gl_FrontFacing ) n = -n;
    vec3 v = normalize( vViewV );

    // Facets on top of the geometry's own: the normal is nudged by a coarse
    // noise cell, so the stone has more cuts than it has triangles. Faceting
    // the geometry that finely instead would cost thousands of triangles for
    // a silhouette nobody would see change.
    vec3 cell = floor( vLocal * uDetail );
    vec3 jitter = normalize( vec3(
        hash31( cell ) - 0.5,
        hash31( cell + 11.3 ) - 0.5,
        hash31( cell + 27.9 ) - 0.5
    ) );
    // One constant offset per cell, so the boundary between two cells is a
    // hard crease rather than a gradient — that crease is the facet edge.
    n = normalize( n + jitter * uFacetTip );

    float facing = max( dot( n, v ), 0.0 );
    // Schlick with the exponent fixed; the panel scales the term instead.
    float fres = pow( 1.0 - facing, 5.0 );

    // Three indices, three rays, three samples. This is the dispersion — one
    // shared index gives tinted plastic however bright the highlights get.
    vec3 rd = -v;
    vec3 rr = refract( rd, n, 1.0 / ( uIndex - uDispersion ) );
    vec3 rg = refract( rd, n, 1.0 / uIndex );
    vec3 rb = refract( rd, n, 1.0 / ( uIndex + uDispersion ) );
    vec3 through = vec3( sky( rr ).r, sky( rg ).g, sky( rb ).b );

    vec3 refl = sky( reflect( rd, n ) );

    // What the stone lets through, tinted by its body; what it mirrors is not
    // tinted at all, because a reflection off the surface never entered it.
    vec3 col = through * uTint * ( 0.6 + uBrightness * 1.2 );
    col = mix( col, refl, 0.25 + fres * 0.6 );

    // Fire at the edges: the spectrum is widest where the ray grazes, so the
    // colour separation is weighted by the same fresnel term.
    col += uAccent * fres * uEdgeGlow * ( 0.6 + uDispersion * 60.0 );

    // Two lobes off the key: a pinpoint and a tighter core inside it. The pair
    // gives the highlight a hard middle without shrinking it to a single pixel,
    // which is what one very high exponent on its own does.
    vec3 hKey = normalize( normalize( vec3( -0.35, 0.8, 0.5 ) ) + v );
    float spec = pow( max( dot( n, hKey ), 0.0 ), uSpecular ) * 1.9
               + pow( max( dot( n, hKey ), 0.0 ), uSpecular * 4.0 ) * 1.2;
    col += uShine * spec;

    float a = clamp( 0.32 + fres * 0.7 + spec, 0.0, 1.0 );
    // Premultiplied over additive blending: the far facets shine through the
    // near ones instead of being hidden, which is what a clear stone does.
    gl_FragColor = vec4( col * a, a );
}
`;

function brilliantCut() {
  const sides = 10;
  const stretch = 0.35 + 7 * 0.085;
  const vertices: number[] = [];

  function ringPoint(radius: number, y: number, index: number) {
    const a = ((index % sides) + 0.5) * ((2 * Math.PI) / sides);
    return [Math.cos(a) * radius * stretch, y, Math.sin(a) * radius] as const;
  }

  // Separate vertices give every triangle its own flat facet normal.
  for (let i = 0; i < sides; i++) {
    const t0 = ringPoint(0.6, 0.62, i);
    const t1 = ringPoint(0.6, 0.62, i + 1);
    const c0 = ringPoint(0.94, 0.34, i);
    const c1 = ringPoint(0.94, 0.34, i + 1);
    const b0 = ringPoint(1, 0.12, i);
    const b1 = ringPoint(1, 0.12, i + 1);
    vertices.push(0, 0.62, 0, ...t0, ...t1);
    vertices.push(...t0, ...t1, ...c1, ...t0, ...c1, ...c0);
    vertices.push(...c0, ...c1, ...b1, ...c0, ...b1, ...b0);
    vertices.push(...b0, ...b1, 0, -1.05, 0);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );
  geometry.computeVertexNormals();
  return geometry;
}

export function createGem(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const distance = 1 / 0.15;
  const span = 2.4 / 0.85;
  const camera = new THREE.PerspectiveCamera(
    (2 * Math.atan(span / 2 / distance) * 180) / Math.PI,
    1,
    0.1,
    distance + 20
  );
  camera.position.z = distance;
  const geometry = brilliantCut();
  const material = new THREE.ShaderMaterial({
    vertexShader: GEM_VERTEX,
    fragmentShader: GEM_FRAGMENT,
    uniforms: {
      uTint: { value: new THREE.Color("#000000") },
      uAccent: { value: new THREE.Color("#F5F5F5") },
      uShine: { value: new THREE.Color("#E9E9E9") },
      uDetail: { value: 16.5 },
      uSourceEdge: { value: 0.4 / 33 },
      uSpecular: { value: 1240 },
      uFacetTip: { value: 0.38 },
      uDispersion: { value: 0.04 },
      uIndex: { value: 1.4 },
      uBrightness: { value: 0 },
      uEdgeGlow: { value: 0.87 },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let lost = false;
  let frame = 0;
  let last = 0;
  let pointer: number | null = null;
  let lastX = 0,
    lastY = 0;
  let vx = 0,
    vy = 0;

  function draw(now: number) {
    frame = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (pointer === null && !motion.matches) {
      mesh.rotation.y += 1.8 * dt;
      group.rotation.x += vx * dt;
      group.rotation.y += vy * dt;
      const decay = Math.exp(-dt * 3);
      vx *= decay;
      vy *= decay;
    }
    renderer.render(scene, camera);
    if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";
    if (!motion.matches && pointer === null) wake();
  }

  function wake() {
    if (!frame && visible && !lost && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = performance.now();
    wake();
  }
  function down(event: PointerEvent) {
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    lastX = event.clientX;
    lastY = event.clientY;
    vx = vy = 0;
  }
  function move(event: PointerEvent) {
    if (pointer !== event.pointerId) return;
    const dx = (event.clientX - lastX) * 0.021;
    const dy = (event.clientY - lastY) * 0.0105;
    lastX = event.clientX;
    lastY = event.clientY;
    group.rotation.x += dy;
    group.rotation.y += dx;
    vx = dy * 60;
    vy = dx * 60;
    wake();
  }
  function release(event: PointerEvent) {
    if (pointer !== event.pointerId) return;
    pointer = null;
    sync();
  }

  const events = new AbortController();
  const options = { signal: events.signal };
  canvas.addEventListener("pointerdown", down, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("lostpointercapture", release, options);
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      lost = true;
      delete canvas.dataset.ready;
      sync();
    },
    options
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
      sync();
    },
    options
  );
  motion.addEventListener("change", sync, options);
  document.addEventListener("visibilitychange", sync, options);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    sync();
  });
  visibility.observe(canvas);
  const size = new ResizeObserver(([entry]) => {
    if (!entry) return;
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    // The upright stone spans 26% to 87% of the original square view.
    // End the visible region at 65.7%, keeping 65% of the stone in frame.
    const side = width / 0.8;
    camera.setViewOffset(
      side,
      side,
      (side - width) / 2,
      side * 0.657 - height,
      width,
      height
    );
    // Only rasterize the visible portion, even on high-DPI displays.
    const dpr = Math.min(window.devicePixelRatio || 1, 2, 1280 / width);
    renderer.setDrawingBufferSize(width, height, dpr);
    wake();
  });
  size.observe(canvas);

  return () => {
    events.abort();
    visibility.disconnect();
    size.disconnect();
    cancelAnimationFrame(frame);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    delete canvas.dataset.ready;
  };
}
