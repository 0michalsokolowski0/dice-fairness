export function RollButton({ onClick, disabled = false, label = 'Roll the Die', variant = 'primary' }) {
  const base = {
    padding: 'var(--space-3) var(--space-8)',
    fontSize: 'var(--text-base)',
    fontWeight: 600,
    borderRadius: 8,
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all var(--transition-fast)',
    letterSpacing: '0.02em',
    opacity: disabled ? 0.5 : 1,
  }

  const styles = variant === 'primary' ? {
    ...base,
    background: 'var(--color-text)',
    color: 'var(--color-bg)',
    boxShadow: 'var(--shadow-sm)',
  } : {
    ...base,
    background: 'var(--color-surface)',
    color: 'var(--color-text)',
    border: '1px solid var(--color-border)',
  }

  return (
    <button onClick={onClick} disabled={disabled} style={styles}>
      {label}
    </button>
  )
}
