/**
 * Generate a random biased die probability vector.
 * Exactly 4 faces are fair (P = 1/6). Two faces are biased:
 * one over-represented (+δ), one under-represented (−δ),
 * where δ is uniformly random in [0.04, 0.10].
 * The total always sums to exactly 1.
 */
export function generateBias() {
  const FAIR = 1 / 6
  // Pick δ in [0.04, 0.10]
  const delta = 0.04 + Math.random() * 0.06

  // Pick 2 distinct face indices to bias
  const indices = Array.from({ length: 6 }, (_, i) => i)
  // shuffle and take first 2
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]]
  }
  const [overIdx, underIdx] = indices

  const probs = Array(6).fill(FAIR)
  probs[overIdx] = FAIR + delta
  probs[underIdx] = FAIR - delta

  return probs
}
