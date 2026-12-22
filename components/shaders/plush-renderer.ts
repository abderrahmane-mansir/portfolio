// Adapted from Originkit's Plush Tile. Share the programs and drawing surface
// across the certificate row. Each logo keeps only its texture and strands.
import {
  ART,
  FLOW,
  GRID,
  HALF_SEG,
  buildFlow,
  UNDER_VERT,
  UNDER_FRAG,
  PREP_VERT,
  PREP_FRAG,
  STRAND_VERT,
  STRAND_FRAG,
} from "./plush-material";

const HALF = 0.79;
const CORNER = 0.48;
const BEVEL = 0.22;
const DOME = 0.06;
const LENGTH = 0.069;
const COUNT = 9200;

function artwork(image: HTMLImageElement, ink: string) {
  const art = document.createElement("canvas");
  art.width = art.height = ART;
  const ctx = art.getContext("2d")!;
  const size = Math.round(ART * 0.72);
  const offset = (ART - size) / 2;
  ctx.drawImage(image, offset, offset, size, size);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, ART, ART);
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#fffbf5";
  ctx.fillRect(0, 0, ART, ART);

  const small = document.createElement("canvas");
  small.width = small.height = FLOW;
  const field = new Uint8Array(FLOW * FLOW * 4);
  buildFlow(
    small.getContext("2d", { willReadFrequently: true }),
    art,
    "art",
    0.85,
    [1, 251 / 255, 245 / 255],
    field
  );
  return { art, field };
}

export function createPlushRenderer(gl: WebGL2RenderingContext) {
  const cleanup: (() => void)[] = [];
  const dispose = () => {
    for (const release of cleanup.splice(0).reverse()) release();
  };
  function program(vertex: string, fragment: string, feedback = false) {
    const p = gl.createProgram()!;
    cleanup.push(() => gl.deleteProgram(p));
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    if (feedback)
      gl.transformFeedbackVaryings(
        p,
        ["oA", "oB", "oC", "oD"],
        gl.INTERLEAVED_ATTRIBS
      );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error("Plush shader link failed");
    gl.useProgram(p);
    const location = (key: string) => gl.getUniformLocation(p, key);
    return {
      p,
      location,
      set: (key: string, value: number) => gl.uniform1f(location(key), value),
    };
  }
  function texture(unit: number) {
    const tex = gl.createTexture();
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const pixels = gl.drawingBufferWidth;
  gl.viewport(0, 0, pixels, pixels);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function surface(vertex: string, fragment: string) {
    const { p, location, set } = program(vertex, fragment);
    gl.uniform1i(location("uArt"), 0);
    set("uCam", 5.67);
    gl.uniform2f(location("uFrame"), 1, 1);
    gl.uniform2f(location("uRollCS"), 1, 0);
    gl.uniform2f(location("uDown"), 0, -1);
    gl.uniform3f(location("uLight"), -0.133, 0.754, 0.643);
    gl.uniform3f(location("uBounceC"), 0.38, 0.34, 0.32);
    gl.uniform3f(location("uKeyC"), 1, 0.965, 0.93);
    set("uKeyLow", 0.46);
    set("uKey", 1.9);
    set("uFade", 1);
    set("uCorner", HALF * CORNER);
    set("uBevel", HALF * BEVEL);
    set("uDome", HALF * DOME);
    gl.uniform2f(location("uHalf"), HALF, HALF);
    const rotation = location("uRot");
    return {
      set,
      location,
      use(rot: Float32Array) {
        gl.useProgram(p);
        gl.uniformMatrix3fv(rotation, false, rot);
      },
    };
  }

  function setup() {
    const prep = program(PREP_VERT, PREP_FRAG, true);
    gl.uniform1i(prep.location("uFlow"), 1);
    gl.uniform2f(prep.location("uHalf"), 1, 1);
    prep.set("uCorner", CORNER);
    prep.set("uBevel", BEVEL);
    prep.set("uDome", DOME);
    prep.set("uLift", 0.85);
    prep.set("uSpread", 0.86);
    prep.set("uClump", 0.28);
    prep.set("uCs", LENGTH * 0.75);
    prep.set("uRimFrac", 0.22);
    prep.set("uEmboss", 0.05);

    const under = surface(UNDER_VERT, UNDER_FRAG);
    under.set("uUnder", 0.42);
    under.set("uPx", 2 / pixels);
    const fur = surface(STRAND_VERT, STRAND_FRAG);
    gl.uniform2f(fur.location("uRes"), pixels, pixels);
    fur.set("uLen", HALF * LENGTH);
    fur.set("uFrizz", 0.6);
    fur.set("uBreeze", 0.07);
    fur.set("uWidth", pixels / 180);
    fur.set("uJitter", 0.22);
    fur.set("uTipFade", 0.25);
    fur.set("uRootShade", 0.6);
    fur.set("uSheen", 0.25);
    fur.set("uRim", 0.9);
    fur.set("uCount", COUNT);
    fur.set("uDepth", 0.45);
    fur.set("uCrimpK", 0.2);
    const brush = fur.location("uBrush"),
      gravity = fur.location("uGrav");
    const growth = fur.location("uGrow"),
      time = fur.location("uTime"),
      segment = fur.location("uSegBase");

    function prepare(
      output: CanvasRenderingContext2D,
      image: HTMLImageElement,
      ink: string
    ) {
      const { art, field } = artwork(image, ink);
      const logo = texture(gl.TEXTURE0);
      cleanup.push(() => gl.deleteTexture(logo));
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.SRGB8_ALPHA8,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        art
      );
      const flow = texture(gl.TEXTURE1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        FLOW,
        FLOW,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        field
      );

      // The prep shader writes four vec4 attributes per strand once.
      const strands = gl.createBuffer();
      const vao = gl.createVertexArray();
      cleanup.push(
        () => gl.deleteBuffer(strands),
        () => gl.deleteVertexArray(vao)
      );
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, strands);
      gl.bufferData(gl.ARRAY_BUFFER, COUNT * 64, gl.STATIC_COPY);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.bindVertexArray(null);
      gl.useProgram(prep.p);
      gl.enable(gl.RASTERIZER_DISCARD);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, strands);
      gl.beginTransformFeedback(gl.POINTS);
      gl.drawArrays(gl.POINTS, 0, COUNT);
      gl.endTransformFeedback();
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null);
      gl.disable(gl.RASTERIZER_DISCARD);
      gl.deleteTexture(flow);
      output.canvas.width = output.canvas.height = pixels;
      const rot = new Float32Array(9);
      return function draw(
        x: number,
        y: number,
        pressure: number,
        grow: number,
        seconds: number
      ) {
        const pitch = -y * pressure * 0.11,
          yaw = x * pressure * 0.11;
        const cp = Math.cos(pitch),
          sp = Math.sin(pitch),
          cy = Math.cos(yaw),
          sy = Math.sin(yaw);
        rot[0] = cy;
        rot[1] = sp * sy;
        rot[2] = -cp * sy;
        rot[3] = 0;
        rot[4] = cp;
        rot[5] = sp;
        rot[6] = sy;
        rot[7] = -sp * cy;
        rot[8] = cp * cy;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, logo);
        under.use(rot);
        gl.drawArrays(gl.TRIANGLES, 0, GRID * GRID * 6);
        fur.use(rot);
        gl.uniform3f(gravity, -sp * sy, -cp, sp * cy);
        gl.uniform4f(brush, x, y, HALF * 0.26, pressure * 1.2);
        gl.uniform1f(growth, 0.15 + 0.85 * grow);
        gl.uniform1f(time, seconds);
        gl.bindVertexArray(vao);
        // Draw all root halves before the tips so the tips sit above them.
        for (let base = 0; base < HALF_SEG * 2; base += HALF_SEG) {
          gl.uniform1i(segment, base);
          gl.drawArraysInstanced(
            gl.TRIANGLE_STRIP,
            0,
            (HALF_SEG + 1) * 2,
            COUNT
          );
        }
        gl.bindVertexArray(null);
        output.clearRect(0, 0, pixels, pixels);
        output.drawImage(gl.canvas, 0, 0);
      };
    }
    return { prepare, dispose };
  }
  try {
    return setup();
  } catch (error) {
    dispose();
    throw error;
  }
}
