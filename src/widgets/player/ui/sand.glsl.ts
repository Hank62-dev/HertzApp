/** Every grain starts at a random spot and takes a few Newton steps to the nearest line where the plate stays still. */
export const sandVertex = /* glsl */ `
attribute float seed;
uniform vec3 uFrom, uTo;
uniform float uBlend, uLevel, uTime, uSize;
varying float vLift, vSeed;
const float PI = 3.14159265;

float wave(vec2 p, vec3 f) {
  vec2 q = (p * 0.5 + 0.5) * PI;
  return cos(f.x * q.x) * cos(f.y * q.y) + f.z * cos(f.y * q.x) * cos(f.x * q.y);
}
vec2 slope(vec2 p, vec3 f) {
  vec2 q = (p * 0.5 + 0.5) * PI;
  return 0.5 * PI * vec2(
    -f.x * sin(f.x * q.x) * cos(f.y * q.y) - f.z * f.y * sin(f.y * q.x) * cos(f.x * q.y),
    -f.y * cos(f.x * q.x) * sin(f.y * q.y) - f.z * f.x * cos(f.y * q.x) * sin(f.x * q.y));
}
vec2 settle(vec2 p, vec3 f) {
  for (int i = 0; i < 6; i++) {
    vec2 g = slope(p, f);
    vec2 move = wave(p, f) * g / (dot(g, g) + 0.35);
    p = clamp(p - clamp(move, -0.09, 0.09), -0.985, 0.985);
  }
  return p;
}
void main() {
  float blend = smoothstep(seed * 0.45, 0.55 + seed * 0.45, uBlend);
  vec2 rest = position.xz;
  vec2 spot = mix(settle(rest, uFrom), settle(rest, uTo), blend);
  // Grains spread a little, and more when it is loud.
  vec2 jitter = vec2(fract(seed * 91.7), fract(seed * 57.3)) - 0.5;
  spot = clamp(spot + jitter * (0.022 + 0.05 * uLevel * uLevel), -0.99, 0.99);
  float travel = sin(blend * PI) * length(settle(rest, uFrom) - settle(rest, uTo));
  float hop = abs(sin(uTime * (9.0 + seed * 7.0) + seed * 40.0)) * uLevel * (0.03 + 0.10 * pow(fract(seed * 13.7), 6.0));
  float lift = 0.012 + hop + travel * 0.45 * fract(seed * 7.1);
  vLift = lift; vSeed = seed;
  vec4 view = modelViewMatrix * vec4(spot.x, lift, spot.y, 1.0);
  gl_Position = projectionMatrix * view;
  gl_PointSize = uSize * (0.6 + 0.8 * fract(seed * 31.1)) / -view.z;
}`
export const sandFragment = /* glsl */ `
uniform vec3 uSand;
varying float vLift, vSeed;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  if (dot(p, p) > 0.25) discard;
  float shade = 0.78 + 0.22 * fract(vSeed * 17.9) - 0.35 * max(0.0, p.y);
  gl_FragColor = vec4(min(uSand * shade + vLift * 0.9, 1.0), 1.0);
}`
