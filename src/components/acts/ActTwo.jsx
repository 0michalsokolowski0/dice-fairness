import { useState, useEffect, useCallback } from 'react'
import { useDice } from '../../context/DiceContext'
import { DieVisual } from '../dice/DieVisual'
import { ActTwoCurves } from './ActTwoCurves'
import { RollSummary } from '../layout/RollSummary'
import { betaMode } from './betaMath'

const FAIR_P = 1 / 6

function getMilestoneMessage(totalRolls, alphas) {
  const sumAlphas = alphas.reduce((a, b) => a + b, 0)
  if (totalRolls === 10) {
    return "Notice the curves narrowing — we're becoming more certain about each face. But with 10 rolls, they're still quite wide."
  }
  if (totalRolls === 25) {
    const maxIdx = alphas.indexOf(Math.max(...alphas)) - 1
    const faceLabel = maxIdx >= 0 ? `Face ${maxIdx + 1}` : 'one face'
    return `After 25 rolls, ${faceLabel} is pulling ahead. The peak is shifting away from fair (0.167).`
  }
  if (totalRolls === 50) {
    const modes = alphas.map((a, i) => {
      const b = sumAlphas - a
      return { face: i + 1, mode: betaMode(a, b) }
    }).filter(d => d.mode !== null)
    const mostBiased = modes.reduce((best, d) =>
      Math.abs(d.mode - FAIR_P) > Math.abs(best.mode - FAIR_P) ? d : best
    , modes[0])
    return mostBiased
      ? `After 50 rolls, Face ${mostBiased.face} looks most biased — its peak is near ${mostBiased.mode.toFixed(3)} vs. the fair ${FAIR_P.toFixed(3)}.`
      : "50 rolls: our estimates are getting sharper."
  }
  return null
}

export function ActTwo() {
  const { rollDie, resetSignal } = useDice()
  const [alphas, setAlphas] = useState([1, 1, 1, 1, 1, 1])
  const [counts, setCounts] = useState([0, 0, 0, 0, 0, 0])
  const [totalRolls, setTotalRolls] = useState(0)
  const [lastRoll, setLastRoll] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const [milestoneMsg, setMilestoneMsg] = useState(null)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    setAlphas([1, 1, 1, 1, 1, 1])
    setCounts([0, 0, 0, 0, 0, 0])
    setTotalRolls(0)
    setLastRoll(1)
    setIsAnimating(false)
    setMilestoneMsg(null)
    setIsBusy(false)
  }, [resetSignal])

  const doRoll = useCallback(() => {
    const result = rollDie()
    const faceIdx = result - 1
    setLastRoll(result)
    setAlphas(prev => {
      const next = [...prev]
      next[faceIdx]++
      return next
    })
    setCounts(prev => {
      const next = [...prev]
      next[faceIdx]++
      return next
    })
    setTotalRolls(t => t + 1)
  }, [rollDie])

  // Milestone messages triggered by totalRolls changes
  useEffect(() => {
    if (totalRolls === 0) return
    const msg = getMilestoneMessage(totalRolls, alphas)
    if (msg) setMilestoneMsg(msg)
  }, [totalRolls]) // eslint-disable-line

  const rollBatch = useCallback((batchSize) => {
    setIsBusy(true)

    if (batchSize === 1) {
      setIsAnimating(true)
      doRoll()
      setTimeout(() => {
        setIsAnimating(false)
        setIsBusy(false)
      }, 450)
      return
    }

    let i = 0
    const step = () => {
      if (i >= batchSize) { setIsBusy(false); return }
      setIsAnimating(true)
      doRoll()
      i++
      setTimeout(() => {
        setIsAnimating(false)
        setTimeout(step, batchSize > 50 ? 10 : 80)
      }, batchSize > 50 ? 20 : 120)
    }
    step()
  }, [doRoll])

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

  const disabled = isBusy

  const btnStyle = (accent) => ({
    padding: 'var(--space-3) var(--space-8)',
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    borderRadius: 8,
    letterSpacing: '0.02em',
    border: accent ? 'none' : '1px solid var(--color-border)',
    background: accent ? 'var(--color-text)' : 'var(--color-surface)',
    color: accent ? 'var(--color-bg)' : 'var(--color-text)',
    boxShadow: accent ? 'var(--shadow-sm)' : 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'all var(--transition-fast)',
  })

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-6)' }}>

        {/* Die */}
        <div style={{ perspective: 400 }}>
          <DieVisual value={lastRoll} isRolling={isAnimating} size={90} />
        </div>

        {/* Roll buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', justifyContent: 'center' }}
             className="roll-button-sticky">
          <button onClick={() => rollBatch(1)} disabled={disabled} style={btnStyle(true)}>
            Roll 1x
          </button>
          <button onClick={() => rollBatch(10)} disabled={disabled} style={btnStyle(false)}>
            Roll 10x
          </button>
          <button onClick={() => rollBatch(100)} disabled={disabled} style={btnStyle(false)}>
            Roll 100x
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex',
          gap: 'var(--space-6)',
          fontSize: 'var(--text-sm)',
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-text-muted)',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}>
          <span>Rolls: <strong>{totalRolls}</strong></span>
          {mostBiasedFace && (
            <span>
              Most biased: <strong style={{ color: `hsl(${(mostBiasedFace.face - 1) * 60}, 60%, 50%)` }}>
                Face {mostBiasedFace.face}
              </strong>
            </span>
          )}
          <span>Fair: <strong style={{ color: 'var(--color-accent-3)' }}>{FAIR_P.toFixed(3)}</strong></span>
        </div>

        {/* Roll summary */}
        <RollSummary counts={counts} totalRolls={totalRolls} />

        {/* D3 multi-curve */}
        <div style={{ width: '100%' }}>
          <ActTwoCurves alphas={alphas} />
        </div>

        {/* Milestone message */}
        {milestoneMsg && (
          <div className="slide-in" style={{
            width: '100%',
            padding: 'var(--space-3) var(--space-4)',
            background: 'rgba(41,128,185,0.08)',
            border: '1px solid rgba(41,128,185,0.25)',
            borderRadius: 8,
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text)',
            fontFamily: 'var(--font-serif)',
            lineHeight: 1.6,
          }}>
            {milestoneMsg}
          </div>
        )}

        {/* Interpretation */}
        {totalRolls >= 20 && mostBiasedFace && (
          <div style={{
            width: '100%',
            padding: 'var(--space-4)',
            background: Math.abs(mostBiasedFace.mode - FAIR_P) > 0.05 ? '#FFF5F5' : '#F0FFF4',
            border: `1px solid ${Math.abs(mostBiasedFace.mode - FAIR_P) > 0.05 ? '#C0392B' : '#27AE60'}`,
            borderRadius: 8,
            fontSize: 'var(--text-sm)',
            lineHeight: 1.6,
            fontFamily: 'var(--font-serif)',
          }}>
            {Math.abs(mostBiasedFace.mode - FAIR_P) > 0.05
              ? `Face ${mostBiasedFace.face}'s curve peak (${mostBiasedFace.mode.toFixed(3)}) is noticeably away from fair (${FAIR_P.toFixed(3)}). Bayesian evidence suggests this die is biased toward Face ${mostBiasedFace.face}.`
              : `The most deviant face (Face ${mostBiasedFace.face}) has its peak at ${mostBiasedFace.mode.toFixed(3)} — close to fair (${FAIR_P.toFixed(3)}). Not much evidence of bias yet.`
            }
          </div>
        )}

      </div>
    </div>
  )
}
