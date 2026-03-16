import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const LABELS = ['1', '2', '3', '4', '5', '6']

export function ActOneChart({ counts, totalRolls }) {
  const expected = totalRolls > 0 ? totalRolls / 6 : 0

  const data = {
    labels: LABELS,
    datasets: [
      {
        label: 'Expected (fair)',
        data: LABELS.map(() => parseFloat(expected.toFixed(2))),
        backgroundColor: 'rgba(41, 128, 185, 0.3)',
        borderColor: 'rgba(41, 128, 185, 0.8)',
        borderWidth: 2,
        borderRadius: 4,
      },
      {
        label: 'Observed',
        data: counts,
        backgroundColor: 'rgba(26, 26, 26, 0.65)',
        borderColor: 'rgba(26, 26, 26, 0.8)',
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 4/3,
    plugins: {
      legend: {
        position: 'top',
        labels: { font: { family: 'Inter, system-ui, sans-serif', size: 12 } }
      },
      tooltip: {
        callbacks: {
          label: ctx => {
            const val = ctx.parsed.y
            if (ctx.datasetIndex === 0) return ` Expected: ${val.toFixed(1)}`
            const pct = totalRolls > 0 ? (val / totalRolls * 100).toFixed(1) : 0
            return ` Observed: ${val} (${pct}%)`
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Count', font: { size: 12 } },
        grid: { color: 'rgba(0,0,0,0.06)' },
      },
      x: {
        title: { display: true, text: 'Face', font: { size: 12 } },
        grid: { display: false },
      },
    },
    animation: { duration: 300 },
  }

  return (
    <div>
      <div className="chart-container" style={{ position: 'relative', aspectRatio: '4/3' }}>
        <Bar data={data} options={options} />
      </div>
      <p style={{
        marginTop: 'var(--space-2)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-serif)',
        color: 'var(--color-text-muted)',
        lineHeight: 1.6,
      }}>
        Each bar shows how many times you rolled that face. The blue bars show what a perfectly
        fair die would produce. If the observed bars deviate significantly from expected, the die
        may be biased.
      </p>
    </div>
  )
}
