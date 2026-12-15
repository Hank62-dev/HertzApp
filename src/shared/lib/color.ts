/** sRGB components from 0 to 1 for an OKLCH color. WebGL does not read CSS colors like this one. */
export function oklch(l: number, c: number, hue: number): [number, number, number] {
  const a = c * Math.cos((hue * Math.PI) / 180)
  const b = c * Math.sin((hue * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  const gamma = (v: number) => Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055))
  return [gamma(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S), gamma(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S), gamma(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S)]
}

const BUCKETS = 24
/** The strongest hue in a set of RGBA pixels, in OKLCH degrees. Null for a grey picture. */
export function dominantHue(pixels: Uint8ClampedArray): number | null {
  const weights = new Float64Array(BUCKETS)
  const linear = (v: number) => (v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4)
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [linear(pixels[i]!), linear(pixels[i + 1]!), linear(pixels[i + 2]!)]
    const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    const x = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S
    const y = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S
    const chroma = Math.hypot(x, y)
    if (chroma < 0.04) continue
    const hue = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
    weights[Math.floor((hue / 360) * BUCKETS)]! += chroma
  }
  const best = weights.indexOf(Math.max(...weights))
  return weights[best] === 0 ? null : ((best + 0.5) * 360) / BUCKETS
}
