export const illusionVertex = /* glsl */ `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`

/** Three flat patterns the eye refuses to see as flat. The output is ink on a transparent page. */
export const illusionFragment = /* glsl */ `
uniform vec2 uSize, uPointer;
uniform float uTime, uBass, uMid, uLook, uFade, uTravel, uUnit;
uniform sampler2D uBands;
uniform vec3 uInk, uLight, uPop;
const float TAU = 6.28318531;
float band(float x) { return texture2D(uBands, vec2(clamp(x, 0.02, 0.98), 0.5)).r; }

/** A ball under the page: pushes the pattern out from its middle. Returns how deep the point is inside it. */
float ball(inout vec2 q, vec2 c, float r, float k, inout float light) {
  vec2 v = (q - c) / r;
  float d = length(v);
  if (d >= 1.0) return 0.0;
  float flat_ = d < 0.001 ? 0.6366 : asin(d) / d * 0.6366;
  q = c + (q - c) * pow(flat_, 1.0 + 1.9 * k);
  float z = sqrt(1.0 - d * d);
  light = max(light, smoothstep(0.35, 1.0, dot(vec3(v, z), normalize(vec3(-0.45, 0.6, 0.7)))));
  return z;
}
/** How much ink is laid down here: thins out towards the top so words stay readable. */
float weight(float y) { return mix(1.0, smoothstep(0.70, 0.18, y), uFade); }

vec4 spheres(vec2 p, vec2 uv, float px) {
  vec2 q = p;
  float light = 0.0;
  float wide = uSize.x / uUnit;
  float low = (uSize.y / uUnit - 1.0) * 0.14;
  float big = ball(q, vec2(wide * 0.23, -low - 0.10 + 0.02 * sin(uTime * 0.5)), 0.43, uBass, light);
  float small = ball(q, vec2(-wide * 0.27, -low - 0.24 + 0.02 * cos(uTime * 0.4)), 0.25, uMid, light);
  ball(q, uPointer, 0.17, 0.35, light);
  const float CELLS = 17.0;
  vec2 g = q * CELLS;
  vec2 cell = fract(g) - 0.5;
  vec2 id = floor(g);
  float beat = band(0.5 + 0.5 * sin(id.x * 0.37 + id.y * 0.21));
  float r = (0.33 + 0.13 * beat) * weight(uv.y);
  // Dots turn into tiles where the ball is nearest.
  vec2 a = abs(cell);
  float shape = mix(length(cell), max(a.x, a.y) * 1.05, max(big, small) * 0.75);
  float soft = clamp(length(fwidth(g)) * 0.55, px * CELLS * 0.7, 0.3);
  float ink = smoothstep(r + soft, r - soft, shape) * step(0.02, r);
  vec3 tone = mix(uInk, mix(uPop, uLight, light), smoothstep(0.1, 0.9, light) * step(0.01, max(big, small) + light));
  return vec4(tone, ink);
}
vec4 spiral(vec2 p, vec2 uv, float px) {
  p.x -= uSize.x / uUnit * 0.16 * uFade;
  p.y += (uSize.y / uUnit * 0.14) * uFade;
  float r = length(p);
  float around = atan(p.y, p.x) / TAU;
  const float RINGS = 5.2;
  const float PIECES = 22.0;
  float u = log(max(r, 0.002)) * RINGS - uTravel;
  float ring = floor(u);
  float side = mod(ring, 2.0) * 2.0 - 1.0;
  float loud = band(fract(ring * 0.381));
  // Closed rings of slanted pieces. The slant alone makes them read as one spiral.
  float v = around * PIECES + (fract(u) - 0.5) * 1.05 + side * 0.25 + side * loud * 0.45;
  float s = abs(fract(v) - 0.5) * 2.0;
  float soft = clamp(PIECES / TAU / max(r, 0.01) * px * 2.2, 0.0, 0.5);
  float duty = 0.5 * weight(uv.y);
  float ink = smoothstep(1.0 - duty - soft, 1.0 - duty + soft, s) * step(0.02, duty);
  float cord = abs(fract(u) - 0.5);
  float softU = RINGS / max(r, 0.01) * px * 1.5;
  ink *= smoothstep(0.5, 0.5 - softU - 0.03, cord);
  ink = mix(ink, 1.0, smoothstep(0.045, 0.04, r));
  vec3 tone = mix(uInk, uLight, step(0.75, fract(ring * 0.25)));
  return vec4(tone, ink);
}
vec4 waves(vec2 p, vec2 uv, float px) {
  const float LINES = 34.0;
  float across = abs(uv.x - 0.5) * 2.0;
  float height = 0.0;
  for (int i = 0; i < 4; i++) {
    float f = float(i);
    float at = 0.5 + 0.36 * sin(f * 2.4 + uTime * 0.07 * (1.0 + f * 0.3));
    float reach = 0.09 + 0.035 * f;
    vec2 d = vec2((uv.x - at) / reach, (uv.y - (0.16 + 0.16 * f)) / 0.2);
    height += (0.05 + 0.17 * band(0.08 + f * 0.22)) * exp(-dot(d, d));
  }
  height += 0.012 * sin(p.x * 7.0 + sin(p.y * 5.0 + uTime * 0.4) * 1.6 + uTime * 0.5) * (0.6 + 1.6 * uBass);
  height += 0.05 * band(across) * smoothstep(0.9, 0.1, uv.y);
  float line = (p.y - height) * LINES;
  float s = abs(fract(line) - 0.5) * 2.0;
  float soft = clamp(fwidth(line) * 1.1, 0.0, 0.6);
  float duty = 0.5 * weight(uv.y);
  float ink = smoothstep(1.0 - duty - soft, 1.0 - duty + soft, s) * step(0.02, duty);
  // The crests catch the light.
  vec3 tone = mix(uInk, uLight, smoothstep(0.09, 0.17, height));
  return vec4(tone, ink);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 p = (gl_FragCoord.xy - 0.5 * uSize) / uUnit;
  float px = 1.0 / uUnit;
  vec4 ink = uLook < 0.5 ? spheres(p, uv, px) : uLook < 1.5 ? spiral(p, uv, px) : waves(p, uv, px);
  gl_FragColor = vec4(ink.rgb * ink.a, ink.a);
}`
