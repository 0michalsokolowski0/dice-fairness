import { useState } from 'react'
import { ActFourResults } from './ActFourResults'

const FACE_LABELS = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

function parseRolls(text) {
  return text
    .split(/[\s,;]+/)
    .map(s => parseInt(s, 10))
    .filter(n => n >= 1 && n <= 6)
}

function computeCounts(rolls) {
  const counts = [0, 0, 0, 0, 0, 0]
  for (const r of rolls) counts[r - 1]++
  return counts
}

export function ActFour() {
  const [inputText, setInputText] = useState('')

  const rolls = parseRolls(inputText)
  const counts = computeCounts(rolls)
  const totalRolls = rolls.length

  const handleFaceClick = (face) => {
    setInputText(prev => {
      const trimmed = prev.trimEnd()
      if (trimmed === '') return String(face)
      return trimmed + ', ' + face
    })
  }

  const handleClear = () => setInputText('')

  const faceBtn = (face) => ({
    width: 44,
    height: 44,
    borderRadius: 8,
    border: '1px solid var(--color-border)',
    background: 'var(--color-surface)',
    color: 'var(--color-text)',
    fontSize: 'var(--text-xl)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all var(--transition-fast)',
  })

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>

        {/* Text input */}
        <div>
          <label style={{
            display: 'block',
            fontSize: 'var(--text-sm)',
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            marginBottom: 'var(--space-2)',
            fontFamily: 'var(--font-mono)',
          }}>
            Enter rolls (comma or space separated, values 1–6):
          </label>
          <textarea
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="e.g. 1, 2, 3, 4, 5, 6, 3, 2, 1, 4"
            rows={3}
            style={{
              width: '100%',
              padding: 'var(--space-3)',
              fontSize: 'var(--text-base)',
              fontFamily: 'var(--font-mono)',
              borderRadius: 8,
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              color: 'var(--color-text)',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Face buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-serif)' }}>
            Append face:
          </span>
          {[1, 2, 3, 4, 5, 6].map(face => (
            <button key={face} onClick={() => handleFaceClick(face)} style={faceBtn(face)}
              title={`Append ${face}`}>
              {FACE_LABELS[face - 1]}
            </button>
          ))}
          <button
            onClick={handleClear}
            style={{
              padding: 'var(--space-2) var(--space-4)',
              borderRadius: 8,
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              color: 'var(--color-text-muted)',
              fontSize: 'var(--text-sm)',
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
        </div>

        {/* Roll tally */}
        {totalRolls > 0 && (
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-mono)',
            color: 'var(--color-text-muted)',
            alignItems: 'center',
          }}>
            <span><strong style={{ color: 'var(--color-text)' }}>{totalRolls}</strong> rolls parsed</span>
            {counts.map((c, i) => (
              <span key={i}>
                {FACE_LABELS[i]}: <strong>{c}</strong>
              </span>
            ))}
          </div>
        )}

        {totalRolls < 10 && totalRolls > 0 && (
          <div style={{
            fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-serif)',
            color: 'var(--color-text-muted)',
            fontStyle: 'italic',
          }}>
            Need at least 10 rolls to run analysis ({10 - totalRolls} more needed).
          </div>
        )}

        {/* Analysis */}
        {totalRolls >= 10 && (
          <ActFourResults counts={counts} rolls={rolls} totalRolls={totalRolls} />
        )}

      </div>
    </div>
  )
}
