const P_NULL = 1 / 6  // fair die

export const DEFAULT_ALTERNATIVES = [0.05, 0.10, 0.20, 0.30, 0.40]

/**
 * For a given alternative hypothesis pAlt (P(face) = pAlt),
 * return the log-likelihood step for a hit (rolling that face) and for a miss.
 */
export function computeStepSizes(pAlt) {
  const stepUp = Math.log(pAlt / P_NULL)
  const stepDown = Math.log((1 - pAlt) / (1 - P_NULL))
  return { stepUp, stepDown }
}

/**
 * Return the color for a given face index (0-5).
 * Uses hsl(i * 60, 60%, 50%) so each face gets a distinct hue.
 */
export function faceColor(faceIdx) {
  return `hsl(${faceIdx * 60}, 60%, 50%)`
}
