import { useEffect, useState } from 'react'

// Pip layouts for each face (positions in a 3x3 grid: [row, col] 0-indexed)
const PIP_LAYOUTS = {
  1: [[1,1]],
  2: [[0,0],[2,2]],
  3: [[0,0],[1,1],[2,2]],
  4: [[0,0],[0,2],[2,0],[2,2]],
  5: [[0,0],[0,2],[1,1],[2,0],[2,2]],
  6: [[0,0],[0,2],[1,0],[1,2],[2,0],[2,2]],
}

function Face({ value, style }) {
  const pips = PIP_LAYOUTS[value] || []
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'grid',
      gridTemplate: 'repeat(3,1fr) / repeat(3,1fr)',
      padding: '14%',
      boxSizing: 'border-box',
      ...style
    }}>
      {Array.from({ length: 9 }, (_, i) => {
        const row = Math.floor(i / 3)
        const col = i % 3
        const hasPip = pips.some(([r, c]) => r === row && c === col)
        return (
          <div key={i} style={{
            borderRadius: '50%',
            background: hasPip ? 'var(--die-pip)' : 'transparent',
            width: '65%',
            height: '65%',
            margin: 'auto',
          }} />
        )
      })}
    </div>
  )
}

export function DieVisual({ value = 1, isRolling = false, size = 80 }) {
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    if (!isRolling) setDisplayValue(value)
  }, [value, isRolling])

  const faceStyle = {
    position: 'absolute',
    width: '100%',
    height: '100%',
    background: 'var(--die-face)',
    border: '2px solid var(--die-border)',
    borderRadius: '12%',
    boxShadow: 'inset 0 0 8px rgba(0,0,0,0.06)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
  }

  return (
    <div
      className={isRolling ? 'die-rolling' : ''}
      style={{
        width: size,
        height: size,
        position: 'relative',
        transformStyle: 'preserve-3d',
        transition: isRolling ? undefined : 'transform 400ms cubic-bezier(0.34,1.56,0.64,1)',
      }}
    >
      {/* Front: 1 */}
      <div style={{ ...faceStyle, transform: `translateZ(${size/2}px)` }}>
        <Face value={displayValue} />
      </div>
      {/* Back: 6 */}
      <div style={{ ...faceStyle, transform: `rotateY(180deg) translateZ(${size/2}px)` }}>
        <Face value={7 - displayValue} />
      </div>
      {/* Top: 2 */}
      <div style={{ ...faceStyle, transform: `rotateX(90deg) translateZ(${size/2}px)` }}>
        <Face value={2} />
      </div>
      {/* Bottom: 5 */}
      <div style={{ ...faceStyle, transform: `rotateX(-90deg) translateZ(${size/2}px)` }}>
        <Face value={5} />
      </div>
      {/* Left: 3 */}
      <div style={{ ...faceStyle, transform: `rotateY(-90deg) translateZ(${size/2}px)` }}>
        <Face value={3} />
      </div>
      {/* Right: 4 */}
      <div style={{ ...faceStyle, transform: `rotateY(90deg) translateZ(${size/2}px)` }}>
        <Face value={4} />
      </div>
    </div>
  )
}
