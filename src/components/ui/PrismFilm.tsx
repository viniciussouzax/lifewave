"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Prism Film — a layered, folded gradient field rendered with WebGL2,
 * finished with a pointer-reactive chromatic-split "prism" pass.
 * Ported 1:1 from the Originkit vanilla-JS module.
 */

const MAX_DPR = 2;
const LAYERS = 80;
const NEAR_SPLIT = 14;
const SMEAR = 0.012;
const TILT_RATE = 4;

const VERT_SRC = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); }
`;

const FIELD_SRC = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 uC1; uniform vec3 uC2; uniform float uSize; uniform float uAngle;
out vec4 o;
const float TAU = 6.28318530718;
const float LAYERS = ${LAYERS.toFixed(1)};
const float GAIN = 0.5;
const vec2 CENTRE = vec2(0.36, 0.52);
const float TILT = 2.4; const float ZOOM = 1.05; const float THETA = 2.12; const float SHEAR = 0.958; const float SHRINK = 0.95;
const vec2 WARP_FREQ = vec2(0.5, 2.7); const vec2 WARP_AMP = vec2(0.14, 0.03); const vec2 ASPECT = vec2(1.8, 0.2);
const float OFFSET = 0.33; const float GLOW = 0.0021; const float SOFT = 0.0019; const float FALLOFF = 0.37;
const float PHASE = 40.0; const float CYCLE = 0.16; const float HUE_TRAVEL = 2.0;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void main() {
  vec2 R = uRes;
  vec2 pos = (gl_FragCoord.xy - 0.5 * R) / R.y;
  pos = rot(uAngle) * pos / uSize;
  float t = uTime * 0.49 + PHASE;
  float breath = (-sin(uTime * 0.735) + sin(uTime * 0.49 + 1.0)) * 0.25 + 0.5;
  vec2 u = rot(TILT) * ((pos - CENTRE) * (ZOOM - breath * 0.085));
  mat2 fold = mat2(cos(THETA), sin(THETA), -SHEAR, cos(THETA));
  vec3 col = vec3(0.0);
  for (float i = 1.0; i <= LAYERS; i += 1.0) {
    u.x -= sin(u.y * WARP_FREQ.x + t + i * 0.007) * WARP_AMP.x;
    u.y -= sin(u.x * WARP_FREQ.y - t + i * 0.02) * WARP_AMP.y;
    u = fold * u * SHRINK;
    vec2 q = (u - vec2(OFFSET + breath * 0.1, 0.0)) * ASPECT;
    float g = GLOW / (dot(q, q) + SOFT) * (0.25 + breath * 0.4);
    float r = length(u);
    float k = sin(i * CYCLE + t * 1.2 + r * HUE_TRAVEL) * 0.5 + 0.5;
    col += g * mix(uC1, uC2, k) * (0.62 + 0.5 * k) * exp2(-r * FALLOFF);
  }
  vec3 x = max(col * GAIN, 0.0);
  col = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.85, 0.92, 0.98));
  col *= 1.0 - smoothstep(0.5, 1.6, length(pos)) * 0.07;
  o = vec4(col, 1.0);
}
`;

const FINISH_SRC = `#version 300 es
precision highp float;
uniform sampler2D uField; uniform vec2 uRes; uniform float uTime; uniform vec3 uBg; uniform float uPaper; uniform float uPR;
uniform vec2 uMouse; uniform float uOn; uniform float uReach; uniform vec2 uVel; uniform vec2 uTilt; uniform float uSplit;
out vec4 o;
const float NEAR_SPLIT = ${NEAR_SPLIT.toFixed(3)};
const float SMEAR = ${SMEAR.toFixed(4)};
float ign(vec2 p, float f) { p += 5.588238 * mod(f, 64.0); return fract(52.9829189 * fract(0.06711056 * p.x + 0.00583715 * p.y)); }
vec3 scene(vec2 uv) { return texture(uField, clamp(uv, 0.0, 1.0)).rgb; }
float near(vec2 p) { vec2 d = (p - uMouse) / (uPR * uReach); return uOn * exp(-dot(d, d)); }
vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1e-10)), d / (q.x + 1e-10), q.x);
}
vec3 hsv2rgb(vec3 c) {
  vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
  return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y);
}
vec3 prism(vec2 frag, vec2 uv) {
  float time = uTime * 0.22;
  float w = near(frag);
  float ang = time * 0.7 + uv.y * 1.6;
  vec2 dir = vec2(cos(ang), sin(ang)) * (1.0 - 0.5 * min(length(uTilt), 1.0)) + uTilt * 1.6;
  vec2 px = dir * uSplit;
  if (w > 1e-4) px += dir * NEAR_SPLIT * w + uVel * SMEAR * w;
  vec2 split = px * uPR / uRes;
  vec3 base = scene(uv);
  vec3 refr = vec3(scene(uv + split).r, base.g, scene(uv - split).b);
  float inten = length(base) * 0.57735;
  float presence = smoothstep(0.025, 0.2, inten);
  float phase = inten * 4.0 + dot(uv, vec2(1.6, -1.2)) + time + dot(uTilt, vec2(2.4, -1.6));
  float coat = smoothstep(0.04, 0.28, inten) * (1.0 - smoothstep(0.72, 1.0, inten));
  vec3 hsv = rgb2hsv(max(refr, 0.0));
  hsv.x += sin(phase) * (0.07 + 0.1 * w) * coat;
  hsv.y += (1.0 - hsv.y) * coat * 0.22 * smoothstep(0.04, 0.16, hsv.y);
  return mix(base, hsv2rgb(hsv), presence);
}
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec3 L = max(prism(frag, frag / uRes), 0.0);
  vec3 dark = uBg + L * (1.0 - uBg);
  float strength = clamp(max(L.r, max(L.g, L.b)), 0.0, 1.0);
  vec3 paper = uBg * (1.0 - strength) + L * 0.96;
  vec3 col = mix(dark, paper, uPaper);
  col += (ign(frag, floor(uTime * 24.0)) - 0.5) / 255.0;
  o = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

type Vec3 = [number, number, number];

const DEFAULTS = {
  background: "#0A1030",
  color1: "#FF5FA2",
  color2: "#6C7BFF",
};

const FALLBACK_BACKGROUND =
  "radial-gradient(90% 70% at 80% 90%, #c46bd6 0%, #5b4bd1 30%, #0a1030 70%)";

const colorCache = new Map<string, Vec3 | null>();

function parseColor(input?: string): Vec3 | null {
  if (!input) return null;
  if (colorCache.has(input)) return colorCache.get(input) ?? null;
  let s = input.trim();
  const varMatch = s.match(/^var\(\s*--[^,]+,\s*(.+)\)$/);
  if (varMatch) s = varMatch[1].trim();
  let out: Vec3 | null = null;

  if (s.charAt(0) === "#") {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) {
      h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    }
    if (h.length >= 6) {
      const r = parseInt(h.slice(0, 2), 16);
      const g = parseInt(h.slice(2, 4), 16);
      const b = parseInt(h.slice(4, 6), 16);
      if ([r, g, b].every(Number.isFinite)) out = [r / 255, g / 255, b / 255];
    }
  } else {
    const m = s.match(/^(rgba?|hsla?)\(([^)]*)\)/i);
    if (m) {
      const parts = m[2].split(/[\s,/]+/).filter(Boolean);
      const f = (i: number) => parseFloat(parts[i]);
      if (parts.length >= 3 && [0, 1, 2].every((i) => Number.isFinite(f(i)))) {
        if (m[1].toLowerCase().startsWith("rgb")) {
          const ch = (i: number) =>
            parts[i].endsWith("%") ? f(i) / 100 : f(i) / 255;
          out = [ch(0), ch(1), ch(2)];
        } else {
          const hh = (((f(0) % 360) + 360) % 360) / 360;
          const ss = f(1) / 100;
          const ll = f(2) / 100;
          const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
          const p = 2 * ll - q;
          const hue = (t: number) => {
            let tt = t;
            if (tt < 0) tt += 1;
            if (tt > 1) tt -= 1;
            if (tt < 1 / 6) return p + (q - p) * 6 * tt;
            if (tt < 1 / 2) return q;
            if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
            return p;
          };
          out = [hue(hh + 1 / 3), hue(hh), hue(hh - 1 / 3)];
        }
        out = out.map((c) => Math.min(1, Math.max(0, c))) as Vec3;
      }
    }
  }

  colorCache.set(input, out);
  return out;
}

const clampN = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;
const num = (v: unknown, fb: number) =>
  typeof v === "number" && Number.isFinite(v) ? v : fb;

function compileProgram(
  gl: WebGL2RenderingContext,
  frag: string,
  label: string,
): WebGLProgram | null {
  const shader = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(`PrismFilm ${label} shader:`, gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT_SRC);
  const fs = shader(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error(`PrismFilm ${label} link:`, gl.getProgramInfoLog(prog));
    return null;
  }
  return prog;
}

function getUniformLocations<T extends readonly string[]>(
  gl: WebGL2RenderingContext,
  prog: WebGLProgram,
  names: T,
): Record<T[number], WebGLUniformLocation | null> {
  const out = {} as Record<T[number], WebGLUniformLocation | null>;
  for (const n of names) out[n as T[number]] = gl.getUniformLocation(prog, n);
  return out;
}

function createFieldTarget(gl: WebGL2RenderingContext) {
  const fbo = gl.createFramebuffer();
  let tex: WebGLTexture | null = null;
  let w = 0;
  let h = 0;
  let half = !!gl.getExtension("EXT_color_buffer_float");
  return {
    fbo,
    texture: () => tex,
    width: () => w,
    height: () => h,
    resize(nw: number, nh: number) {
      if (nw === w && nh === h && tex) return;
      for (let a = 0; a < 2; a++) {
        if (tex) gl.deleteTexture(tex);
        tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          half ? gl.RGBA16F : gl.RGBA8,
          nw,
          nh,
          0,
          gl.RGBA,
          half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
          null,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          tex,
          0,
        );
        const ok =
          gl.checkFramebufferStatus(gl.FRAMEBUFFER) ===
          gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        if (ok || !half) break;
        half = false;
      }
      w = nw;
      h = nh;
    },
    dispose() {
      if (tex) gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
    },
  };
}

function trackPointer(root: HTMLElement) {
  const p = { tx: 0, ty: 0, inside: false };
  const read = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    const sx = root.offsetWidth / (r.width || 1);
    const sy = root.offsetHeight / (r.height || 1);
    p.tx = (e.clientX - r.left) * sx;
    p.ty = (e.clientY - r.top) * sy;
    p.inside =
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom;
  };
  const out = (e: PointerEvent) => {
    if (!e.relatedTarget) p.inside = false;
  };
  window.addEventListener("pointermove", read, { passive: true });
  window.addEventListener("pointerdown", read, { passive: true });
  document.addEventListener("pointerout", out);
  return {
    p,
    dispose() {
      window.removeEventListener("pointermove", read);
      window.removeEventListener("pointerdown", read);
      document.removeEventListener("pointerout", out);
    },
  };
}

interface MountProps {
  background: string;
  color1: string;
  color2: string;
  speed: number;
  size: number;
  angle: number;
  split: number;
  hover: number;
  reach: number;
  startTime: number;
}

function mount(root: HTMLElement, props: MountProps) {
  const v = {
    background: props.background,
    color1: props.color1,
    color2: props.color2,
    speed: clampN(num(props.speed, 50), 0, 100) / 50,
    size: clampN(num(props.size, 117), 50, 200) / 100,
    angle: (clampN(num(props.angle, 119), -180, 180) * Math.PI) / 180,
    split: clampN(num(props.split, 40), 0, 40),
    hover: clampN(num(props.hover, 100), 0, 200) / 100,
    reach: clampN(num(props.reach, 260), 10, 800),
  };
  const startClock = num(props.startTime, 0);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    display: "block",
    pointerEvents: "none",
  });
  root.prepend(canvas);

  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
  });
  if (!gl) {
    console.error("PrismFilm: WebGL2 unavailable");
    root.style.background = FALLBACK_BACKGROUND;
    canvas.remove();
    return () => {};
  }

  const field = compileProgram(gl, FIELD_SRC, "field");
  const finish = compileProgram(gl, FINISH_SRC, "finish");
  if (!field || !finish) {
    root.style.background = FALLBACK_BACKGROUND;
    canvas.remove();
    return () => {};
  }

  const uf = getUniformLocations(gl, field, [
    "uRes",
    "uTime",
    "uC1",
    "uC2",
    "uSize",
    "uAngle",
  ] as const);
  const un = getUniformLocations(gl, finish, [
    "uField",
    "uRes",
    "uTime",
    "uBg",
    "uPaper",
    "uPR",
    "uMouse",
    "uOn",
    "uReach",
    "uVel",
    "uTilt",
    "uSplit",
  ] as const);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const target = createFieldTarget(gl);
  const pointer = trackPointer(root);
  const ptr = pointer.p;
  const reduce =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  let mx = 0;
  let my = 0;
  let vx = 0;
  let vy = 0;
  let on = 0;
  let tiltX = 0;
  let tiltY = 0;
  let raf = 0;
  let last = -1;
  let clock = startClock;

  const render = (now: number) => {
    raf = requestAnimationFrame(render);
    const dt = last < 0 ? 0 : clampN((now - last) / 1000, 0, 0.05);
    last = now;
    if (document.hidden) return;

    clock = (clock + dt * v.speed * (reduce ? 0 : 1)) % 3600;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const cw = canvas.clientWidth || 1200;
    const ch = canvas.clientHeight || 800;
    const bw = Math.max(1, Math.round(cw * dpr));
    const bh = Math.max(1, Math.round(ch * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    target.resize(Math.max(1, Math.round(bw / 2)), Math.max(1, Math.round(bh / 2)));

    const present = ptr.inside ? 1 : 0;
    if (present && on < 0.02) {
      mx = ptr.tx;
      my = ptr.ty;
    }
    on += (present - on) * (1 - Math.exp(-dt * 5));
    const k = 1 - Math.exp(-dt * 16);
    const nx = mx + (ptr.tx - mx) * k;
    const ny = my + (ptr.ty - my) * k;
    if (dt > 0) {
      const kv = 1 - Math.exp(-dt * 8);
      vx += ((nx - mx) / dt - vx) * kv;
      vy += ((ny - my) / dt - vy) * kv;
    }
    mx = nx;
    my = ny;

    const vLen = Math.hypot(vx, vy) / ch;
    const vCap = vLen > 3 ? 3 / vLen : 1;
    const weight = on * v.hover;
    const kt = 1 - Math.exp(-dt * TILT_RATE);
    tiltX += (clampN((mx / cw - 0.5) * 2, -1, 1) * weight - tiltX) * kt;
    tiltY += (clampN((0.5 - my / ch) * 2, -1, 1) * weight - tiltY) * kt;

    const c1 = parseColor(v.color1) ?? (parseColor(DEFAULTS.color1) as Vec3);
    const c2 = parseColor(v.color2) ?? (parseColor(DEFAULTS.color2) as Vec3);
    const bg =
      parseColor(v.background) ?? (parseColor(DEFAULTS.background) as Vec3);
    const bgLum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];

    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.viewport(0, 0, target.width(), target.height());
    gl.useProgram(field);
    gl.uniform2f(uf.uRes, target.width(), target.height());
    gl.uniform1f(uf.uTime, clock);
    gl.uniform3f(uf.uC1, c1[0], c1[1], c1[2]);
    gl.uniform3f(uf.uC2, c2[0], c2[1], c2[2]);
    gl.uniform1f(uf.uSize, v.size);
    gl.uniform1f(uf.uAngle, v.angle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const pr = bw / cw;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, bw, bh);
    gl.useProgram(finish);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target.texture());
    gl.uniform1i(un.uField, 0);
    gl.uniform2f(un.uRes, bw, bh);
    gl.uniform1f(un.uTime, clock);
    gl.uniform3f(un.uBg, bg[0], bg[1], bg[2]);
    gl.uniform1f(un.uPaper, clampN((bgLum - 0.35) / 0.3, 0, 1));
    gl.uniform1f(un.uPR, pr);
    gl.uniform2f(un.uMouse, mx * pr, bh - my * (bh / ch));
    gl.uniform1f(un.uOn, weight);
    gl.uniform1f(un.uReach, v.reach);
    gl.uniform2f(un.uVel, vx * vCap, -vy * vCap);
    gl.uniform2f(un.uTilt, tiltX, tiltY);
    gl.uniform1f(un.uSplit, v.split);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  raf = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(raf);
    pointer.dispose();
    target.dispose();
    gl.deleteVertexArray(vao);
    gl.deleteProgram(field);
    gl.deleteProgram(finish);
    canvas.remove();
  };
}

export interface PrismFilmProps {
  /** Base ground color the field is composited onto. */
  background?: string;
  /** First color the folded field cycles through. */
  color1?: string;
  /** Second color the folded field cycles through. */
  color2?: string;
  /** Animation speed, 0-100. */
  speed?: number;
  /** Field zoom, 50-200. */
  size?: number;
  /** Field rotation in degrees, -180 to 180. */
  angle?: number;
  /** Chromatic split strength, 0-40. */
  split?: number;
  /** Pointer-proximity split intensity, 0-200. */
  hover?: number;
  /** Pointer influence radius in pixels, 10-800. */
  reach?: number;
  /** Clock offset (seconds) so the field doesn't start from a flat frame. */
  startTime?: number;
  className?: string;
}

export default function PrismFilm({
  background = DEFAULTS.background,
  color1 = DEFAULTS.color1,
  color2 = DEFAULTS.color2,
  speed = 50,
  size = 117,
  angle = 119,
  split = 40,
  hover = 100,
  reach = 260,
  startTime = 18,
  className,
}: PrismFilmProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    root.style.background = background;
    const dispose = mount(root, {
      background,
      color1,
      color2,
      speed,
      size,
      angle,
      split,
      hover,
      reach,
      startTime,
    });
    return dispose;
  }, [background, color1, color2, speed, size, angle, split, hover, reach, startTime]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("absolute inset-0 overflow-hidden", className)}
    />
  );
}
