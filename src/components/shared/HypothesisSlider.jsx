export function HypothesisSlider({ value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
        Hypotheses to test:
      </span>
      <input
        type="range"
        min={3}
        max={15}
        step={1}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        style={{ flex: 1, accentColor: 'var(--color-accent-2)' }}
      />
      <span style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-sm)',
        fontWeight: 700,
        minWidth: 24,
        textAlign: 'right',
        color: 'var(--color-text)',
      }}>
        {value}
      </span>
    </div>
  )
}
