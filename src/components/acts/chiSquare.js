import { pFromChiSquare } from '../../utils/pFromChiSquare'

/**
 * Compute chi-square statistic and p-value for a 6-sided die.
 * counts: array of 6 observed counts
 * Returns { chiSquare, pValue, expected }
 */
export function computeChiSquare(counts) {
  const total = counts.reduce((a, b) => a + b, 0)
  if (total === 0) return { chiSquare: 0, pValue: 1, expected: 0 }

  const expected = total / 6
  const chiSquare = counts.reduce((sum, obs) => {
    return sum + (obs - expected) ** 2 / expected
  }, 0)

  const pValue = pFromChiSquare(chiSquare, 5) // 5 degrees of freedom for 6-sided die

  return { chiSquare, pValue, expected }
}
