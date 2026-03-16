import { useState, useEffect } from 'react'
import { useDice } from '../../context/DiceContext'

const FAIR = 1 / 6

export function RevealPanel() {
  const { diceProbs, resetSignal } = useDice()
  const [revealed, setRevealed] = useState(false)

  // Reset to hidden whenever a new die is generated
  useEffect(() => {
    setRevealed(false)
  }, [resetSignal])

  return (
    <div
      style={{
        position: 'relative',
        margin: '0 auto',
        maxWidth: 520,
        borderRadius: 12,
        overflow: 'hidden',
        cursor: revealed ? 'default' : 'pointer',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
      }}
      onClick={() => !revealed && setRevealed(true)}
    >
      {/* Content */}
      <div style={{
        padding: 'var(--space-4)',
        background: 'var(--color-surface)',
        filter: revealed ? 'none' : 'blur(6px)',
        userSelect: revealed ? 'auto' : 'none',
        transition: 'filter 0.3s ease',
      }}>
        <div style={{
          fontSize: 'var(--text-xs)',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--color-text-muted)',
          marginBottom: 'var(--space-3)',
        }}>
          True Probabilities
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 'var(--space-2)',
        }}>
          {diceProbs.map((p, i) => {
            const dev = p - FAIR
            const absDev = Math.abs(dev)
            // Color-code: green = close to fair, red/orange = biased
            const hue = dev > 0 ? 0 : 120
            const saturation = Math.min(100, absDev * 600)
            const bgColor = `hsla(${hue}, ${saturation}%, 50%, 0.12)`
            const borderColor = `hsla(${hue}, ${saturation}%, 40%, 0.5)`
            return (
              <div key={i} style={{
                background: bgColor,
                border: `1px solid ${borderColor}`,
                borderRadius: 8,
                padding: 'var(--space-2)',
                textAlign: 'center',
              }}>
                <div style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-muted)',
                  marginBottom: 2,
                }}>
                  P({i + 1})
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 600,
                  color: 'var(--color-text)',
                }}>
                  {p.toFixed(3)}
                </div>
                <div style={{
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                  color: dev > 0.02 ? '#c0392b' : dev < -0.02 ? '#27ae60' : 'var(--color-text-muted)',
                  marginTop: 2,
                }}>
                  {dev >= 0 ? '+' : ''}{dev.toFixed(3)}
                </div>
              </div>
            )
          })}
        </div>
        <div style={{
          marginTop: 'var(--space-2)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-muted)',
          fontFamily: 'var(--font-mono)',
          textAlign: 'right',
        }}>
          Fair = {FAIR.toFixed(3)} per face
        </div>
      </div>

      {/* Overlay when hidden */}
      {!revealed && (
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.04)',
        }}>
          <div style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            padding: 'var(--space-3) var(--space-5)',
            fontSize: 'var(--text-sm)',
            fontWeight: 600,
            color: 'var(--color-text)',
            boxShadow: 'var(--shadow-md)',
            pointerEvents: 'none',
          }}>
            Click to reveal true probabilities
          </div>
        </div>
      )}
    </div>
  )
}
