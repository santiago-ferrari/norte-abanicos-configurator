/**
 * Diseños de ejemplo (generados como SVG → dataURL) para que la demo
 * se sienta viva sin necesidad de subir un archivo.
 */

export interface PresetDesign {
  id: string
  label: string
  /** dataURL listo para cargar en Konva.Image */
  src: string
  /** CSS background para el tile del carrusel */
  cssPreview: string
}

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const W = 1600
const H = 800

/** Generador determinístico de garabatos suaves (look "Líneas" del hero real) */
function scribblePath(seed: number): string {
  let s = seed
  const rnd = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  let x = rnd() * W
  let y = rnd() * H
  let d = `M ${x.toFixed(0)} ${y.toFixed(0)}`
  for (let i = 0; i < 16; i++) {
    const c1x = x + (rnd() - 0.5) * 420
    const c1y = y + (rnd() - 0.5) * 420
    const nx = rnd() * W
    const ny = rnd() * H
    const c2x = nx + (rnd() - 0.5) * 420
    const c2y = ny + (rnd() - 0.5) * 420
    d += ` C ${c1x.toFixed(0)} ${c1y.toFixed(0)}, ${c2x.toFixed(0)} ${c2y.toFixed(0)}, ${nx.toFixed(0)} ${ny.toFixed(0)}`
    x = nx
    y = ny
  }
  return d
}

const SCRIBBLE_COLORS = ['#141414', '#e62b8f', '#7a3fb8', '#35aadf', '#bfd024', '#141414']

const lineas = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#fdfdfc"/>
  ${SCRIBBLE_COLORS.map(
    (color, i) =>
      `<path d="${scribblePath(7919 + i * 104729)}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity="0.92"/>`,
  ).join('')}
</svg>`

const mistico = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#5246d8"/>
  <g fill="none" stroke="#eef" stroke-width="3.5" opacity="0.9">
    ${Array.from({ length: 9 })
      .map((_, i) => {
        const x = 90 + i * 180
        return `<path d="M ${x} 760 q 60 -180 -20 -340 q -70 -140 40 -300"/>`
      })
      .join('')}
    <circle cx="800" cy="170" r="70"/>
    <circle cx="430" cy="380" r="46"/>
    <circle cx="1190" cy="360" r="46"/>
  </g>
  <g fill="#f4f2ff" opacity="0.95">
    <circle cx="830" cy="150" r="52"/>
    ${Array.from({ length: 70 })
      .map((_, i) => {
        const x = (i * 223) % W
        const y = (i * 157) % H
        const r = 2 + ((i * 5) % 6)
        return `<circle cx="${x}" cy="${y}" r="${r}" opacity="${0.35 + ((i * 11) % 50) / 100}"/>`
      })
      .join('')}
  </g>
  <circle cx="805" cy="135" r="44" fill="#5246d8"/>
  <g stroke="#f4f2ff" stroke-width="3" opacity="0.85">
    <path d="M 300 620 l 26 0 m -13 -13 l 0 26"/>
    <path d="M 1310 580 l 26 0 m -13 -13 l 0 26"/>
    <path d="M 1090 180 l 22 0 m -11 -11 l 0 22"/>
  </g>
</svg>`

const atardecer = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2d1b4e"/><stop offset="0.45" stop-color="#b03a5b"/>
      <stop offset="0.75" stop-color="#f0773a"/><stop offset="1" stop-color="#f7c34c"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <circle cx="800" cy="560" r="190" fill="#ffe9a8" opacity="0.95"/>
  <g stroke="#2d1b4e" stroke-width="14" opacity="0.55">
    <line x1="0" y1="640" x2="${W}" y2="640"/><line x1="120" y1="700" x2="${W - 120}" y2="700"/>
  </g>
</svg>`

const fiesta = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#f6f1e7"/>
  ${Array.from({ length: 90 })
    .map((_, i) => {
      const x = (i * 197) % W
      const y = (i * 131) % H
      const r = 14 + ((i * 7) % 26)
      const colors = ['#e8553f', '#2f7fc1', '#e8b34b', '#3f9e57', '#7a4fb0']
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${colors[i % 5]}" opacity="0.85"/>`
    })
    .join('')}
</svg>`

const tropical = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#0e4d3a"/>
  ${Array.from({ length: 14 })
    .map((_, i) => {
      const x = (i * 240) % W
      const y = (i * 170) % H
      const rot = (i * 47) % 360
      return `<ellipse cx="${x}" cy="${y}" rx="220" ry="70" fill="${i % 2 ? '#1e7a52' : '#2f9e63'}" opacity="0.8" transform="rotate(${rot} ${x} ${y})"/>`
    })
    .join('')}
  <text x="800" y="430" font-family="Georgia, serif" font-size="150" fill="#f2e7c9" text-anchor="middle" font-style="italic">Tropical</text>
</svg>`

const mar = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#eef6f9"/>
  ${Array.from({ length: 8 })
    .map((_, i) => {
      const y = 90 + i * 95
      const c = i % 2 ? '#2f7fc1' : '#7fb8dd'
      return `<path d="M0 ${y} Q 200 ${y - 55} 400 ${y} T 800 ${y} T 1200 ${y} T 1600 ${y} V ${y + 55} Q 1400 ${y} 1200 ${y + 55} T 800 ${y + 55} T 400 ${y + 55} T 0 ${y + 55} Z" fill="${c}" opacity="0.85"/>`
    })
    .join('')}
</svg>`

const noche = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="n" cx="0.5" cy="0.85" r="1">
      <stop offset="0" stop-color="#27345e"/><stop offset="1" stop-color="#0b1024"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#n)"/>
  ${Array.from({ length: 120 })
    .map((_, i) => {
      const x = (i * 263) % W
      const y = (i * 149) % H
      const r = 1.5 + ((i * 3) % 5)
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fdf6d8" opacity="${0.4 + ((i * 13) % 60) / 100}"/>`
    })
    .join('')}
  <circle cx="1240" cy="200" r="95" fill="#fdf6d8" opacity="0.95"/>
  <circle cx="1200" cy="180" r="85" fill="#1a2342"/>
</svg>`

export const presetDesigns: PresetDesign[] = [
  {
    id: 'lineas',
    label: 'Líneas',
    src: svgToDataUrl(lineas),
    cssPreview:
      'linear-gradient(120deg, transparent 46%, #e62b8f 46% 49%, transparent 49%), linear-gradient(30deg, transparent 30%, #35aadf 30% 33%, transparent 33%), linear-gradient(75deg, transparent 60%, #141414 60% 62%, transparent 62%), #fdfdfc',
  },
  {
    id: 'mistico',
    label: 'Místico',
    src: svgToDataUrl(mistico),
    cssPreview: 'radial-gradient(circle at 70% 25%, #f4f2ff 0 9%, transparent 10%), #5246d8',
  },
  {
    id: 'atardecer',
    label: 'Atardecer',
    src: svgToDataUrl(atardecer),
    cssPreview: 'linear-gradient(180deg,#2d1b4e 0%,#b03a5b 45%,#f0773a 75%,#f7c34c 100%)',
  },
  {
    id: 'fiesta',
    label: 'Fiesta',
    src: svgToDataUrl(fiesta),
    cssPreview:
      'radial-gradient(circle at 25% 30%, #e8553f 0 12%, transparent 13%), radial-gradient(circle at 70% 60%, #2f7fc1 0 14%, transparent 15%), radial-gradient(circle at 45% 80%, #e8b34b 0 10%, transparent 11%), #f6f1e7',
  },
  {
    id: 'tropical',
    label: 'Tropical',
    src: svgToDataUrl(tropical),
    cssPreview: 'linear-gradient(135deg,#0e4d3a 0%,#1e7a52 50%,#2f9e63 100%)',
  },
  {
    id: 'mar',
    label: 'Mar',
    src: svgToDataUrl(mar),
    cssPreview: 'repeating-linear-gradient(180deg,#eef6f9 0 14px,#7fb8dd 14px 22px,#2f7fc1 22px 28px)',
  },
  {
    id: 'noche',
    label: 'Noche',
    src: svgToDataUrl(noche),
    cssPreview: 'radial-gradient(circle at 50% 85%,#27345e 0%,#0b1024 100%)',
  },
]
