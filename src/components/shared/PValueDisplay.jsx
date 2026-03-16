import { useState } from 'react'

export function PValueDisplay({ pValue, totalRolls = 60 }) {
  const [open, setOpen] = useState(false)

  if (pValue === null || pValue === undefined) return null

  const suspicious = pValue < 0.05
  const tiny = pValue < 0.0001
  const color = suspicious ? 'var(--color-accent)' : 'var(--color-accent-3)'

  const formatP = (p) => {
    if (p === 0) return '< 10⁻¹⁵'
    if (p < 1e-10) return `< 10⁻¹⁰`
    if (p < 0.0001) return p.toExponential(1)
    return p.toFixed(4)
  }

  const getMessage = () => {
    if (tiny) {
      return "The p-value is vanishingly small — there's essentially zero chance a fair die would produce these results. The chi-square test has done its job: it detected unfairness. But it still can't tell us which face is biased, or by how much. That's the question for Act II."
    }
    if (suspicious && totalRolls < 100) {
      return "The data looks unusual under the fair-die assumption. But with limited rolls, can we be confident? Keep rolling to see if this holds up."
    }
    if (suspicious && totalRolls >= 100) {
      return "With this many rolls, the evidence is strong — this die is almost certainly not fair. But notice: the p-value still can't tell us how biased it is, or which face is off."
    }
    if (!suspicious && totalRolls < 100) {
      return "Not enough evidence yet. The chi-square test needs many rolls to detect subtle bias. Keep rolling — the truth may emerge with more data."
    }
    // !suspicious && totalRolls >= 100
    return "Even with many rolls, the test sees nothing unusual. Either the die is fair, or the bias is too subtle for this sample size to catch."
  }

  return (
    <div style={{
      padding: 'var(--space-4) var(--space-6)',
      borderRadius: 10,
      background: suspicious ? '#FFF5F5' : '#F0FFF4',
      border: `2px solid ${color}`,
      marginTop: 'var(--space-6)',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 4 }}>
        Chi-Square p-value ({totalRolls} rolls)
      </div>
      <div style={{
        fontSize: tiny ? 'var(--text-2xl)' : 'var(--text-3xl)',
        fontFamily: 'var(--font-mono)',
        fontWeight: 700,
        color,
      }}>
        p {pValue < 0.0001 && pValue > 0 ? '' : '= '}{formatP(pValue)}
      </div>
      <div style={{
        marginTop: 'var(--space-2)',
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        color,
      }}>
        {tiny
          ? 'Definitely not fair — overwhelming evidence of bias'
          : suspicious
            ? 'Suspicious — unlikely to be fair (p < 0.05)'
            : 'Looks fair — no strong evidence of bias (p >= 0.05)'}
      </div>
      <div style={{
        marginTop: 'var(--space-3)',
        fontSize: 'var(--text-sm)',
        color: 'var(--color-text-muted)',
        lineHeight: 1.6,
        fontFamily: 'var(--font-serif)',
      }}>
        {getMessage()}
      </div>

      {/* Educational collapsible */}
      <div style={{ marginTop: 'var(--space-4)', textAlign: 'left' }}>
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-text-muted)',
            textDecoration: 'underline',
            padding: 0,
            fontFamily: 'var(--font-serif)',
          }}
        >
          {open ? 'Hide explanation ▲' : 'What does this mean? ▼'}
        </button>
        {open && (
          <div style={{
            marginTop: 'var(--space-3)',
            fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-serif)',
            lineHeight: 1.7,
            color: 'var(--color-text)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
          }}>
            <div>
              <strong>What is a p-value?</strong>{' '}
              The probability of seeing data this extreme (or more extreme) <em>if the die were perfectly fair</em>. A small p-value means fair dice rarely produce results like these — not that the die is definitely biased.
            </div>
            <div>
              <strong>What does p &lt; 0.05 mean?</strong>{' '}
              There's less than a 5% chance a fair die would produce these results. Statisticians conventionally call this "significant" — but it's just a threshold, not magic. With enough rolls, almost any die will fail this test due to random noise.
            </div>
            <div>
              <strong>What does p &lt; 10⁻¹⁰ mean?</strong>{' '}
              Essentially impossible under a fair die. If you rolled a fair die a billion times, you'd almost never see results this skewed. At this point, the evidence is overwhelming.
            </div>
            <div>
              <strong>Why does it drop as you roll more?</strong>{' '}
              With each new roll, evidence accumulates. An unfair die keeps producing unexpected results, and the p-value measures how surprising <em>all</em> the data is together. More rolls = more evidence = smaller p-value.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
