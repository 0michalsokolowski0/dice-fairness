/**
 * Stirling-series log-gamma (fast, accurate for a >= 0.5)
 */
function lnGamma(z) {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z)
  }
  z -= 1
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ]
  let x = p[0]
  for (let i = 1; i < 9; i++) x += p[i] / (z + i)
  const t = z + 7.5
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x)
}

/**
 * Beta PDF: f(x; a, b) = x^(a-1) * (1-x)^(b-1) / B(a,b)
 * Computed in log space for numerical stability.
 */
export function betaPDF(x, a, b) {
  if (x <= 0 || x >= 1) return 0
  const logB = lnGamma(a) + lnGamma(b) - lnGamma(a + b)
  const logVal = (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - logB
  return Math.exp(logVal)
}

/**
 * Generate n evenly-spaced [x, y] points for the Beta(a,b) PDF
 * from x = 0.001 to 0.999, avoiding boundary singularities.
 */
export function generateCurvePoints(a, b, n = 200) {
  const points = []
  for (let i = 0; i < n; i++) {
    const x = 0.001 + (0.998 * i) / (n - 1)
    const y = betaPDF(x, a, b)
    points.push({ x, y })
  }
  return points
}

/**
 * Find the mode of Beta(a, b). Returns null if a <= 1 or b <= 1.
 */
export function betaMode(a, b) {
  if (a > 1 && b > 1) return (a - 1) / (a + b - 2)
  return null
}

/**
 * Regularized incomplete beta function I_x(a, b) via continued fraction (Lentz method).
 * Used internally by betaQuantile.
 */
function regularizedIncompleteBeta(x, a, b) {
  if (x <= 0) return 0
  if (x >= 1) return 1

  // Use continued fraction expansion; swap if x > (a+1)/(a+b+2) for convergence
  if (x > (a + 1) / (a + b + 2)) {
    return 1 - regularizedIncompleteBeta(1 - x, b, a)
  }

  const logBeta = lnGamma(a) + lnGamma(b) - lnGamma(a + b)
  const front = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - logBeta) / a

  // Lentz continued fraction
  let f = 1, C = 1, D = 1 - (a + b) * x / (a + 1)
  if (Math.abs(D) < 1e-30) D = 1e-30
  D = 1 / D
  f = D

  for (let m = 1; m <= 200; m++) {
    // Even step
    let num = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m))
    D = 1 + num * D
    if (Math.abs(D) < 1e-30) D = 1e-30
    C = 1 + num / C
    if (Math.abs(C) < 1e-30) C = 1e-30
    D = 1 / D
    f *= C * D

    // Odd step
    num = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))
    D = 1 + num * D
    if (Math.abs(D) < 1e-30) D = 1e-30
    C = 1 + num / C
    if (Math.abs(C) < 1e-30) C = 1e-30
    D = 1 / D
    const delta = C * D
    f *= delta
    if (Math.abs(delta - 1) < 1e-10) break
  }

  return front * f
}

/**
 * Inverse CDF (quantile function) of Beta(a, b) via bisection.
 * Returns x such that I_x(a,b) = p.
 */
export function betaQuantile(a, b, p) {
  if (p <= 0) return 0
  if (p >= 1) return 1

  // Initial guess using mean
  let lo = 0, hi = 1, mid = a / (a + b)
  for (let i = 0; i < 100; i++) {
    mid = (lo + hi) / 2
    const v = regularizedIncompleteBeta(mid, a, b)
    if (Math.abs(v - p) < 1e-8) break
    if (v < p) lo = mid
    else hi = mid
  }
  return mid
}
