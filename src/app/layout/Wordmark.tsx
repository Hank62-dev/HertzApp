/** Letters that swell and narrow like one cycle of a wave. */
const LETTERS = [['H', 150], ['e', 90], ['r', 55], ['t', 85], ['z', 150]] as const
export function Wordmark() {
  return <span className="wide block text-4xl font-black">{LETTERS.map(([letter, wide]) => <span key={letter} style={{ fontStretch: `${wide}%` }}>{letter}</span>)}</span>
}
