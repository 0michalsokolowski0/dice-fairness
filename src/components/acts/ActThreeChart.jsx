import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { faceColor } from './sprtMath'

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Title, Tooltip, Legend)

const BOUNDARY = 4

// Custom plugin: draw horizontal boundary lines
const boundaryPlugin = {
  id: 'boundaryLines',
  afterDraw(chart) {
    const { ctx, scales } = chart
    const yScale = scales.y
    const xScale = scales.x
    if (!yScale || !xScale) return

    const yTop = yScale.getPixelForValue(BOUNDARY)
    const yBot = yScale.getPixelForValue(-BOUNDARY)
    const xLeft = xScale.left
    const xRight = xScale.right

    ctx.save()
    ctx.setLineDash([6, 4])
    ctx.lineWidth = 2

    ctx.strokeStyle = 'rgba(192,57,43,0.7)'
    ctx.beginPath(); ctx.moveTo(xLeft, yTop); ctx.lineTo(xRight, yTop); ctx.stroke()

    ctx.strokeStyle = 'rgba(39,174,96,0.7)'
    ctx.beginPath(); ctx.moveTo(xLeft, yBot); ctx.lineTo(xRight, yBot); ctx.stroke()

    ctx.setLineDash([])

    // Labels
    ctx.font = '11px Inter, sans-serif'
    ctx.fillStyle = 'rgba(192,57,43,0.85)'
    ctx.fillText('Accepted ▲', xRight - 78, yTop - 5)

    ctx.fillStyle = 'rgba(39,174,96,0.85)'
    ctx.fillText('Rejected ▼', xRight - 78, yBot + 14)

    ctx.restore()
  }
}

// Legacy chart used by ActFourResults — single-alternative, all 6 faces overlaid
export function ActThreeChart({ walks, results }) {
  const maxLen = walks.reduce((m, w) => Math.max(m, w.length), 0)
  const labels = Array.from({ length: maxLen }, (_, i) => i)

  const datasets = walks.map((walk, faceIdx) => {
    const result = results.get(faceIdx)
    const color = result === 'biased' ? 'rgba(192,57,43,0.9)'
                : result === 'fair'   ? 'rgba(39,174,96,0.9)'
                : faceColor(faceIdx)
    return {
      label: `Face ${faceIdx + 1}`,
      data: walk,
      borderColor: color,
      borderWidth: result ? 2.5 : 1.5,
      pointRadius: 0,
      tension: 0,
      fill: false,
    }
  })

  const data = { labels, datasets }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 4/3,
    animation: { duration: 0 },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      y: {
        min: -BOUNDARY - 1,
        max: BOUNDARY + 1,
        grid: { color: 'rgba(0,0,0,0.06)' },
        ticks: { stepSize: 2 },
        title: { display: true, text: 'Log-likelihood ratio', font: { size: 12 } },
      },
      x: {
        title: { display: true, text: 'Roll number', font: { size: 12 } },
        grid: { display: false },
        ticks: {
          maxTicksLimit: 10,
          callback: (_, i) => i % 10 === 0 ? i : '',
        }
      }
    },
  }

  return (
    <div>
      <div className="chart-container" style={{ position: 'relative', aspectRatio: '4/3' }}>
        <Line data={data} options={options} plugins={[boundaryPlugin]} />
      </div>
      <p style={{
        marginTop: 'var(--space-2)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-serif)',
        color: 'var(--color-text-muted)',
        lineHeight: 1.6,
      }}>
        Each line tracks the cumulative evidence for one face. When a line crosses the upper
        red boundary (+4), we conclude that face is biased. When it crosses the lower green
        boundary (−4), we conclude it's fair. Lines still between the boundaries are undecided
        — more rolls needed.
      </p>
    </div>
  )
}

// Color a walk line by its alternative value: blue (low pAlt) → red (high pAlt)
function altColor(altIdx, numAlts) {
  const t = numAlts <= 1 ? 0.5 : altIdx / (numAlts - 1)
  // t=0 → blue (220°), t=1 → red (0°)
  const hue = Math.round(220 - t * 220)
  return `hsl(${hue}, 70%, 50%)`
}

// Compute best-fit estimate: the accepted alternative closest to observed frequency
function bestFitEstimate(alternatives, results) {
  const accepted = alternatives.filter((_, i) => results[i] === 'biased')
  if (accepted.length === 0) return null
  // Return the median accepted alternative as the best estimate
  const sorted = [...accepted].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

function VerdictSummary({ alternatives, results, verdict }) {
  const verdictColor = verdict === 'biased' ? '#C0392B'
                     : verdict === 'fair'   ? '#27AE60'
                     : 'var(--color-text-muted)'

  let text
  if (verdict === 'biased') {
    const best = bestFitEstimate(alternatives, results)
    text = `This face appears biased — best estimate: P ≈ ${best !== null ? best.toFixed(2) : '?'}`
  } else if (verdict === 'fair') {
    text = 'This face appears fair (P ≈ 1/6)'
  } else {
    text = 'Not enough evidence yet — keep rolling'
  }

  return (
    <div style={{
      marginTop: 'var(--space-2)',
      fontSize: 'var(--text-xs)',
      fontFamily: 'var(--font-serif)',
      color: verdictColor,
      fontWeight: verdict !== 'undecided' ? 600 : 400,
    }}>
      {text}
    </div>
  )
}

// Mini-chart for a single face showing multiple alternative walks
export function ActThreeMiniChart({ faceIdx, walks, alternatives, results, verdict }) {
  const maxLen = walks.reduce((m, w) => Math.max(m, w.length), 0)
  const labels = Array.from({ length: maxLen }, (_, i) => i)

  const datasets = walks.map((walk, altIdx) => {
    const result = results[altIdx]
    const color = result === 'biased' ? 'rgba(192,57,43,0.9)'
                : result === 'rejected' ? 'rgba(39,174,96,0.6)'
                : altColor(altIdx, alternatives.length)
    return {
      label: `p=${alternatives[altIdx]}`,
      data: walk,
      borderColor: color,
      borderWidth: result === 'biased' ? 2.5 : 1,
      pointRadius: 0,
      tension: 0,
      fill: false,
    }
  })

  const data = { labels, datasets }

  const verdictColor = verdict === 'biased' ? '#C0392B'
                     : verdict === 'fair'   ? '#27AE60'
                     : 'var(--color-text-muted)'

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 0 },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      y: {
        min: -BOUNDARY - 1,
        max: BOUNDARY + 1,
        grid: { color: 'rgba(0,0,0,0.06)' },
        ticks: { stepSize: 2, font: { size: 10 } },
      },
      x: {
        grid: { display: false },
        ticks: {
          maxTicksLimit: 8,
          font: { size: 10 },
          callback: (_, i) => i % 10 === 0 ? i : '',
        }
      }
    },
  }

  return (
    <div style={{
      border: `1px solid ${verdict === 'biased' ? '#C0392B44' : verdict === 'fair' ? '#27AE6044' : 'var(--color-border)'}`,
      borderRadius: 8,
      padding: 'var(--space-3)',
      background: verdict === 'biased' ? '#FFF8F8' : verdict === 'fair' ? '#F8FFF8' : 'var(--color-surface)',
    }}>
      {/* Header row */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 'var(--space-2)',
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
      }}>
        <span>Face {faceIdx + 1}</span>
        <span style={{ color: verdictColor, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
          {verdict === 'biased' ? '⚠ biased'
           : verdict === 'fair' ? '✓ fair'
           : '— undecided'}
        </span>
      </div>

      {/* Chart */}
      <div style={{ height: 150, position: 'relative' }}>
        <Line data={data} options={options} plugins={[boundaryPlugin]} />
      </div>

      {/* Plain-English verdict */}
      <VerdictSummary alternatives={alternatives} results={results} verdict={verdict} />
    </div>
  )
}
