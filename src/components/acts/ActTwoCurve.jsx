import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { generateCurvePoints } from './betaMath'

const FAIR_P = 1 / 6

export function ActTwoCurve({ alpha, beta }) {
  const svgRef = useRef(null)
  const initialized = useRef(false)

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
        .text('P(rolling a 6)')

      // y axis group (will be updated)
      g.append('g').attr('class', 'y-axis')

      // y label
      g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2).attr('y', -40)
        .attr('text-anchor', 'middle')
        .attr('font-size', 12).attr('fill', '#555')
        .text('Probability density')

      // Grid lines group
      g.append('g').attr('class', 'grid-lines')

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

      // Path for curve
      g.append('path').attr('class', 'beta-curve')
        .attr('fill', 'rgba(41,128,185,0.15)')
        .attr('stroke', 'rgba(41,128,185,0.9)')
        .attr('stroke-width', 2.5)

      initialized.current = true
    }

    // Update curve
    const g = svg.select('.main-g')
    const xScale = d3.scaleLinear().domain([0, 1]).range([width, 0])
      .range([0, width])

    const points = generateCurvePoints(alpha, beta, 200)
    const maxY = d3.max(points, d => d.y) * 1.15 || 4

    const xSc = d3.scaleLinear().domain([0, 1]).range([0, width])
    const ySc = d3.scaleLinear().domain([0, maxY]).range([height, 0])

    // Update y-axis with transition
    g.select('.y-axis')
      .transition().duration(300)
      .call(d3.axisLeft(ySc).ticks(5).tickFormat(d3.format('.1f')))
      .call(ax => ax.selectAll('line').attr('stroke', '#ccc'))
      .call(ax => ax.select('.domain').attr('stroke', '#ccc'))

    // Update curve path with transition
    const line = d3.line().x(d => xSc(d.x)).y(d => ySc(d.y)).curve(d3.curveBasis)
    const area = d3.area().x(d => xSc(d.x)).y0(height).y1(d => ySc(d.y)).curve(d3.curveBasis)

    g.select('.beta-curve')
      .datum(points)
      .transition().duration(300)
      .attr('d', area)

  }, [alpha, beta])

  return (
    <div style={{ width: '100%', overflow: 'hidden' }}>
      <svg ref={svgRef} style={{ width: '100%', display: 'block' }} />
    </div>
  )
}
