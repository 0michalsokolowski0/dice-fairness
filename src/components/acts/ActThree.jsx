import { useState, useEffect, useCallback, useMemo } from 'react'
import { useDice } from '../../context/DiceContext'
import { DieVisual } from '../dice/DieVisual'
import { ActThreeMiniChart } from './ActThreeChart'
import { RollSummary } from '../layout/RollSummary'
import { computeStepSizes } from './sprtMath'

const BOUNDARY = 4

// Fixed 36 alternatives: every 0.01 from 0.05 to 0.40 inclusive
function buildAlternatives() {
  const alts = []
  for (let p = 0.05; p <= 0.401; p += 0.01) {
    alts.push(+p.toFixed(2))
  }
  return alts  // 36 values
}

const ALTERNATIVES = buildAlternatives()
const NUM_ALTS = ALTERNATIVES.length

function initWalks() {
  // walks[faceIdx][altIdx] = array of cumulative log-likelihood values
  return Array.from({ length: 6 }, () =>
    Array.from({ length: NUM_ALTS }, () => [0])
  )
}

export function ActThree() {
  const { rollDie, resetSignal } = useDice()
  const alternatives = ALTERNATIVES

  const [walks, setWalks] = useState(() => initWalks())
  // results[faceIdx][altIdx] = 'biased' | 'rejected' | undefined
  const [results, setResults] = useState(() => Array.from({ length: 6 }, () => ({})))
  const [counts, setCounts] = useState([0, 0, 0, 0, 0, 0])
  const [totalRolls, setTotalRolls] = useState(0)
  const [lastRoll, setLastRoll] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isBusy, setIsBusy] = useState(false)

  // Precompute step sizes for all alternatives
  const stepSizes = useMemo(
    () => alternatives.map(pAlt => computeStepSizes(pAlt)),
    [alternatives]
  )

  useEffect(() => {
    setWalks(initWalks())
    setResults(Array.from({ length: 6 }, () => ({})))
    setCounts([0, 0, 0, 0, 0, 0])
    setTotalRolls(0)
    setLastRoll(1)
    setIsAnimating(false)
    setIsBusy(false)
  }, [resetSignal]) // eslint-disable-line

  const performRoll = useCallback(() => {
    const result = rollDie()
    setLastRoll(result)
    setIsAnimating(true)
    setTimeout(() => setIsAnimating(false), 180)

    setCounts(prev => {
      const next = [...prev]
      next[result - 1]++
      return next
    })

    setTotalRolls(t => t + 1)

    setWalks(prevWalks => {
      const newWalks = prevWalks.map((faceWalks, faceIdx) =>
        faceWalks.map((walk, altIdx) => {
          const last = walk[walk.length - 1]
          if (last >= BOUNDARY || last <= -BOUNDARY) return walk
          const isHit = (result === faceIdx + 1)
          const { stepUp, stepDown } = stepSizes[altIdx]
          const step = isHit ? stepUp : stepDown
          return [...walk, last + step]
        })
      )
      return newWalks
    })
  }, [rollDie, stepSizes])

  // Update results whenever walks change — avoids nesting setState inside setState
  useEffect(() => {
    if (walks.every(fw => fw.every(w => w.length === 1))) return // initial state
    setResults(prev => {
      const updated = prev.map((faceResult, faceIdx) => {
        const newFaceResult = { ...faceResult }
        walks[faceIdx].forEach((walk, altIdx) => {
          if (altIdx in newFaceResult) return
          const last = walk[walk.length - 1]
          if (last >= BOUNDARY) newFaceResult[altIdx] = 'biased'
          else if (last <= -BOUNDARY) newFaceResult[altIdx] = 'rejected'
        })
        return newFaceResult
      })
      return updated
    })
  }, [walks]) // eslint-disable-line

  const rollBatch = useCallback((batchSize) => {
    setIsBusy(true)

    if (batchSize === 1) {
      performRoll()
      setTimeout(() => setIsBusy(false), 220)
      return
    }

    let i = 0
    const step = () => {
      if (i >= batchSize) { setIsBusy(false); return }
      performRoll()
      i++
      setTimeout(step, batchSize > 50 ? 10 : 80)
    }
    step()
  }, [performRoll])

  // A face is "biased" if any alternative crossed +4
  // A face is "fair" if ALL alternatives crossed -4 (rejected)
  // Otherwise "undecided"
  const faceSummaries = results.map((faceResult, faceIdx) => {
    const numDecided = Object.keys(faceResult).length
    const hasBiased = Object.values(faceResult).some(v => v === 'biased')
    const allRejected = numDecided === alternatives.length &&
      Object.values(faceResult).every(v => v === 'rejected')
    const verdict = hasBiased ? 'biased' : allRejected ? 'fair' : 'undecided'
    return { faceIdx, verdict, numDecided }
  })

  const allDone = faceSummaries.every(s => s.verdict !== 'undecided')
  const disabled = isBusy || allDone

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
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-muted)',
          fontFamily: 'var(--font-mono)',
          display: 'flex',
          gap: 'var(--space-6)',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}>
          <span>Rolls: <strong>{totalRolls}</strong></span>
          <span>Decided: <strong>{faceSummaries.filter(s => s.verdict !== 'undecided').length} / 6</strong></span>
        </div>

        {/* Roll summary */}
        <RollSummary counts={counts} totalRolls={totalRolls} />

        {/* 6 mini-charts stacked vertically */}
        {totalRolls > 0 && (
          <div style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)',
          }}>
            {/* How to read explanation */}
            <div style={{
              fontSize: 'var(--text-sm)',
              fontFamily: 'var(--font-serif)',
              color: 'var(--color-text-muted)',
              lineHeight: 1.7,
              padding: 'var(--space-3) var(--space-4)',
              background: 'var(--color-surface-2)',
              borderRadius: 8,
              borderLeft: '3px solid var(--color-border)',
            }}>
              <strong style={{ color: 'var(--color-text)' }}>How to read these charts:</strong> Each face gets its own chart. The colored lines represent different hypotheses about that face's true probability — from P = 0.05 (appears rarely) to P = 0.40 (appears very often). Each line is a tug-of-war: every roll pulls it up (if you rolled that face) or down (if you didn't).
              <br /><br />
              When a line crosses the <span style={{ color: 'rgba(192,57,43,0.9)' }}>upper red boundary</span>, the evidence strongly supports that probability. When it crosses the <span style={{ color: 'rgba(39,174,96,0.9)' }}>lower green boundary</span>, that probability is ruled out. The line that crosses the upper boundary first is the best estimate of that face's true probability.
              <br /><br />
              For a fair face (P = 1/6 ≈ 0.167), alternatives far from 1/6 get rejected quickly. For a biased face, the alternative closest to its true probability gets accepted.
            </div>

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
        )}

        {/* Result summary */}
        {allDone && (
          <div style={{
            width: '100%',
            padding: 'var(--space-4)',
            background: '#FFF5F5',
            border: '2px solid var(--color-accent)',
            borderRadius: 10,
            textAlign: 'center',
            fontFamily: 'var(--font-serif)',
            lineHeight: 1.7,
          }}>
            <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)', marginBottom: 'var(--space-2)' }}>
              All 6 faces decided in {totalRolls} rolls
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
              SPRT evaluated each face independently — stopping as soon as there was enough evidence for each. That's the power of sequential testing.
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
