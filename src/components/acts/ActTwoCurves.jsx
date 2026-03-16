import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { generateCurvePoints, betaQuantile } from './betaMath'

const FAIR_P = 1 / 6

function faceColor(i) {
  return `hsl(${i * 60}, 60%, 50%)`
}

export function ActTwoCurves({ alphas }) {
  const svgRef = useRef(null)
  const initialized = useRef(false)
  const [selectedFace, setSelectedFace] = useState(null)
  const selectedFaceRef = useRef(null)

  // Keep ref in sync so D3 click handlers can read latest value
  selectedFaceRef.current = selectedFace

  useEffect(() => {
    const container = svgRef.current?.parentElement
    if (!container) return

    const margin = { top: 20, right: 30, bottom: 45, left: 50 }
    const totalWidth = container.clientWidth || 600
    const totalHeight = Math.round(totalWidth * 0.6)
    const width = totalWidth - margin.left - margin.right
    const height = totalHeight - margin.top - margin.bottom

    const svg = d3.select(svgRef.current)

    if (!initialized.current) {
      svg.attr('width', totalWidth).attr('height', totalHeight)

      const g = svg.append('g')
        .attr('class', 'main-g')
        .attr('transform', `translate(${margin.left},${margin.top})`)

      // Background
      g.append('rect')
        .attr('width', width).attr('height', height)
        .attr('fill', '#FAFAF7').attr('stroke', '#E0E0D8').attr('stroke-width', 1)
        .attr('rx', 4)

      // x scale
      const xScale = d3.scaleLinear().domain([0, 1]).range([0, width])

      // x axis
      g.append('g').attr('class', 'x-axis')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale).ticks(6).tickFormat(d3.format('.1f')))
        .call(ax => ax.selectAll('line').attr('stroke', '#ccc'))
        .call(ax => ax.select('.domain').attr('stroke', '#ccc'))

      // x label
      g.append('text')
        .attr('x', width / 2).attr('y', height + 40)
        .attr('text-anchor', 'middle')
        .attr('font-size', 12).attr('fill', '#555')
        .text('P(face value)')

      // y axis group
      g.append('g').attr('class', 'y-axis')

      // y label
      g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2).attr('y', -40)
        .attr('text-anchor', 'middle')
        .attr('font-size', 12).attr('fill', '#555')
        .text('Probability density')

      // Fair line
      g.append('line').attr('class', 'fair-line')
        .attr('x1', xScale(FAIR_P)).attr('x2', xScale(FAIR_P))
        .attr('y1', 0).attr('y2', height)
        .attr('stroke', '#27AE60').attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '5,3').attr('opacity', 0.7)

      // Fair label
      g.append('text').attr('class', 'fair-label')
        .attr('x', xScale(FAIR_P) + 6).attr('y', 14)
        .attr('font-size', 11).attr('fill', '#27AE60')
        .text('Fair (1/6)')

      // CI bands group (rendered behind curves)
      g.append('g').attr('class', 'ci-group')

      // Curves group
      g.append('g').attr('class', 'curves-group')

      // Legend group (bottom right inside chart)
      const legendG = g.append('g').attr('class', 'legend-g')
        .attr('transform', `translate(${width - 80}, 10)`)

      for (let i = 0; i < 6; i++) {
        const row = legendG.append('g')
          .attr('class', `legend-row legend-row-${i}`)
          .attr('transform', `translate(0, ${i * 16})`)
          .style('cursor', 'pointer')

        row.append('rect')
          .attr('class', `legend-rect-${i}`)
          .attr('width', 10).attr('height', 10)
          .attr('rx', 2)
          .attr('fill', faceColor(i))
          .attr('opacity', 0.85)
        row.append('text')
          .attr('class', `legend-text-${i}`)
          .attr('x', 14).attr('y', 9)
          .attr('font-size', 10).attr('fill', '#555')
          .text(`Face ${i + 1}`)

        row.on('click', () => {
          const cur = selectedFaceRef.current
          setSelectedFace(cur === i ? null : i)
        })
      }

      initialized.current = true
    }

    // Compute all 6 curves
    const sumAlphas = alphas.reduce((a, b) => a + b, 0)
    const allPoints = alphas.map((a, i) => {
      const b = sumAlphas - a
      return generateCurvePoints(a, b, 200)
    })

    // Compute CI bounds per face
    const ciBounds = alphas.map((a, i) => {
      const b = sumAlphas - a
      return {
        lo: betaQuantile(a, b, 0.025),
        hi: betaQuantile(a, b, 0.975),
      }
    })

    // Global y max
    const globalMaxY = d3.max(allPoints.flatMap(pts => pts.map(d => d.y))) * 1.15 || 4

    const xSc = d3.scaleLinear().domain([0, 1]).range([0, width])
    const ySc = d3.scaleLinear().domain([0, globalMaxY]).range([height, 0])

    const g = svg.select('.main-g')

    // Update y-axis
    g.select('.y-axis')
      .transition().duration(300)
      .call(d3.axisLeft(ySc).ticks(5).tickFormat(d3.format('.1f')))
      .call(ax => ax.selectAll('line').attr('stroke', '#ccc'))
      .call(ax => ax.select('.domain').attr('stroke', '#ccc'))

    const lineGen = d3.line().x(d => xSc(d.x)).y(d => ySc(d.y)).curve(d3.curveBasis)
    const areaGen = d3.area()
      .x(d => xSc(d.x))
      .y0(ySc(0))
      .y1(d => ySc(d.y))
      .curve(d3.curveBasis)

    const curvesGroup = g.select('.curves-group')
    const ciGroup = g.select('.ci-group')

    // Determine opacity based on selectedFace (use React state read from ref for D3 re-render)
    const sel = selectedFace

    allPoints.forEach((points, i) => {
      const curveOpacity = sel === null ? 0.8 : sel === i ? 1.0 : 0.05
      const ciOpacity = sel === null ? 0.15 : sel === i ? 0.25 : 0.02

      // CI shading band
      const ciId = `ci-band-face-${i}`
      const ciPoints = points.filter(d => d.x >= ciBounds[i].lo && d.x <= ciBounds[i].hi)
      let band = ciGroup.select(`#${ciId}`)
      if (band.empty()) {
        band = ciGroup.append('path')
          .attr('id', ciId)
          .attr('stroke', 'none')
      }
      band
        .attr('fill', faceColor(i))
        .datum(ciPoints)
        .transition().duration(300)
        .attr('d', ciPoints.length > 1 ? areaGen : '')
        .attr('opacity', ciOpacity)

      // Curve line
      const pathId = `curve-face-${i}`
      let path = curvesGroup.select(`#${pathId}`)
      if (path.empty()) {
        path = curvesGroup.append('path')
          .attr('id', pathId)
          .attr('fill', 'none')
          .attr('stroke', faceColor(i))
          .attr('stroke-width', 2)
      }
      path.datum(points)
        .transition().duration(300)
        .attr('d', lineGen)
        .attr('opacity', curveOpacity)

      // Peak point
      const peakPoint = points.reduce((best, p) => p.y > best.y ? p : best, points[0])

      // Vertical dashed line at mode
      const vlineId = `curve-vline-${i}`
      let vline = curvesGroup.select(`#${vlineId}`)
      if (vline.empty()) {
        vline = curvesGroup.append('line')
          .attr('id', vlineId)
          .attr('stroke', faceColor(i))
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '4,3')
      }
      vline.transition().duration(300)
        .attr('x1', xSc(peakPoint.x))
        .attr('x2', xSc(peakPoint.x))
        .attr('y1', height)
        .attr('y2', ySc(peakPoint.y))
        .attr('opacity', sel === null ? 0.3 : sel === i ? 0.5 : 0.03)

      // Peak label
      const labelId = `curve-label-${i}`
      let label = curvesGroup.select(`#${labelId}`)
      if (label.empty()) {
        label = curvesGroup.append('text')
          .attr('id', labelId)
          .attr('font-size', 11)
          .attr('font-weight', 700)
          .attr('text-anchor', 'middle')
          .attr('fill', faceColor(i))
      }
      label.transition().duration(300)
        .attr('x', xSc(peakPoint.x))
        .attr('y', ySc(peakPoint.y) - 6)
        .attr('opacity', curveOpacity)
        .text(peakPoint.x.toFixed(3))
    })

    // Update legend row opacity
    for (let i = 0; i < 6; i++) {
      const rowOpacity = sel === null ? 1 : sel === i ? 1 : 0.4
      g.select(`.legend-row-${i}`)
        .transition().duration(200)
        .attr('opacity', rowOpacity)
    }

  }, [alphas, selectedFace])

  return (
    <div>
      <div style={{ width: '100%', overflow: 'hidden' }}>
        <svg ref={svgRef} style={{ width: '100%', display: 'block' }} />
      </div>
      <p style={{
        marginTop: 'var(--space-2)',
        fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-serif)',
        color: 'var(--color-text-muted)',
        lineHeight: 1.6,
      }}>
        Each colored curve represents our belief about one face's true probability. The shaded
        area under each curve marks the <strong>95% credible interval</strong> — the range where
        we believe the true probability lies with 95% confidence. A wide band means high
        uncertainty; a narrow band means the estimate is reliable. Click a face in the legend
        to isolate it. The dashed green line at 1/6 marks perfect fairness.
      </p>
    </div>
  )
}
