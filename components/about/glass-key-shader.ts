// Single Glass Keyboard by Originkit. Fragment coordinates are local to each viewport.
const EYE = 13;

export const VERT = `#version 300 es
void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Everything about the cap is solved in its own frame: the eye ray is turned
// into object space once, so the SDF never pays for a matrix per step.
export const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uCentre;
uniform float uPx;
uniform vec2 uRoll;
uniform mat3 uInv;
uniform vec3 uOff;
uniform vec3 uTarget;
uniform float uElev;
uniform vec4 uShape;
uniform vec3 uDish;
uniform vec2 uWall;
uniform vec2 uIor;
uniform float uEnvRot;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec4 uAz;
uniform vec3 uKeyCol;
uniform vec2 uKeyDir;
uniform vec3 uPtr;
uniform float uPtrGain;
uniform vec4 uPL;
uniform float uLight;
uniform float uRim;
uniform float uRimPow;
uniform float uGlow;
uniform sampler2D uLegend;
uniform vec3 uLegendCol;
uniform float uLegendSize;
uniform float uLegLod;
uniform float uTint;
uniform vec3 uBg;
uniform float uGrain;
uniform float uSeed;
uniform float uVig;
uniform vec2 uRes;

const float PI = 3.14159265;
const float TAU = 6.28318531;
// Spectral samples per exit ray: six hues read as a continuous rainbow fringe
// where three RGB taps show hard red/green/blue ghosts.
const int NS = 6;
const float EYE = ${EYE.toFixed(1)};
// Rounding of the bottom edges; the top lip takes uDish.z.
const float BOTTOM_ROUND = 0.03;
// Interfaces followed per ray before giving up on light trapped by total
// internal reflection: in, out to the cavity, in again, out is four.
const int EV = 7;

float smax(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return max(a, b) + h * h * k * 0.25;
}

// Tapered rounded box, bw half-wide at the base, narrowing by s per unit up.
// "open" drops the bottom face, which is how the cavity runs out of the cap.
float sdFrustum(vec3 p, float bw, float s, float h, float r, float eTop, float eBot, bool open) {
    float y = clamp(p.y, 0.0, h);
    float w = bw - s * y;
    float corner = min(r * (1.0 - 0.3 * y / h), w * 0.95);
    vec2 q = abs(p.xz) - vec2(w - corner);
    float dSide = (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner) / sqrt(1.0 + s * s);
    float dY = open ? p.y - h : abs(p.y - h * 0.5) - h * 0.5;
    float e = p.y > h * 0.5 ? eTop : eBot;
    vec2 m = vec2(dSide + e, dY + e);
    return length(max(m, 0.0)) + min(max(m.x, m.y), 0.0) - e;
}

// The cap is a shell, as a real keycap is: an outer frustum with a dished top,
// hollowed by a cavity open at the bottom. uWall = (side wall, cavity ceiling);
// a zero wall makes it the solid block of the original.
float sdCap(vec3 p) {
    float bw = uShape.x;
    float h = uShape.z;
    float s = (bw - uShape.y) / h;
    float d = sdFrustum(p, bw, s, h, uShape.w, uDish.z, BOTTOM_ROUND, false);
    // Spherical dish, blended into the lip so the rim rolls over instead of creasing.
    d = smax(d, -(length(p - vec3(0.0, h + 3.0 - uDish.y, 0.0)) - 3.0), 0.05);
    if (uWall.x > 0.0) d = max(d, -sdFrustum(p, bw - uWall.x, s, uWall.y, max(uShape.w - uWall.x, 0.02), 0.05, 0.0, true));
    return d;
}

// Exit distance from inside the glass through the outer skin, solved exactly
// against the four tapered walls, the base, the top plane and the dish sphere.
// Rounding is left to calcN at the exit, so a leg costs no march at all.
float exitT(vec3 p, vec3 d) {
    float bw = uShape.x;
    float h = uShape.z;
    float s = (bw - uShape.y) / h;
    float t = 1e4;
    float dn = d.x + s * d.y;
    if (dn > 0.0) t = min(t, (bw - p.x - s * p.y) / dn);
    dn = -d.x + s * d.y;
    if (dn > 0.0) t = min(t, (bw + p.x - s * p.y) / dn);
    dn = d.z + s * d.y;
    if (dn > 0.0) t = min(t, (bw - p.z - s * p.y) / dn);
    dn = -d.z + s * d.y;
    if (dn > 0.0) t = min(t, (bw + p.z - s * p.y) / dn);
    if (d.y < 0.0) t = min(t, -p.y / d.y);
    if (d.y > 0.0) t = min(t, (h - p.y) / d.y);
    vec3 oc = p - vec3(0.0, h + 3.0 - uDish.y, 0.0);
    float b = dot(oc, d);
    float disc = b * b - (dot(oc, oc) - 9.0);
    if (disc > 0.0) {
        float t0 = -b - sqrt(disc);
        if (t0 > 0.0) t = min(t, t0);
    }
    return max(t, 0.0);
}

// One half-space n.x <= o of the convex cavity, folded into the ray's
// (enter, leave) interval; fl marks when that crossing is the open floor.
void halfSpace(vec3 nrm, float o, vec3 p, vec3 d, bool isFloor, inout vec2 tt, inout bvec2 fl) {
    float nd = dot(nrm, d);
    float np = dot(nrm, p);
    if (abs(nd) < 1e-6) {
        if (np > o) tt.x = 1e5;
        return;
    }
    float t = (o - np) / nd;
    if (nd > 0.0) {
        if (t < tt.y) {
            tt.y = t;
            fl.y = isFloor;
        }
    } else if (t > tt.x) {
        tt.x = t;
        fl.x = isFloor;
    }
}

// The cavity: four walls parallel to the skin, a ceiling, and the open floor at y = 0.
vec2 cavity(vec3 p, vec3 d, out bvec2 fl) {
    float s = (uShape.x - uShape.y) / uShape.z;
    float bi = uShape.x - uWall.x;
    vec2 tt = vec2(-1e4, 1e4);
    fl = bvec2(false);
    halfSpace(vec3(1.0, s, 0.0), bi, p, d, false, tt, fl);
    halfSpace(vec3(-1.0, s, 0.0), bi, p, d, false, tt, fl);
    halfSpace(vec3(0.0, s, 1.0), bi, p, d, false, tt, fl);
    halfSpace(vec3(0.0, s, -1.0), bi, p, d, false, tt, fl);
    halfSpace(vec3(0.0, 1.0, 0.0), uWall.y, p, d, false, tt, fl);
    halfSpace(vec3(0.0, -1.0, 0.0), 0.0, p, d, true, tt, fl);
    return tt;
}

// Normal filtered to the pixel's footprint (e): bevels and the cavity's inner
// edges thinner than a pixel blend instead of flickering face to face.
vec3 calcN(vec3 p, float e) {
    const vec2 k = vec2(1.0, -1.0);
    return normalize(
        k.xyy * sdCap(p + k.xyy * e) +
        k.yyx * sdCap(p + k.yyx * e) +
        k.yxy * sdCap(p + k.yxy * e) +
        k.xxx * sdCap(p + k.xxx * e));
}

// One studio strip light, laid in azimuth/elevation: a long bar at angle
// \`ang\`, \`len\` long and \`wid\` wide (radians). Its centre line burns toward
// white and its brightness ramps along its length, so every bar carries its
// own gradient into the glass.
vec3 strip(float az, float el, vec3 c, float a0, float e0, float ang, float len, float wid) {
    vec2 q = vec2((mod(az - a0 + PI, TAU) - PI) * cos(e0), el - e0);
    float ca = cos(ang);
    float sa = sin(ang);
    vec2 r = vec2(ca * q.x + sa * q.y, ca * q.y - sa * q.x);
    float along = 1.0 - smoothstep(len * 0.55, len, abs(r.x));
    float x = abs(r.y) / wid;
    float body = 1.0 - smoothstep(0.45, 1.0, x);
    float core = exp(-x * x * 6.0);
    float ramp = 0.65 + 0.35 * r.x / len;
    return c * along * ramp * (body * 0.3 + core * 2.4);
}

vec3 env(vec3 d) {
    float el = asin(clamp(d.y, -1.0, 1.0));
    float az0 = atan(d.x, d.z);
    float az = az0 - uEnvRot;
    // Dark studio: a faint ceiling, so nothing reads as void.
    vec3 c = vec3(0.003, 0.003, 0.005) + vec3(0.012, 0.011, 0.02) * smoothstep(-0.2, 0.9, d.y);
    // Laid out from the reference. Seen through a hollow cap, every face looks
    // into the same patch of the studio, behind and below the key, so that is
    // where each light's main bar sits; its twin elsewhere is what the faces
    // catch as the key turns and the lights sweep round.
    float r = 0.01745;
    // Upright bars: each wall maps azimuth across its width and elevation up its
    // height, so tall narrow lights are what draw the reference's vertical streaks.
    vec3 s = strip(az, el, uC0, uAz.x, -36.0 * r, 0.2, 0.3, 0.09);
    s += strip(az, el, uC0, uAz.x + 33.0 * r, -42.0 * r, 1.45, 0.3, 0.04);
    s += strip(az, el, uC0, uAz.x, -70.0 * r, 0.0, 0.6, 0.035) * 0.35;
    s += strip(az, el, uC1, uAz.y, -42.0 * r, 1.5707, 0.35, 0.03);
    s += strip(az, el, uC1, uAz.y + 20.0 * r, -49.0 * r, 1.5707, 0.1, 0.03);
    s += strip(az, el, uC1, uAz.y + 130.0 * r, 20.0 * r, 1.3, 0.7, 0.08);
    s += strip(az, el, uC2, uAz.z, -45.0 * r, 1.5707, 0.3, 0.018) * 0.6;
    s += strip(az, el, uC2, uAz.z, 38.0 * r, 0.05, 1.0, 0.1);
    s += strip(az, el, uC3, uAz.w, -30.0 * r, 1.5707, 0.45, 0.1) * 0.04;
    s += strip(az, el, uC3, uAz.w - 123.0 * r, 20.0 * r, 1.5, 0.75, 0.05);
    // Thin white bars beside the colour: they draw the crisp lines in the glass.
    s += strip(az, el, vec3(1.0), uAz.x + 28.0 * r, -55.0 * r, 0.05, 0.3, 0.025) * 1.2;
    s += strip(az, el, vec3(1.0), uAz.x + 43.0 * r, -40.0 * r, 1.5707, 0.3, 0.012);
    s += strip(az, el, vec3(1.0), uAz.z, 47.0 * r, 0.0, 0.6, 0.02) * 0.8;
    s += strip(az, el, vec3(1.0), uAz.x - 8.0 * r, -25.0 * r, 1.45, 0.3, 0.02);
    c += s * uLight;
    // The pointer is a hand-held light: one behind the key that the glass
    // carries through to the viewer, one in front that the faces reflect.
    if (uPL.z > 0.0) {
        c += strip(az0, el, uKeyCol, PI - uPL.x, -40.0 * r + uPL.y, 1.5707, 0.35, 0.05) * uPL.z * 1.4;
        c += strip(az0, el, uKeyCol, uPL.x, 35.0 * r + uPL.y, 0.0, 0.3, 0.08) * uPL.z * 0.9;
    }
    // Key light rides with the camera, not the sweep, so the ridges always catch it.
    c += strip(az0, el, uKeyCol, uKeyDir.x, uKeyDir.y, 0.0, 0.3, 0.12) * 1.2;
    return c;
}

uint hashU(uvec3 v) {
    uint x = v.x * 1597334677u ^ v.y * 3812015801u ^ v.z * 2798796415u;
    x ^= x >> 16;
    x *= 2246822519u;
    x ^= x >> 13;
    return x;
}

// One eye ray through canvas point frag, shaded and composited on the stage.
// sig tells main which light path it took, so main can spot edges.
vec3 sampleAt(vec2 frag, out float sig) {
    sig = 0.0;
    vec2 uv = (frag - uCentre) / uPx;
    uv = mat2(uRoll.x, uRoll.y, -uRoll.y, uRoll.x) * uv;
    float se = sin(uElev);
    float ce = cos(uElev);
    vec3 fwd = -vec3(0.0, se, ce);
    vec3 up = vec3(0.0, ce, -se);
    vec3 rdW = normalize(vec3(uv.x, 0.0, 0.0) + up * uv.y + fwd * EYE);
    vec3 roW = uTarget - fwd * EYE;
    mat3 toW = transpose(uInv);
    vec3 ro = uInv * (roW - uOff);
    vec3 rd = uInv * rdW;

    float bw = uShape.x;
    float h = uShape.z;
    float pxW = 1.0 / uPx;
    vec3 col = vec3(0.0);
    float glass = 0.0;
    float legA = 0.0;
    vec3 legC = vec3(0.0);

    // Slab test against the cap's box (plus a glow margin): pixels that miss it
    // never march, and those that hit start at the box.
    float mg = 0.2;
    vec3 inv = 1.0 / rd;
    vec3 t0 = (vec3(-bw - mg, -mg, -bw - mg) - ro) * inv;
    vec3 t1 = (vec3(bw + mg, h + mg, bw + mg) - ro) * inv;
    vec3 tmn = min(t0, t1);
    vec3 tmx = max(t0, t1);
    float tN = max(max(tmn.x, tmn.y), max(tmn.z, 0.0));
    float tF = min(min(tmx.x, tmx.y), tmx.z);

    if (tN < tF) {
        float t = 0.0;
        float minD = 1e9;
        bool hit = false;
        float eps = max(0.0004, pxW * 0.3);
        // The rounded cap sits inside its sharp hull, which is convex: intersect
        // the hull exactly, then march only the last stretch to the rounded skin.
        float s = (bw - uShape.y) / h;
        vec2 hc = vec2(-1e4, 1e4);
        bvec2 fl = bvec2(false);
        halfSpace(vec3(1.0, s, 0.0), bw, ro, rd, false, hc, fl);
        halfSpace(vec3(-1.0, s, 0.0), bw, ro, rd, false, hc, fl);
        halfSpace(vec3(0.0, s, 1.0), bw, ro, rd, false, hc, fl);
        halfSpace(vec3(0.0, s, -1.0), bw, ro, rd, false, hc, fl);
        halfSpace(vec3(0.0, 1.0, 0.0), h, ro, rd, false, hc, fl);
        halfSpace(vec3(0.0, -1.0, 0.0), 0.0, ro, rd, false, hc, fl);
        if (hc.x < hc.y && hc.y > 0.0) {
            t = max(hc.x, 0.0);
            for (int i = 0; i < 40; i++) {
                float d = sdCap(ro + rd * t);
                minD = min(minD, d);
                if (d < eps) { hit = true; break; }
                t += d;
                if (t > hc.y) break;
            }
        }
        // Rays that miss the hull only need their closest approach, for the glow.
        if (!hit && uGlow > 0.0 && minD > pxW * 3.0) {
            float tg = tN;
            for (int i = 0; i < 28; i++) {
                float d = sdCap(ro + rd * tg);
                minD = min(minD, d);
                tg += max(d * 0.8, pxW * 0.5);
                if (tg > tF) break;
            }
        }
        if (hit) {
            vec3 p = ro + rd * t;
            float ne = max(0.0015, pxW * 0.8);
            vec3 n = calcN(p, ne);
            float cosi = clamp(dot(n, -rd), 0.0, 1.0);
            float ior = uIor.x;

            // Shared path, traced once at the middle wavelength: glass, the air
            // cavity, glass again, with total internal reflection wherever the
            // angle forbids leaving. Those bounces are where real glass gets its
            // sparkle, and the hollow is what doubles every edge.
            vec3 d = refract(rd, n, 1.0 / ior);
            vec3 q = p - n * 0.002;
            bool inGlass = true;
            vec3 evN[EV];
            int evK[EV];
            int nev = 0;
            // 0 trapped, 1 out through the skin, 2 out through the open bottom
            int fate = 0;
            float path = 0.0;
            for (int i = 0; i < EV; i++) {
                bvec2 fl;
                if (inGlass) {
                    float tO = exitT(q, d);
                    float tC = 1e4;
                    if (uWall.x > 0.0) {
                        vec2 c = cavity(q, d, fl);
                        if (c.x <= c.y && c.x > 0.0 && !fl.x) tC = c.x;
                    }
                    float tt = min(tO, tC);
                    q += d * tt;
                    path += tt;
                    vec3 nn = calcN(q, ne);
                    evN[i] = nn;
                    nev = i + 1;
                    vec3 ex = refract(d, -nn, ior);
                    if (dot(ex, ex) < 1e-4) {
                        evK[i] = 0;
                        d = reflect(d, nn);
                        q -= nn * 0.002;
                        continue;
                    }
                    evK[i] = 1;
                    d = ex;
                    if (tC < tO) {
                        inGlass = false;
                        q += nn * 0.002;
                    } else {
                        fate = 1;
                        break;
                    }
                } else {
                    vec2 c = cavity(q, d, fl);
                    if (fl.y) {
                        fate = 2;
                        break;
                    }
                    q += d * c.y;
                    vec3 nn = calcN(q, ne);
                    evN[i] = nn;
                    evK[i] = 2;
                    nev = i + 1;
                    d = refract(d, nn, 1.0 / ior);
                    q -= nn * 0.002;
                    inGlass = true;
                }
            }

            sig = 1.0 + float(nev) + 10.0 * float(fate);

            // Each wavelength replays the same interfaces at its own index.
            vec3 tr = vec3(0.0);
            vec3 wsum = vec3(0.0);
            for (int k = 0; k < NS; k++) {
                float f = float(k) / float(NS - 1);
                vec3 w = clamp(abs(fract(f * 0.72 + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
                float ik = ior + uIor.y * (f * 2.0 - 1.0);
                vec3 dk = refract(rd, n, 1.0 / ik);
                for (int i = 0; i < EV; i++) {
                    if (i >= nev) break;
                    vec3 nn = evN[i];
                    if (evK[i] == 0) {
                        dk = reflect(dk, nn);
                    } else if (evK[i] == 1) {
                        vec3 ex = refract(dk, -nn, ik);
                        dk = dot(ex, ex) < 1e-4 ? reflect(dk, nn) : ex;
                    } else {
                        dk = refract(dk, nn, 1.0 / ik);
                    }
                }
                tr += w * env(toW * dk) * (fate == 0 ? 0.3 : 1.0);
                wsum += w;
            }
            tr /= wsum;
            tr *= mix(1.0, 0.75, clamp(path / 2.0, 0.0, 1.0));

            vec3 refl = env(toW * reflect(rd, n));
            float F = 0.04 + 0.96 * pow(1.0 - cosi, 5.0);
            col = tr * (1.0 - F) + refl * F;

            float g = 1.0 - cosi;
            col += vec3(pow(g, uRimPow * 1.08), pow(g, uRimPow), pow(g, uRimPow * 0.92)) * uRim;

            // Bevels: a rounded edge faces a whole arc of the studio at once and
            // pipes light along the wall, so on a real cap it is the brightest
            // thing in frame. Picked out by normals lying between two faces.
            vec2 nh = abs(n.xz);
            float vert = smoothstep(0.45, 0.8, min(nh.x, nh.y) / max(max(nh.x, nh.y), 1e-3)) * (1.0 - smoothstep(0.45, 0.7, n.y));
            float lip = smoothstep(0.32, 0.5, n.y) * (1.0 - smoothstep(0.86, 0.95, n.y)) * step(h * 0.75, p.y);
            float base = smoothstep(0.1, 0.4, -n.y) * step(p.y, 0.1);
            float edge = max(max(vert, lip), base * 0.5);
            col += edge * (vec3(0.85, 0.88, 1.0) * 0.9 + tr) * uRim;

            // Pointer torch: a pool of the key light under the cursor, measured in
            // screen pixels so it sits exactly there at any zoom or Placement. The
            // bevels and the grazing gloss catch it hardest, as real glass does.
            vec2 dp = (frag - uPtr.xy) / uPtr.z;
            float pool = exp(-dot(dp, dp));
            col += uKeyCol * uPtrGain * pool * (0.2 + edge * 1.4 + F * 2.5 + exp(-dot(dp, dp) * 12.0) * 0.35);

            // The print (legend text or the uploaded mark) covers the top face's
            // square. Its mip level comes from the CPU, so sampling it inside this
            // branch never leans on screen-space derivatives.
            if (n.y > 0.6 && p.y > h * 0.85) {
                vec2 tuv = p.xz / uLegendSize + 0.5;
                if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
                    float fade = smoothstep(0.6, 0.8, n.y);
                    vec4 pr = textureLod(uLegend, tuv, uLegLod);
                    legA = pr.a * fade;
                    legC = mix(pr.rgb, uLegendCol, uTint);
                    // Print sits under a glossy surface: a faint bloom around it.
                    float halo = textureLod(uLegend, tuv, uLegLod + 3.0).a * fade;
                    col += legC * halo * 0.18;
                }
            }
            glass = 1.0;
        } else {
            // Soft halo sized in key units, so it reads the same at any zoom and never
            // shows the march's steps; the silhouette itself is smoothed in main.
            col = vec3(0.85, 0.85, 0.95) * uGlow * exp(-max(minD, 0.0) / (0.035 + pxW));
            glass = 1.0;
        }
    }

    // Filmic roll-off: hot orange burns through yellow to white, as on film.
    col = 1.0 - exp(-col * 1.35);
    // The print sits on the surface, so it is laid on after the roll-off and stays pure.
    col = mix(col, legC, legA);
    return uBg + col * glass * (1.0 - uBg);
}

// Rotated-grid offsets for the edge resample; the first is the pixel centre.
const vec2 RG[5] = vec2[5](vec2(0.0), vec2(0.125, 0.375), vec2(-0.375, 0.125), vec2(0.375, -0.125), vec2(-0.125, -0.375));

void main() {
    vec2 frag = mod(gl_FragCoord.xy, uRes);
    // Edge-adaptive anti-aliasing: where a 2x2 quad straddles the silhouette, a
    // bevel, a change of light path or a hard colour step, four more rays on a
    // rotated grid average the pixel. Flat glass and the stage pay for one.
    // One call site, so the big body is compiled once.
    vec3 outC = vec3(0.0);
    float n = 0.0;
    bool edge = false;
    for (int i = 0; i < 5; i++) {
        float sg;
        vec3 c = sampleAt(frag + RG[i], sg);
        if (i == 0) {
            vec3 fc = fwidth(c);
            edge = fwidth(sg) > 0.5 || max(fc.r, max(fc.g, fc.b)) > 0.12;
        }
        outC += c;
        n += 1.0;
        if (!edge) break;
    }
    outC /= n;

    vec2 nd = (frag - 0.5 * uRes) / (0.5 * uRes);
    outC *= 1.0 - uVig * smoothstep(0.2, 1.4, length(nd));
    // Grain per device pixel, so it reads as fine film rather than blocks;
    // strongest in the mid-tones, faint on the black stage.
    uvec2 cell = uvec2(frag);
    float r = float(hashU(uvec3(cell, uint(uSeed))) >> 8) / 16777216.0;
    float lum = dot(outC, vec3(0.299, 0.587, 0.114));
    outC += (r - 0.5) * uGrain * (0.25 + 0.75 * smoothstep(0.0, 0.35, lum) * (1.0 - 0.6 * lum));
    outColor = vec4(clamp(outC, 0.0, 1.0), 1.0);
}`;
