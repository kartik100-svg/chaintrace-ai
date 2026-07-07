import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { useCase } from '../../state/CaseContext.jsx'
import ViewHead from '../ui/ViewHead.jsx'
import Card from '../ui/Card.jsx'
import EmptyState from '../ui/EmptyState.jsx'

export default function Graph() {
  const { state } = useCase()
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const { nodes, links } = state.graph
    const container = containerRef.current
    if (!container) return
    const width = container.clientWidth || 800
    const height = 480

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()
    svg.attr('viewBox', `0 0 ${width} ${height}`)

    if (!nodes.length) return

    const riskColor = (id) => {
      const r = state.riskScores.get(id)
      if (!r) return '#68768A'
      if (r.level === 'high') return '#F04B4B'
      if (r.level === 'medium') return '#F0A83C'
      return '#3FD180'
    }

    const nodesCopy = nodes.map((n) => ({ ...n }))
    const linksCopy = links.map((l) => ({ ...l }))

    const simulation = d3.forceSimulation(nodesCopy)
      .force('link', d3.forceLink(linksCopy).id((d) => d.id).distance(90).strength(0.4))
      .force('charge', d3.forceManyBody().strength(-160))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collide', d3.forceCollide().radius((d) => 8 + Math.sqrt(d.count) * 2))

    const g = svg.append('g')

    svg.call(
      d3.zoom().scaleExtent([0.4, 3]).on('zoom', (event) => {
        g.attr('transform', event.transform)
      })
    )

    const link = g.append('g')
      .selectAll('line')
      .data(linksCopy)
      .join('line')
      .attr('stroke', '#1E2733')
      .attr('stroke-width', (d) => Math.min(5, 1 + Math.log2(d.weight + 1)))

    const node = g.append('g')
      .selectAll('circle')
      .data(nodesCopy)
      .join('circle')
      .attr('r', (d) => 6 + Math.sqrt(d.count) * 2)
      .attr('fill', (d) => riskColor(d.id))
      .attr('stroke', '#080B10')
      .attr('stroke-width', 1.5)
      .style('cursor', 'pointer')
      .on('click', (_, d) => setSelected(d))
      .call(
        d3.drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart()
            d.fx = d.x; d.fy = d.y
          })
          .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0)
            d.fx = null; d.fy = null
          })
      )

    const label = g.append('g')
      .selectAll('text')
      .data(nodesCopy)
      .join('text')
      .text((d) => d.id)
      .attr('font-size', 9.5)
      .attr('font-family', 'IBM Plex Mono, monospace')
      .attr('fill', '#8A97A8')
      .attr('dx', 10)
      .attr('dy', 3)
      .style('pointer-events', 'none')

    simulation.on('tick', () => {
      link
        .attr('x1', (d) => d.source.x).attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x).attr('y2', (d) => d.target.y)
      node.attr('cx', (d) => d.x).attr('cy', (d) => d.y)
      label.attr('x', (d) => d.x).attr('y', (d) => d.y)
    })

    return () => simulation.stop()
  }, [state.graph, state.riskScores])

  return (
    <div className="animate-fadeIn">
      <ViewHead
        eyebrow="Requirement 6"
        title="Communication Graph"
        desc="Visual network of who contacted whom. Node size reflects communication volume; color reflects AI risk score. Drag nodes, scroll to zoom, click for details."
      />

      {state.graph.nodes.length === 0 ? (
        <EmptyState message="No graph to display yet — upload or load a dataset first." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-3.5">
          <Card className="p-0 overflow-hidden" ref={containerRef}>
            <svg ref={svgRef} className="w-full" style={{ height: 480 }} />
          </Card>

          <Card>
            <h3 className="font-bold text-[13.5px] mb-3">Node details</h3>
            {selected ? (
              <NodeDetails node={selected} riskScores={state.riskScores} />
            ) : (
              <div className="text-text-dim text-[12px]">Click any node in the graph to inspect that number.</div>
            )}
            <div className="mt-4 pt-3 border-t border-line-soft flex flex-col gap-1.5 text-[11.5px]">
              <Legend color="#F04B4B" label="High risk" />
              <Legend color="#F0A83C" label="Medium risk" />
              <Legend color="#3FD180" label="Low risk" />
              <Legend color="#68768A" label="Unscored contact" />
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

function NodeDetails({ node, riskScores }) {
  const risk = riskScores.get(node.id)
  return (
    <div className="text-[12.5px] space-y-2">
      <div className="font-mono text-cyan font-bold text-[14px]">{node.id}</div>
      <div className="text-text-mid">Communication events: <span className="text-text-hi font-medium">{node.count}</span></div>
      {risk ? (
        <>
          <div className="text-text-mid">Risk score: <span className="text-text-hi font-medium">{risk.score}/100</span></div>
          <div className="text-text-mid">Distinct contacts: <span className="text-text-hi font-medium">{risk.contactCount}</span></div>
          {risk.reasons.length > 0 && (
            <ul className="list-disc list-inside text-text-dim space-y-0.5 pt-1">
              {risk.reasons.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          )}
        </>
      ) : (
        <div className="text-text-dim">This number only appears as a B-Party contact — no direct risk profile computed.</div>
      )}
    </div>
  )
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
      <span className="text-text-mid">{label}</span>
    </div>
  )
}
