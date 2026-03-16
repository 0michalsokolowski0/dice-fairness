export function RollSummary({ counts, totalRolls }) {
  if (!totalRolls || totalRolls === 0) return null

  return (
    <div style={{
      width: '100%',
      display: 'grid',
      gridTemplateColumns: 'repeat(6, 1fr)',
      gap: 'var(--space-1)',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
    }}>
      {counts.map((count, i) => {
        const pct = totalRolls > 0 ? (count / totalRolls * 100).toFixed(1) : '0.0'
        return (
          <div key={i} style={{
            background: 'var(--color-surface-2)',
            borderRadius: 6,
            padding: 'var(--space-1) var(--space-2)',
            textAlign: 'center',
            border: '1px solid var(--color-border)',
          }}>
            <div style={{
              fontSize: 10,
              color: 'var(--color-text-muted)',
              fontWeight: 600,
            }}>
              {i + 1}
            </div>
            <div style={{ fontWeight: 700, color: 'var(--color-text)' }}>
              {count}
            </div>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
              {pct}%
            </div>
          </div>
        )
      })}
    </div>
  )
}
