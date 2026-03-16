import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(CategoryScale, LogarithmicScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

export function ActOnePValueChart({ history }) {
  // Clamp p-values to a floor so log scale doesn't blow up on 0
  const FLOOR = 1e-10

  const data = {
    labels: history.map(h => h.roll),
    datasets: [
      {
        label: 'p-value',
        data: history.map(h => Math.max(h.pValue, FLOOR)),
        borderColor: 'rgba(41, 128, 185, 0.9)',
        backgroundColor: 'rgba(41, 128, 185, 0.1)',
        borderWidth: 2,
        pointRadius: 0,
        pointHitRadius: 8,
        tension: 0.3,
        fill: true,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 5 / 2,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'p-value over rolls (log scale)',
        font: { family: 'Inter, system-ui, sans-serif', size: 14, weight: '600' },
        color: '#1A1A1A',
        padding: { bottom: 12 },
      },
      tooltip: {
        callbacks: {
          title: ctx => `Roll ${ctx[0].label}`,
          label: ctx => {
            const v = ctx.parsed.y
            return v < 0.0001 ? `p = ${v.toExponential(2)}` : `p = ${v.toFixed(4)}`
          },
        },
      },
    },
    scales: {
      y: {
        type: 'logarithmic',
        min: FLOOR,
        max: 1,
        title: { display: true, text: 'p-value', font: { size: 12 } },
        grid: { color: 'rgba(0,0,0,0.06)' },
        ticks: {
          callback: (val) => {
            if (val === 1) return '1'
            if (val === 0.1) return '0.1'
            if (val === 0.01) return '0.01'
            if (val === 0.001) return '10⁻³'
            if (val === 1e-4) return '10⁻⁴'
            if (val === 1e-6) return '10⁻⁶'
            if (val === 1e-8) return '10⁻⁸'
            if (val === 1e-10) return '10⁻¹⁰'
            return ''
          },
        },
      },
      x: {
        title: { display: true, text: 'Number of rolls', font: { size: 12 } },
        grid: { display: false },
        ticks: {
          maxTicksLimit: 15,
          callback: function (val, index) {
            const roll = history[index]?.roll
            return roll % 10 === 0 ? roll : ''
          },
        },
      },
    },
    animation: { duration: 200 },
  }

  // Custom plugin to draw the p=0.05 significance line
  const significanceLine = {
    id: 'significanceLine',
    afterDraw(chart) {
      const { ctx, chartArea: { left, right }, scales: { y } } = chart
      const yPos = y.getPixelForValue(0.05)
      if (yPos == null || isNaN(yPos)) return
      ctx.save()
      ctx.strokeStyle = 'rgba(192, 57, 43, 0.6)'
      ctx.lineWidth = 1.5
      ctx.setLineDash([6, 4])
      ctx.beginPath()
      ctx.moveTo(left, yPos)
      ctx.lineTo(right, yPos)
      ctx.stroke()

      ctx.fillStyle = 'rgba(192, 57, 43, 0.7)'
      ctx.font = '11px Inter, system-ui, sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText('p = 0.05', right - 4, yPos - 5)

      ctx.restore()
    },
  }

  return (
    <div>
      <div className="chart-container" style={{ position: 'relative' }}>
        <Line data={data} options={options} plugins={[significanceLine]} />
      </div>
      <p style={{
        marginTop: 'var(--space-2)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-serif)',
        color: 'var(--color-text-muted)',
        lineHeight: 1.6,
      }}>
        This chart tracks the p-value as you accumulate more rolls. The dashed red line marks
        p&nbsp;=&nbsp;0.05 — the conventional threshold for statistical significance. When the
        line drops below it, the evidence against fairness is strong. For an unfair die, the
        p-value shrinks steadily as more rolls expose the bias.
      </p>
    </div>
  )
}
