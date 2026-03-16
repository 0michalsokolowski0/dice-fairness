/**
 * Regularized upper incomplete gamma function P(a, x)
 * using series expansion. Converges well for x < a+1.
 * For chi-square with k degrees of freedom: a = k/2, x = chi2/2
 * p-value = 1 - P(k/2, chi2/2)  i.e. the upper tail
 */
function lnGamma(z) {
  // Lanczos approximation
  const g = 7
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7
  ]
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z)
  }
  z -= 1
  let x = p[0]
  for (let i = 1; i < g + 2; i++) x += p[i] / (z + i)
  const t = z + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

function gammaSeries(a, x) {
  // Series expansion of the regularized lower incomplete gamma P(a,x)
  if (x === 0) return 0
  let term = 1 / a
  let sum = term
  for (let n = 1; n <= 200; n++) {
    term *= x / (a + n)
    sum += term
    if (Math.abs(term) < sum * 1e-12) break
  }
  return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a))
}

function gammaCF(a, x) {
  // Continued fraction for upper incomplete gamma (Lentz's method)
  const FPMIN = 1e-300
  let b = x + 1 - a
  let c = 1 / FPMIN
  let d = 1 / b
  let h = d
  for (let i = 1; i <= 200; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = b + an / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-12) break
  }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h
}

/**
 * Returns the p-value for a chi-square statistic with dof degrees of freedom.
 * p-value = P(chi2 > observed) = upper tail probability
 */
export function pFromChiSquare(chiSquare, dof) {
  if (chiSquare <= 0) return 1
  const a = dof / 2
  const x = chiSquare / 2
  if (x < a + 1) {
    return 1 - gammaSeries(a, x)
  } else {
    return gammaCF(a, x)
  }
}
