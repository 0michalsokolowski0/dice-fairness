export function ManualRollButtons({ onRoll, disabled }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontSize: 'var(--text-xs)',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        color: 'var(--color-text-muted)',
        marginBottom: 'var(--space-2)',
      }}>
        Enter your roll:
      </div>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--space-2)',
        justifyContent: 'center',
      }}>
        {[1, 2, 3, 4, 5, 6].map(face => (
          <button
            key={face}
            onClick={() => onRoll(face)}
            disabled={disabled}
            style={{
              minWidth: 44,
              minHeight: 44,
              width: 44,
              height: 44,
              background: 'var(--color-surface-2)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.5 : 1,
              fontSize: 'var(--text-base)',
              fontWeight: 700,
              color: 'var(--color-text)',
              transition: 'all var(--transition-fast)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label={`Roll face ${face}`}
          >
            {face}
          </button>
        ))}
      </div>
    </div>
  )
}
