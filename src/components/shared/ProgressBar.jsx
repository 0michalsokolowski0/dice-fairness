export function ProgressBar({ current, total, label }) {
  const pct = Math.min(current / total, 1)

  return (
    <div style={{ marginBottom: 'var(--space-4)' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 'var(--space-1)',
        fontSize: 'var(--text-sm)',
        color: 'var(--color-text-muted)',
      }}>
        <span>{label || `${current} / ${total} rolls`}</span>
        <span>{Math.round(pct * 100)}%</span>
      </div>
      <div style={{
        height: 8,
        background: 'var(--color-surface-2)',
        borderRadius: 4,
        overflow: 'hidden',
        border: '1px solid var(--color-border)',
      }}>
        <div style={{
          height: '100%',
          width: `${pct * 100}%`,
          background: pct >= 1 ? 'var(--color-accent-3)' : 'var(--color-accent-2)',
          borderRadius: 4,
          transition: 'width 200ms ease',
        }} />
      </div>
    </div>
  )
}
