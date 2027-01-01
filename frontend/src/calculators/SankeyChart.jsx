import { useEffect, useRef, useState } from 'react'
import { select } from 'd3-selection'
import { sankey, sankeyLinkHorizontal, sankeyJustify } from 'd3-sankey'
import { fmt } from '../utils/format'

// Softer, lower-saturation palette inspired by the reference: muted teal/blue
// income, sand/amber groups, sage/green for everything downstream. Pastel so
// the bands read as flow, not alarm.
const HUB_COLOUR = '#3f4a5a' // dark slate hub bar

export const GROUP_PALETTE = [
  { node: '#e0a85c', band: '#f3dcae' }, // sand
  { node: '#5cb88a', band: '#bfe3d0' }, // sage
  { node: '#6f9bd1', band: '#c4d8ef' }, // dusty blue
  { node: '#c98a9b', band: '#ecd0d7' }, // rose
  { node: '#9784c4', band: '#d8cfe9' }, // muted violet
  { node: '#5bb0b5', band: '#c0e2e3' }, // teal
]

export const INCOME_PALETTE = [
  { node: '#6f9bd1', band: '#c4d8ef' }, // dusty blue
  { node: '#e08a6f', band: '#f3cfc1' }, // soft terracotta
  { node: '#5cb88a', band: '#bfe3d0' }, // sage
  { node: '#9784c4', band: '#d8cfe9' }, // violet
]

const MIN_RENDER_VALUE = 1 // entries below this aren't drawn (avoids 1px stubs)

// ─── D3 Sankey chart (4-column) ───────────────────────────────────────────────
export default function SankeyChart({ incomeSources, expenseGroups, currency, mode, totalIncome }) {
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const [dims, setDims] = useState({ width: 700, height: 460 })

  useEffect(() => {
    if (!containerRef.current) return
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width
      if (w > 0) setDims({ width: w, height: Math.max(380, Math.min(w * 0.62, 620)) })
    })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const svg = select(svgRef.current)
    svg.selectAll('*').remove()

    const { width: W, height: H } = dims
    const isNarrow = W < 480
    const PAD = { top: 24, right: 16, bottom: 24, left: 16 }

    // Filter out non-renderable (zero / sub-threshold) entries so we never draw
    // 1px stub bands. They remain in the inputs — just not in the diagram.
    const incomes = incomeSources.filter((s) => (parseFloat(s.value) || 0) >= MIN_RENDER_VALUE)
    const groups = expenseGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((it) => (parseFloat(it.value) || 0) >= MIN_RENDER_VALUE),
      }))
      .filter((g) => g.items.length > 0)

    const incomeTotal = incomes.reduce((s, x) => s + (parseFloat(x.value) || 0), 0)
    if (incomeTotal === 0) return

    // ── Build nodes ──
    // columns: 0 income, 1 hub, 2 group, 3 subcategory
    const nodes = []
    const nodeIndex = {}
    const push = (id, label, colour, meta = {}) => {
      nodeIndex[id] = nodes.length
      nodes.push({ id, label, colour, ...meta })
    }

    incomes.forEach((s, i) => {
      const pal = INCOME_PALETTE[i % INCOME_PALETTE.length]
      push(`inc_${s.id}`, s.label, pal.node, { band: pal.band, raw: parseFloat(s.value) || 0 })
    })
    push('hub', 'Budget', HUB_COLOUR, { raw: incomeTotal })
    groups.forEach((g, gi) => {
      const pal = GROUP_PALETTE[gi % GROUP_PALETTE.length]
      const groupTotal = g.items.reduce((s, it) => s + (parseFloat(it.value) || 0), 0)
      push(`grp_${g.id}`, g.label, pal.node, { band: pal.band, raw: groupTotal })
      g.items.forEach((it) => {
        push(`sub_${g.id}_${it.id}`, it.label, pal.node, {
          band: pal.band,
          raw: parseFloat(it.value) || 0,
        })
      })
    })

    // ── Build links ──
    const links = []
    incomes.forEach((s) => {
      links.push({
        source: nodeIndex[`inc_${s.id}`],
        target: nodeIndex['hub'],
        value: parseFloat(s.value) || 0,
        band: nodes[nodeIndex[`inc_${s.id}`]].band,
      })
    })
    groups.forEach((g) => {
      const groupTotal = g.items.reduce((s, it) => s + (parseFloat(it.value) || 0), 0)
      links.push({
        source: nodeIndex['hub'],
        target: nodeIndex[`grp_${g.id}`],
        value: groupTotal,
        band: nodes[nodeIndex[`grp_${g.id}`]].band,
      })
      g.items.forEach((it) => {
        links.push({
          source: nodeIndex[`grp_${g.id}`],
          target: nodeIndex[`sub_${g.id}_${it.id}`],
          value: parseFloat(it.value) || 0,
          band: nodes[nodeIndex[`sub_${g.id}_${it.id}`]].band,
        })
      })
    })

    const layout = sankey()
      .nodeId((d) => d.index)
      .nodeAlign(sankeyJustify)
      .nodeWidth(12)
      .nodePadding(16)
      .extent([
        [PAD.left, PAD.top],
        [W - PAD.right, H - PAD.bottom],
      ])

    let graph
    try {
      graph = layout({
        nodes: nodes.map((n, i) => ({ ...n, index: i })),
        links: links.map((l) => ({ ...l })),
      })
    } catch {
      return // malformed graph (e.g. cycle) — bail rather than crash
    }

    svg.attr('viewBox', `0 0 ${W} ${H}`).attr('width', W).attr('height', H)

    // ── Links ──
    svg
      .append('g')
      .selectAll('path')
      .data(graph.links)
      .join('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('fill', 'none')
      .attr('stroke', (d) => d.band || '#d4d4d8')
      .attr('stroke-width', (d) => Math.max(1, d.width))
      .attr('opacity', 0.55)

    // ── Nodes ──
    svg
      .append('g')
      .selectAll('rect')
      .data(graph.nodes)
      .join('rect')
      .attr('x', (d) => d.x0)
      .attr('y', (d) => d.y0)
      .attr('width', (d) => d.x1 - d.x0)
      .attr('height', (d) => Math.max(2, d.y1 - d.y0))
      .attr('fill', (d) => d.colour)
      .attr('rx', 2)

    // ── Labels ──
    // Format a node's value per the active mode (currency or % of income).
    const formatValue = (raw) => {
      if (mode === 'percent') {
        const pct = totalIncome > 0 ? (raw / totalIncome) * 100 : 0
        return `${pct.toFixed(pct < 10 ? 1 : 0)}%`
      }
      return fmt(raw, { currency, thousandDecimals: 1 })
    }

    const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s)

    const labelG = svg
      .append('g')
      .attr('font-family', 'system-ui, -apple-system, sans-serif')
      .attr('font-size', 12)

    graph.nodes.forEach((node) => {
      const midY = (node.y0 + node.y1) / 2
      const bandH = node.y1 - node.y0
      const isLeftCol = node.x0 < W * 0.25
      const isHub = node.id === 'hub'

      // Place label outside on the far columns, inside-ish on the middle ones.
      let x, anchor
      if (isLeftCol) {
        x = node.x1 + 8
        anchor = 'start'
      } else if (node.x1 > W * 0.78) {
        x = node.x0 - 8
        anchor = 'end'
      } else {
        x = node.x0 + (node.x1 - node.x0) / 2
        anchor = 'middle'
      }

      const maxChars = isHub ? 18 : 22
      const labelText = `${truncate(node.label, maxChars)}: ${formatValue(node.raw)}`

      // Skip drawing if the band is too thin to host a readable label and it's
      // not an endpoint column (endpoints always get labels). Middle thin bands
      // would collide otherwise.
      const isEndpoint = isLeftCol || node.x1 > W * 0.78 || isHub
      // On phones the middle column has no room at all; the groups are listed
      // with their colours and totals above the diagram there.
      if (!isEndpoint && (isNarrow || bandH < 12)) return

      const t = labelG
        .append('text')
        .attr('x', x)
        .attr('y', midY)
        .attr('dy', '0.35em')
        .attr('text-anchor', anchor)
        .attr('fill', isHub ? '#ffffff' : '#374151')
        .attr('font-weight', isHub ? 600 : 500)

      if (isHub) {
        // Hub label sits centered on the dark bar — white, stacked above the bar
        t.attr('x', node.x0 + (node.x1 - node.x0) / 2)
          .attr('y', node.y0 - 8)
          .attr('dy', 0)
          .attr('fill', '#475569')
          .attr('text-anchor', 'middle')
          .text(labelText)
      } else if (isLeftCol && isNarrow) {
        // Two short lines fit in front of the hub bar, one long line doesn't.
        t.append('tspan').attr('x', x).attr('dy', '-0.25em').text(truncate(node.label, 12))
        t.append('tspan').attr('x', x).attr('dy', '1.2em').text(formatValue(node.raw))
      } else {
        t.text(labelText)
      }
    })
  }, [incomeSources, expenseGroups, dims, currency, mode, totalIncome])

  return (
    <div ref={containerRef} className="w-full">
      <svg ref={svgRef} className="w-full overflow-visible" />
    </div>
  )
}
