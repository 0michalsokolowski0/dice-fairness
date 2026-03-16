import { useMemo } from 'react'
import { ActOneChart } from './ActOneChart'
import { PValueDisplay } from '../shared/PValueDisplay'
import { ActTwoCurves } from './ActTwoCurves'
import { ActThreeMiniChart } from './ActThreeChart'
import { computeChiSquare } from './chiSquare'
import { computeStepSizes, faceColor } from './sprtMath'
import { betaMode } from './betaMath'

const FAIR_P = 1 / 6
const BOUNDARY = 4

// Fixed 36 alternatives matching ActThree: every 0.01 from 0.05 to 0.40
const ALTERNATIVES = (() => {
  const alts = []
  for (let p = 0.05; p <= 0.401; p += 0.01) alts.push(+p.toFixed(2))
  return alts
})()

function buildWalksFromRolls(rolls) {
  const alts = ALTERNATIVES
  const steps = alts.map(pAlt => computeStepSizes(pAlt))
  const walks = Array.from({ length: 6 }, () =>
    Array.from({ length: alts.length }, () => [0])
  )
  const results = Array.from({ length: 6 }, () => ({}))

  for (const roll of rolls) {
    for (let faceIdx = 0; faceIdx < 6; faceIdx++) {
      for (let altIdx = 0; altIdx < alts.length; altIdx++) {
        if (altIdx in results[faceIdx]) continue
        const walk = walks[faceIdx][altIdx]
        const last = walk[walk.length - 1]
        if (last >= BOUNDARY || last <= -BOUNDARY) continue
        const isHit = (roll === faceIdx + 1)
        const step = isHit ? steps[altIdx].stepUp : steps[altIdx].stepDown
        walk.push(last + step)
      }
    }
    for (let faceIdx = 0; faceIdx < 6; faceIdx++) {
      for (let altIdx = 0; altIdx < alts.length; altIdx++) {
        if (altIdx in results[faceIdx]) continue
        const walk = walks[faceIdx][altIdx]
        const last = walk[walk.length - 1]
        if (last >= BOUNDARY) results[faceIdx][altIdx] = 'biased'
        else if (last <= -BOUNDARY) results[faceIdx][altIdx] = 'rejected'
      }
    }
  }

  return { walks, results, alternatives: alts }
}

function Panel({ title, children }) {
  return (
    <div style={{
      flex: '1 1 280px',
      minWidth: 0,
      padding: 'var(--space-4)',
      border: '1px solid var(--color-border)',
      borderRadius: 10,
      background: 'var(--color-surface)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)',
    }}>
      <div style={{
        fontWeight: 700,
        fontSize: 'var(--text-base)',
        fontFamily: 'var(--font-serif)',
        paddingBottom: 'var(--space-2)',
        borderBottom: '1px solid var(--color-border)',
      }}>
        {title}
      </div>
      {children}
    </div>
  )
}

export function ActFourResults({ counts, rolls, totalRolls }) {
  const { chiSquare, pValue } = useMemo(() => computeChiSquare(counts), [counts])

  const alphas = useMemo(() => counts.map(c => 1 + c), [counts])

  const { walks, results, alternatives } = useMemo(
    () => buildWalksFromRolls(rolls),
    [rolls]
  )

  const faceSummaries = results.map((faceResult, faceIdx) => {
    const numDecided = Object.keys(faceResult).length
    const hasBiased = Object.values(faceResult).some(v => v === 'biased')
    const allRejected = numDecided === ALTERNATIVES.length &&
      Object.values(faceResult).every(v => v === 'rejected')
    const verdict = hasBiased ? 'biased' : allRejected ? 'fair' : 'undecided'
    return { faceIdx, verdict }
  })

  const sumAlphas = alphas.reduce((a, b) => a + b, 0)
  const faceModes = alphas.map((a, i) => {
    const b = sumAlphas - a
    return { face: i + 1, mode: betaMode(a, b) }
  }).filter(d => d.mode !== null)
  const mostBiasedFace = faceModes.length > 0
    ? faceModes.reduce((best, d) =>
        Math.abs(d.mode - FAIR_P) > Math.abs(best.mode - FAIR_P) ? d : best
      , faceModes[0])
    : null

  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 'var(--space-4)',
      alignItems: 'flex-start',
    }}>

      {/* Chi-Square panel */}
      <Panel title="Chi-Square Test">
        <ActOneChart counts={counts} totalRolls={totalRolls} />
        <div style={{
          fontSize: 'var(--text-xs)',
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-text-muted)',
          padding: 'var(--space-2) var(--space-3)',
          background: 'var(--color-surface-2)',
          borderRadius: 6,
        }}>
          χ² = {chiSquare.toFixed(3)} &nbsp;|&nbsp; df = 5
        </div>
        <PValueDisplay pValue={pValue} totalRolls={totalRolls} />
      </Panel>

      {/* Bayesian panel */}
      <Panel title="Bayesian (Beta Distributions)">
        <ActTwoCurves alphas={alphas} />
        {mostBiasedFace && (
          <div style={{
            fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-serif)',
            lineHeight: 1.6,
            padding: 'var(--space-3)',
            background: Math.abs(mostBiasedFace.mode - FAIR_P) > 0.05 ? '#FFF5F5' : '#F0FFF4',
            border: `1px solid ${Math.abs(mostBiasedFace.mode - FAIR_P) > 0.05 ? '#C0392B' : '#27AE60'}`,
            borderRadius: 8,
          }}>
            {Math.abs(mostBiasedFace.mode - FAIR_P) > 0.05
              ? `Face ${mostBiasedFace.face}'s curve peak (${mostBiasedFace.mode.toFixed(3)}) is noticeably away from fair (${FAIR_P.toFixed(3)}). Bayesian evidence suggests this die may be biased toward Face ${mostBiasedFace.face}.`
              : `The most deviant face (Face ${mostBiasedFace.face}) has its peak at ${mostBiasedFace.mode.toFixed(3)} — close to fair (${FAIR_P.toFixed(3)}). Not much evidence of bias yet.`
            }
          </div>
        )}
      </Panel>

      {/* SPRT panel */}
      <Panel title="SPRT (Sequential Test)">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {Array.from({ length: 6 }, (_, faceIdx) => (
            <ActThreeMiniChart
              key={faceIdx}
              faceIdx={faceIdx}
              walks={walks[faceIdx]}
              alternatives={alternatives}
              results={results[faceIdx]}
              verdict={faceSummaries[faceIdx].verdict}
            />
          ))}
        </div>
      </Panel>

    </div>
  )
}
