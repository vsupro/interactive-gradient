import k, { useRef as P, useEffect as Y } from "react";
const H = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`, X = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_time;
uniform float u_interaction;
uniform float u_intensity;
uniform vec3 u_rose;
uniform vec3 u_peach;
uniform vec3 u_lilac;
uniform vec3 u_violet;
uniform vec3 u_ink;

float softNoise(vec2 p) {
  return sin(p.x) * sin(p.y) + 0.5 * sin(p.x * 1.7 - p.y * 1.1);
}

void main() {
  vec2 p = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 uv = (p - 0.5) * vec2(aspect, 1.0);
  float t = u_time;

  // Two slow, differently phased fields bend the entire gradient like fluid.
  vec2 q = uv * 2.2;
  q += vec2(
    0.30 * sin(q.y * 2.7 + t * 0.33) + 0.19 * cos(q.x * 2.0 - t * 0.24),
    0.25 * cos(q.x * 2.3 - t * 0.30) + 0.17 * sin(q.y * 2.1 + t * 0.22)
  );
  float w1 = softNoise(q * 1.5 + vec2(t * 0.19, -t * 0.15));
  float w2 = softNoise(q.yx * 1.27 + vec2(-t * 0.16, t * 0.13));
  vec2 flow = uv + vec2(w1 * 0.18 + w2 * 0.07, w2 * 0.19 - w1 * 0.09);

  // The cursor warps the field locally, rather than moving a visible spotlight.
  vec2 mouse = (u_pointer - 0.5) * vec2(aspect, 1.0);
  vec2 delta = uv - mouse;
  float proximity = exp(-dot(delta, delta) * 3.5);
  flow += vec2(
    0.20 * sin(delta.y * 4.0 + t * 0.45),
    -0.18 * cos(delta.x * 4.2 - t * 0.42)
  ) * proximity * u_interaction * u_intensity;
  flow -= delta * proximity * 0.11 * u_interaction * u_intensity;

  // Long curved ribbons, not circular blobs.
  float ribbon = flow.x * 1.6
    + 0.50 * sin(flow.y * 3.1 + t * 0.27)
    + 0.31 * sin(flow.y * 5.2 - flow.x * 1.8 - t * 0.23)
    + 0.18 * cos(flow.x * 3.5 + flow.y * 3.0 + t * 0.20);
  float ridges = sin(ribbon * 3.9 + flow.y * 2.8);
  float deep = 1.0 - smoothstep(0.12, 0.76, ridges);
  deep *= 0.70 + 0.30 * sin(flow.y * 3.5 - flow.x * 1.6 + t * 0.15);
  deep = clamp(deep, 0.0, 1.0);

  float darkVeins = pow(1.0 - smoothstep(-0.28, 0.58, sin(ribbon * 4.4 + w2 * 0.35)), 2.2);
  float purpleAmount = clamp(deep * 0.78 + darkVeins * 0.45, 0.0, 1.0);
  float bloom = sin(flow.y * 3.3 + flow.x * 1.9 - t * 0.19) * 0.5 + 0.5;

  vec3 rose = u_rose;
  vec3 peach = u_peach;
  vec3 lilac = u_lilac;
  vec3 violet = u_violet;
  vec3 ink = u_ink;

  vec3 color = mix(rose, peach, bloom * 0.56);
  color = mix(color, lilac, smoothstep(0.26, 0.9, w1 * 0.4 + 0.5) * 0.43);
  color = mix(color, violet, smoothstep(0.12, 0.84, purpleAmount) * 0.90);
  color = mix(color, ink, darkVeins * 0.42);

  // Slight organic color variation and gentle highlights.
  color += 0.035 * sin(vec3(0.0, 1.8, 3.5) + w2 * 2.2 + t * 0.12);
  float vignette = smoothstep(1.18, 0.18, length((p - 0.5) * vec2(0.9, 1.25)));
  color = mix(color * 0.94, color, vignette);
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`, T = {
  rose: "#f6749d",
  peach: "#ff9dac",
  lilac: "#af78bf",
  violet: "#571dc4",
  ink: "#300b87"
};
function K(i = {}) {
  return Object.fromEntries(Object.entries(T).map(([r, f]) => [
    r,
    /^#[0-9a-f]{6}$/i.test(i[r]) ? i[r] : f
  ]));
}
function W(i) {
  return [1, 3, 5].map((r) => parseInt(i.slice(r, r + 2), 16) / 255);
}
function D(i, r, f) {
  const c = i.createShader(r);
  if (i.shaderSource(c, f), i.compileShader(c), !i.getShaderParameter(c, i.COMPILE_STATUS)) {
    const x = i.getShaderInfoLog(c);
    throw i.deleteShader(c), new Error(x);
  }
  return c;
}
function Q({ speed: i = 1, intensity: r = 1, paused: f = !1, colors: c = T, className: x = "", children: F }) {
  const I = P(null), U = P(null), d = K(c), m = P(null);
  return m.current = { speed: i, intensity: r, paused: f, colors: Object.values(d).map(W) }, Y(() => {
    const s = I.current, a = U.current, e = a.getContext("webgl", { alpha: !1, antialias: !1, powerPreference: "low-power" });
    if (!e) {
      a.style.display = "none";
      return;
    }
    let b, E, o, A;
    try {
      if (b = D(e, e.VERTEX_SHADER, H), E = D(e, e.FRAGMENT_SHADER, X), o = e.createProgram(), e.attachShader(o, b), e.attachShader(o, E), e.linkProgram(o), !e.getProgramParameter(o, e.LINK_STATUS)) throw new Error(e.getProgramInfoLog(o));
    } catch (t) {
      console.error("Gradient shader failed:", t), a.style.display = "none";
      return;
    }
    e.useProgram(o), A = e.createBuffer(), e.bindBuffer(e.ARRAY_BUFFER, A), e.bufferData(e.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), e.STATIC_DRAW);
    const q = e.getAttribLocation(o, "a_position");
    e.enableVertexAttribArray(q), e.vertexAttribPointer(q, 2, e.FLOAT, !1, 0, 0);
    const v = {
      resolution: e.getUniformLocation(o, "u_resolution"),
      pointer: e.getUniformLocation(o, "u_pointer"),
      time: e.getUniformLocation(o, "u_time"),
      interaction: e.getUniformLocation(o, "u_interaction"),
      intensity: e.getUniformLocation(o, "u_intensity")
    }, G = Object.keys(T).map((t) => e.getUniformLocation(o, `u_${t}`));
    let w = 0, L = !0, S = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = window.matchMedia("(prefers-reduced-motion: reduce)");
    let y = 0, C = 0, l = { x: 0.5, y: 0.5 }, h = { x: 0.5, y: 0.5 }, R = 0, M = 0;
    const _ = () => {
      const t = s.getBoundingClientRect(), n = Math.min(window.devicePixelRatio || 1, 1.5) * 0.8, u = Math.max(1, Math.round(t.width * n)), g = Math.max(1, Math.round(t.height * n));
      (a.width !== u || a.height !== g) && (a.width = u, a.height = g, e.viewport(0, 0, u, g));
    }, B = (t) => {
      const n = s.getBoundingClientRect();
      h.x = Math.min(1, Math.max(0, (t.clientX - n.left) / n.width)), h.y = 1 - Math.min(1, Math.max(0, (t.clientY - n.top) / n.height)), M = 1;
    }, O = () => {
      M = 0, h = { x: 0.5, y: 0.5 };
    }, $ = (t) => {
      const n = y ? Math.min((t - y) / 1e3, 0.05) : 0;
      y = t, !m.current.paused && !S && (C += n * m.current.speed);
      const u = 1 - Math.exp(-n * 4.7);
      l.x += (h.x - l.x) * u, l.y += (h.y - l.y) * u, R += (M - R) * (1 - Math.exp(-n * 3.2)), _(), e.uniform2f(v.resolution, a.width, a.height), e.uniform2f(v.pointer, l.x, l.y), e.uniform1f(v.time, C), e.uniform1f(v.interaction, S ? 0 : R), e.uniform1f(v.intensity, m.current.intensity), G.forEach((g, z) => e.uniform3fv(g, m.current.colors[z])), e.drawArrays(e.TRIANGLES, 0, 6), L && document.visibilityState === "visible" && (w = requestAnimationFrame($));
    }, p = () => {
      cancelAnimationFrame(w), y = 0, L && document.visibilityState === "visible" && (w = requestAnimationFrame($));
    }, V = (t) => {
      S = t.matches, p();
    }, j = new IntersectionObserver(([t]) => {
      L = t.isIntersecting, p();
    }, { threshold: 0.01 });
    return j.observe(s), s.addEventListener("pointermove", B), s.addEventListener("pointerleave", O), window.addEventListener("resize", _), document.addEventListener("visibilitychange", p), N.addEventListener("change", V), _(), p(), () => {
      cancelAnimationFrame(w), j.disconnect(), s.removeEventListener("pointermove", B), s.removeEventListener("pointerleave", O), window.removeEventListener("resize", _), document.removeEventListener("visibilitychange", p), N.removeEventListener("change", V), e.deleteBuffer(A), e.deleteProgram(o), e.deleteShader(b), e.deleteShader(E);
    };
  }, []), /* @__PURE__ */ k.createElement("div", { ref: I, className: `gradient-surface ${x}`, style: { background: `linear-gradient(125deg, ${d.rose} 12%, ${d.violet} 44%, ${d.peach} 72%, ${d.ink})` } }, /* @__PURE__ */ k.createElement("canvas", { ref: U, className: "gradient-canvas", "aria-hidden": "true" }), F && /* @__PURE__ */ k.createElement("div", { className: "gradient-content" }, F));
}
export {
  Q as InteractiveGradient,
  Q as default,
  T as defaultColors
};
