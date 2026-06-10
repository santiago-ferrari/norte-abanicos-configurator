/**
 * Geometría paramétrica del abanico abierto.
 *
 * Calibrada contra la foto real del abanico hero de NORTE
 * (public/assets/fans/source/hero-white-lines.jpg) y validada con la
 * referencia premium (reference-dark-blue-red-lines.jpg):
 * - apertura total ≈ 176° (las guías quedan casi horizontales)
 * - la tela ocupa el ~48% exterior del radio (borde interno en 0.52R)
 * - varillas anchas tipo pala, casi tocándose en el borde de la tela,
 *   con roseta de extremos redondeados debajo del remache
 * - guía izquierda por debajo de la tela; guía derecha por encima,
 *   con placa "norte®" cerca del extremo
 */

export interface FanLayout {
  /** Pivote (remache) */
  cx: number
  cy: number
  outerR: number
  innerR: number
  /** Ángulos desde la vertical (grados); negativo = izquierda */
  startTheta: number
  endTheta: number
  spreadDeg: number
}

export const SPREAD_DEG = 176
export const INNER_RATIO = 0.52

export function computeLayout(width: number, height: number): FanLayout {
  const spreadDeg = SPREAD_DEG
  const half = spreadDeg / 2
  // ancho total ≈ 2R·sin(half) + margen para guías; alto ≈ R + zona remache/pulsera
  const outerR = Math.min(width / (2 * Math.sin(toRad(half)) * 1.1), height / 1.32)
  const fanHeight = outerR * 1.22
  const topY = (height - fanHeight) / 2
  return {
    cx: width / 2,
    cy: topY + outerR,
    outerR,
    innerR: outerR * INNER_RATIO,
    startTheta: -half,
    endTheta: half,
    spreadDeg,
  }
}

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/** Punto polar medido desde la vertical (theta=0 apunta hacia arriba). */
export function polar(cx: number, cy: number, r: number, thetaDeg: number) {
  const a = toRad(thetaDeg)
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) }
}

/** Ángulo de canvas (desde eje X+) equivalente a theta desde la vertical. */
export function canvasAngle(thetaDeg: number): number {
  return toRad(thetaDeg - 90)
}

/** Ángulos de las varillas internas, equiespaciadas entre las dos guías. */
export function innerRibAngles(layout: FanLayout, ribCount: number): number[] {
  const step = layout.spreadDeg / (ribCount + 1)
  return Array.from({ length: ribCount }, (_, i) => layout.startTheta + step * (i + 1))
}

/** Ángulos de pliegue: varillas + puntos medios (para las cuñas de sombreado). */
export function foldAngles(layout: FanLayout, ribCount: number): number[] {
  const sticks = [layout.startTheta, ...innerRibAngles(layout, ribCount), layout.endTheta]
  const folds: number[] = []
  for (let i = 0; i < sticks.length - 1; i++) {
    folds.push(sticks[i], (sticks[i] + sticks[i + 1]) / 2)
  }
  folds.push(sticks[sticks.length - 1])
  return folds
}

/** Transformación por defecto para que una imagen cubra toda la tela. */
export function defaultDesignTransform(imgWidth: number, imgHeight: number) {
  const half = SPREAD_DEG / 2
  // bounding box de la tela en unidades de outerR
  const bboxW = 2 * Math.sin(toRad(half))
  const topV = -1 // borde superior de la tela
  const bottomV = -INNER_RATIO * Math.cos(toRad(half))
  const bboxH = bottomV - topV
  const aspect = imgWidth / imgHeight
  // cover: la imagen debe cubrir bboxW × bboxH
  let widthRel = bboxW * 1.04
  if (widthRel / aspect < bboxH * 1.04) {
    widthRel = bboxH * 1.04 * aspect
  }
  return {
    offsetU: 0,
    offsetV: (topV + bottomV) / 2,
    widthRel,
    rotation: 0,
  }
}
