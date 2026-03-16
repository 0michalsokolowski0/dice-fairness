export function AutoRollToggle({ active, onToggle }) {
  return (
    <button
      onClick={onToggle}
      style={{
        padding: 'var(--space-2) var(--space-6)',
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        borderRadius: 8,
        border: active ? 'none' : '1px solid var(--color-border)',
        background: active ? 'var(--color-accent)' : 'var(--color-surface-2)',
        color: active ? '#fff' : 'var(--color-text)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
        minWidth: 120,
      }}
    >
      {active ? '⏸ Stop' : '▶ Auto-Roll'}
    </button>
  )
}
