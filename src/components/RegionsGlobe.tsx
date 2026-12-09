'use client'

import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath, geoRotation } from 'd3-geo'
import { useEffect, useRef } from 'react'
import { feature } from 'topojson-client'
import landTopo from 'world-atlas/land-110m.json'

import type { GlobePoint } from '@/content/types'


type Props = {
  origin: GlobePoint
  destinations: GlobePoint[]
  /** Accessible description of the illustration. */
  title: string
}

const SIZE = 600
const C = SIZE / 2
const R = 238
const TILT = 18
// The globe swings between these two centre longitudes so every route comes into view.
const LON_MIN = 38
const LON_MAX = 188
const PERIOD = 30_000
const STATIC_LON = 82

type Topology = Parameters<typeof feature>[0]
const topo = landTopo as unknown as Topology
const land = feature(topo, topo.objects.land)
const graticule = geoGraticule10()

const round = (n: number) => Math.round(n * 10) / 10

function centreLon(elapsed: number) {
  const mid = (LON_MIN + LON_MAX) / 2
  const amp = (LON_MAX - LON_MIN) / 2
  // Start on the Europe/Africa side, as in the static (server) frame.
  return mid - amp * Math.cos((2 * Math.PI * elapsed) / PERIOD)
}

/** Everything that depends on the rotation, as SVG path strings and positions. */
function frame(lon: number, origin: GlobePoint, destinations: GlobePoint[]) {
  const rotate: [number, number] = [-lon, -TILT]
  const projection = geoOrthographic().scale(R).translate([C, C]).rotate(rotate).clipAngle(90).precision(0.6)
  const path = geoPath(projection)
  const spin = geoRotation(rotate)

  // Position of a point lifted `k` globe radii from the centre; visible unless hidden behind the sphere.
  const place = (p: [number, number], k = 1) => {
    const [l, f] = spin(p).map((d) => (d * Math.PI) / 180)
    const x = Math.cos(f) * Math.sin(l)
    const y = Math.sin(f)
    const z = Math.cos(f) * Math.cos(l)
    const sx = C + R * k * x
    const sy = C - R * k * y
    const visible = z > 0 || k * Math.hypot(x, y) > 1.004
    return { sx, sy, z, visible }
  }

  const o: [number, number] = [origin.lon, origin.lat]
  const arcs = destinations.map((d) => {
    const target: [number, number] = [d.lon, d.lat]
    const interp = geoInterpolate(o, target)
    const dist = geoDistance(o, target)
    const lift = 0.06 + 0.22 * (dist / Math.PI)
    let dPath = ''
    let pen = false
    const steps = 72
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const pt = place(interp(t) as [number, number], 1 + lift * Math.sin(Math.PI * t))
      if (pt.visible) {
        dPath += `${pen ? 'L' : 'M'}${round(pt.sx)} ${round(pt.sy)}`
        pen = true
      } else {
        pen = false
      }
    }
    const end = place(target)
    return { d: dPath, end }
  })

  return {
    graticule: path(graticule) ?? '',
    land: path(land) ?? '',
    origin: place(o),
    arcs,
  }
}

export function RegionsGlobe({ origin, destinations, title }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const initial = frame(STATIC_LON, origin, destinations)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const q = <T extends Element>(sel: string) => Array.from(svg.querySelectorAll<T>(sel))
    const gratEl = svg.querySelector<SVGPathElement>('[data-g="graticule"]')!
    const landEl = svg.querySelector<SVGPathElement>('[data-g="land"]')!
    const arcEls = q<SVGPathElement>('[data-g="arc"]')
    const flowEls = q<SVGPathElement>('[data-g="flow"]')
    const pointEls = q<SVGGElement>('[data-g="point"]')
    const originEl = svg.querySelector<SVGGElement>('[data-g="origin"]')!

    const show = (el: SVGGElement, p: { sx: number; sy: number; z: number }) => {
      el.setAttribute('transform', `translate(${round(p.sx)} ${round(p.sy)})`)
      // Fade markers out as they turn towards the edge of the globe.
      el.style.opacity = String(Math.max(0, Math.min(1, p.z * 5)))
    }

    // Begin from the static frame's longitude so the first animated frame does not jump.
    const offset = (Math.acos((LON_MIN + LON_MAX - 2 * STATIC_LON) / (LON_MAX - LON_MIN)) / (2 * Math.PI)) * PERIOD
    let start = 0
    let raf = 0
    let running = false

    const tick = (now: number) => {
      if (!start) start = now - offset
      const f = frame(centreLon(now - start), origin, destinations)
      gratEl.setAttribute('d', f.graticule)
      landEl.setAttribute('d', f.land)
      f.arcs.forEach((a, i) => {
        arcEls[i]?.setAttribute('d', a.d)
        flowEls[i]?.setAttribute('d', a.d)
        if (pointEls[i]) show(pointEls[i], a.end)
      })
      show(originEl, f.origin)
      raf = requestAnimationFrame(tick)
    }

    const play = () => {
      if (running) return
      running = true
      start = 0
      raf = requestAnimationFrame(tick)
    }
    const pause = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    // Only animate while the globe is on screen.
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause()))
    io.observe(svg)
    return () => {
      io.disconnect()
      pause()
    }
  }, [origin, destinations])

  const fade = (z: number) => Math.max(0, Math.min(1, z * 5))

  return (
    <svg ref={svgRef} className="regions-globe" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={title}>
      <defs>
        <radialGradient id="globe-ocean" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#123a63" />
          <stop offset="60%" stopColor="#0b2747" />
          <stop offset="100%" stopColor="#071a30" />
        </radialGradient>
        <radialGradient id="globe-glow" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#087bc4" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#087bc4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="globe-shine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx={C} cy={C} r={R + 48} fill="url(#globe-glow)" />
      <circle cx={C} cy={C} r={R} fill="url(#globe-ocean)" stroke="rgba(120, 190, 240, 0.35)" />
      <path data-g="graticule" d={initial.graticule} className="globe-graticule" />
      <path data-g="land" d={initial.land} className="globe-land" />
      <circle cx={C} cy={C} r={R} fill="url(#globe-shine)" pointerEvents="none" />

      {initial.arcs.map((a, i) => (
        <g key={i}>
          <path data-g="arc" d={a.d} className="globe-arc" />
          <path data-g="flow" d={a.d} className="globe-flow" pathLength={1} style={{ animationDelay: `${i * -0.7}s` }} />
        </g>
      ))}

      {destinations.map((d, i) => {
        const p = initial.arcs[i].end
        const left = d.lon < origin.lon - 150 // label to the left for points far to the west
        return (
          <g
            key={d.label}
            data-g="point"
            className="globe-point"
            transform={`translate(${round(p.sx)} ${round(p.sy)})`}
            style={{ opacity: fade(p.z) }}
          >
            <circle r="11" className="globe-point-pulse" style={{ animationDelay: `${i * 0.4}s` }} />
            <circle r="4.5" className="globe-point-dot" />
            <text x={left ? -12 : 12} y="4" textAnchor={left ? 'end' : 'start'}>
              {d.label}
            </text>
          </g>
        )
      })}

      <g
        data-g="origin"
        className="globe-origin"
        transform={`translate(${round(initial.origin.sx)} ${round(initial.origin.sy)})`}
        style={{ opacity: fade(initial.origin.z) }}
      >
        <circle r="16" className="globe-point-pulse" />
        <circle r="7" className="globe-origin-dot" />
        <text x="14" y="-12">
          {origin.label}
        </text>
      </g>
    </svg>
  )
}
