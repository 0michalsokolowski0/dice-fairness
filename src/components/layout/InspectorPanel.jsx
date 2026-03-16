import { useState } from 'react'
import { useDice } from '../../context/DiceContext'

export function InspectorPanel() {
  const [open, setOpen] = useState(false)
  const { diceProbs, setDiceProbs, generateNewDie } = useDice()

  // Handle slider change for face k: auto-normalize others proportionally
  function handleSliderChange(k, newVal) {
    const clampedVal = Math.max(0, Math.min(1, newVal))
    const remaining = 1 - clampedVal
    const otherSum = diceProbs.reduce((s, p, i) => i === k ? s : s + p, 0)

    const next = diceProbs.map((p, i) => {
      if (i === k) return clampedVal
      if (otherSum === 0) return remaining / 5
      return p / otherSum * remaining
    })

    // Clamp all to [0,1] and re-normalize to fix floating point drift
    const total = next.reduce((a, b) => a + b, 0)
    const normalized = next.map(p => Math.max(0, p / total))
    setDiceProbs(normalized)
  }

  return (
    <>
      {/* Gear button */}
      <button
        onClick={() => setOpen(o => !o)}
        title="Inspector: adjust true die probabilities"
        style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          zIndex: 1000,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '50%',
          width: 40,
          height: 40,
          cursor: 'pointer',
          fontSize: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-md)',
          transition: 'transform var(--transition-fast)',
        }}
        className="inspector-trigger"
      >
        ⚙️
      </button>

      {/* Panel */}
      {open && (
        <div
          className="inspector-panel"
          style={{
            position: 'fixed',
            top: '3.5rem',
            right: '1rem',
            zIndex: 999,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            padding: 'var(--space-6)',
            boxShadow: 'var(--shadow-lg)',
            minWidth: 280,
            maxHeight: '80vh',
            overflowY: 'auto',
          }}
        >
          <div style={{ marginBottom: 'var(--space-3)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>
            Inspector: True Die Probabilities
          </div>

          {/* New Die button */}
          <button
            onClick={() => { generateNewDie() }}
            style={{
              width: '100%',
              marginBottom: 'var(--space-4)',
              padding: 'var(--space-2) var(--space-4)',
              fontSize: 'var(--text-sm)',
              fontWeight: 600,
              background: 'var(--color-text)',
              color: 'var(--color-bg)',
              border: 'none',
              borderRadius: 6,
              cursor: 'pointer',
            }}
          >
            New Die
          </button>

          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
            Adjust individual face probabilities (auto-normalized to sum to 1).
          </div>

          {diceProbs.map((p, k) => (
            <div key={k} style={{ marginBottom: 'var(--space-3)' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 'var(--text-xs)',
                marginBottom: 2,
                color: 'var(--color-text-muted)',
              }}>
                <span>Face {k + 1}</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{p.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={p}
                onChange={e => handleSliderChange(k, parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: `hsl(${k * 60}, 60%, 50%)` }}
              />
            </div>
          ))}

          <div style={{
            marginTop: 'var(--space-2)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-mono)',
          }}>
            Sum: {diceProbs.reduce((a, b) => a + b, 0).toFixed(3)}
          </div>

          <div style={{
            marginTop: 'var(--space-2)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            fontStyle: 'italic',
          }}>
            Changing any slider resets all acts.
          </div>
        </div>
      )}
    </>
  )
}
