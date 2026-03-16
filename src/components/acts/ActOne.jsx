import { useState, useEffect, useCallback } from 'react'
import { useDice } from '../../context/DiceContext'
import { DieVisual } from '../dice/DieVisual'
import { ProgressBar } from '../shared/ProgressBar'
import { PValueDisplay } from '../shared/PValueDisplay'
import { ActOneChart } from './ActOneChart'
import { ActOnePValueChart } from './ActOnePValueChart'
import { RollSummary } from '../layout/RollSummary'
import { computeChiSquare } from './chiSquare'

const INITIAL_TARGET = 60
const MAX_ROLLS = 300

export function ActOne() {
  const { rollDie, resetSignal } = useDice()
  const [counts, setCounts] = useState([0,0,0,0,0,0])
  const [totalRolls, setTotalRolls] = useState(0)
  const [lastRoll, setLastRoll] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const [pValueHistory, setPValueHistory] = useState([])
  const [isBusy, setIsBusy] = useState(false)

  useEffect(() => {
    setCounts([0,0,0,0,0,0])
    setTotalRolls(0)
    setLastRoll(1)
    setIsAnimating(false)
    setPValueHistory([])
    setIsBusy(false)
  }, [resetSignal])

  const doRoll = useCallback(() => {
    const result = rollDie()
    setLastRoll(result)
    setCounts(c => {
      const next = [...c]
      next[result - 1]++
      return next
    })
    setTotalRolls(t => t + 1)
    return result
  }, [rollDie])

  // Update p-value history when counts change, avoiding nested setState
  useEffect(() => {
    const total = counts.reduce((a, b) => a + b, 0)
    if (total < 10) return
    const { pValue } = computeChiSquare(counts)
    setPValueHistory(h => {
      // Only append if this total is new
      if (h.length > 0 && h[h.length - 1].roll === total) return h
      return [...h, { roll: total, pValue }]
    })
  }, [counts]) // eslint-disable-line

  const rollBatch = useCallback((batchSize) => {
    if (totalRolls >= MAX_ROLLS) return
    setIsBusy(true)
    const remaining = MAX_ROLLS - totalRolls
    const count = Math.min(batchSize, remaining)

    if (count === 1) {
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
      if (i >= count) { setIsBusy(false); return }
      setIsAnimating(true)
      doRoll()
      i++
      setTimeout(() => {
        setIsAnimating(false)
        setTimeout(step, batchSize > 50 ? 10 : 80)
      }, batchSize > 50 ? 20 : 120)
    }
    step()
  }, [totalRolls, doRoll])

  const { chiSquare, pValue } = computeChiSquare(counts)
  const reachedInitial = totalRolls >= INITIAL_TARGET
  const complete = totalRolls >= MAX_ROLLS
  const disabled = isBusy || complete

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

        <div style={{ perspective: 400 }}>
          <DieVisual value={lastRoll} isRolling={isAnimating} size={90} />
        </div>

        <div style={{ width: '100%' }}>
          <ProgressBar current={totalRolls} total={MAX_ROLLS} label={
            !reachedInitial
              ? `${totalRolls} / ${INITIAL_TARGET} rolls (minimum for chi-square)`
              : `${totalRolls} / ${MAX_ROLLS} rolls`
          } />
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

        {totalRolls > 0 && (
          <div style={{ width: '100%' }}>
            <ActOneChart counts={counts} totalRolls={totalRolls} />
          </div>
        )}

        {/* Roll summary */}
        <RollSummary counts={counts} totalRolls={totalRolls} />

        {totalRolls >= 10 && (
          <div style={{
            width: '100%',
            padding: 'var(--space-3) var(--space-4)',
            background: 'var(--color-surface-2)',
            borderRadius: 8,
          }}>
            <div style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-muted)',
              fontFamily: 'var(--font-mono)',
            }}>
              χ² = {chiSquare.toFixed(3)} &nbsp;|&nbsp; df = 5 &nbsp;|&nbsp; rolls = {totalRolls}
            </div>
            <div style={{
              marginTop: 'var(--space-2)',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-muted)',
              fontFamily: 'var(--font-serif)',
              lineHeight: 1.5,
            }}>
              A larger χ² means observed rolls deviate more from a fair die.
              df = 5 because 6 faces minus 1 constraint (counts must sum to total rolls).
            </div>
          </div>
        )}

        {reachedInitial && <PValueDisplay pValue={pValue} totalRolls={totalRolls} />}

        {pValueHistory.length > 5 && (
          <div style={{ width: '100%' }}>
            <ActOnePValueChart history={pValueHistory} />
          </div>
        )}

      </div>
    </div>
  )
}
