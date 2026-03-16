export function NarrativeBlock({ children, centered = false }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-serif)',
        fontSize: 'var(--text-lg)',
        lineHeight: 1.75,
        color: 'var(--color-text)',
        textAlign: centered ? 'center' : 'left',
        marginBottom: 'var(--space-6)',
      }}
    >
      {children}
    </div>
  )
}
