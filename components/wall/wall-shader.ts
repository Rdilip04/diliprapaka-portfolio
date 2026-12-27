export const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

// Sunlight through a paned window, with a branch moving in front of it.
// Drawn small and scaled up by the browser: light has no hard edges to lose.
export const FRAGMENT = `
precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform float u_at;
uniform float u_slant;
uniform float u_strength;
uniform vec3 u_shade;
uniform vec3 u_sun;

float band(float x, float a, float b, float s) {
  return smoothstep(a - s, a + s, x) - smoothstep(b - s, b + s, x);
}

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n = i.x + i.y * 57.0;
  return mix(mix(hash(n), hash(n + 1.0), f.x), mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y);
}

float leaf(vec2 p, vec2 at, float ang, float len, float wide, float soft) {
  p -= at;
  float c = cos(ang), s = sin(ang);
  p = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  float x = p.x / len;
  float belly = wide * 4.0 * x * (1.0 - x) * (1.2 - 0.6 * x);
  float inside = smoothstep(soft, -soft, abs(p.y) - belly);
  return inside * smoothstep(-0.02, 0.06, x) * smoothstep(1.02, 0.94, x);
}

// Leaves in pairs along a drooping stem, stirred by a slow breeze.
float branch(vec2 p, vec2 from, float dir, float reach, float size, float soft, float seed) {
  float dark = 0.0;
  vec2 at = from;
  float gust = noise(vec2(u_time * 0.22 + seed, seed)) - 0.5;
  for (int i = 0; i < 10; i++) {
    float k = float(i) / 9.0;
    float a = dir - k * 0.55 + gust * 0.22 * k + sin(u_time * 0.7 + seed + k * 3.0) * 0.025 * k;
    vec2 next = at + vec2(cos(a), sin(a)) * reach / 10.0;
    vec2 seg = next - at;
    float h = clamp(dot(p - at, seg) / dot(seg, seg), 0.0, 1.0);
    dark = max(dark, smoothstep(0.004 + soft, 0.0, length(p - at - seg * h)) * 0.8);
    at = next;
    float flutter = sin(u_time * 1.3 + float(i) * 1.7 + seed) * 0.07 + gust * 0.3;
    float len = size * (1.0 - k * 0.35) * (0.8 + 0.4 * hash(seed + float(i)));
    dark = max(dark, leaf(p, at, a + 0.75 + flutter, len, len * 0.2, soft));
    dark = max(dark, leaf(p, at, a - 0.8 + flutter, len * 0.92, len * 0.2, soft));
  }
  return dark;
}

void main() {
  vec2 p = gl_FragCoord.xy / u_size.y;
  float aspect = u_size.x / u_size.y;
  float wide = min(aspect, 1.5);

  // Where the window falls on the wall. It slides and leans as the sun drops.
  vec2 q = vec2(p.x - u_slant * (p.y - 1.0), p.y);
  q.x -= aspect - wide * mix(0.72, 0.98, clamp(u_at / 3.0, 0.0, 1.0));
  q.y -= 0.04 + 0.05 * u_at;
  float w = wide * 0.62;

  float soft = mix(0.034, 0.012, smoothstep(0.0, 1.0, p.y));
  float cols = band(q.x, 0.0, w * 0.47, soft) + band(q.x, w * 0.53, w, soft);
  float rows = band(q.y, 0.0, 0.29, soft) + band(q.y, 0.33, 0.62, soft) + band(q.y, 0.66, 0.95, soft);
  float light = clamp(cols, 0.0, 1.0) * clamp(rows, 0.0, 1.0);

  float leaves = branch(q, vec2(w * 1.08, 1.02), 3.75, 1.15, 0.2, 0.010, 1.0);
  leaves = max(leaves, branch(q, vec2(w * 0.55, 1.1), 4.35, 0.75, 0.17, 0.018, 7.0) * 0.85);
  leaves = max(leaves, branch(q, vec2(w * 1.1, 0.45), 3.35, 0.7, 0.15, 0.03, 13.0) * 0.6);
  light *= 1.0 - leaves * 0.88;

  // Bounce light near the window, and the slight unevenness of a painted wall.
  float bounce = 0.16 * smoothstep(1.5, 0.0, distance(p, vec2(aspect * 0.78, 0.7)));
  float plaster = noise(p * 5.0) * 0.6 + noise(p * 17.0) * 0.4;
  float amount = clamp(light * u_strength + bounce + (plaster - 0.5) * 0.05, 0.0, 1.0);
  gl_FragColor = vec4(mix(u_shade, u_sun, amount), 1.0);
}
`;
