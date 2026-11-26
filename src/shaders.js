export const vertexShader = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

export const fragmentShader = `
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
}`;
