import type { Product } from '../types/product'
import type { ConfiguratorState } from '../types/configurator'
import type { PriceBreakdown } from './pricing'
import { formatARS } from './pricing'

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export function downloadJSON(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  downloadDataUrl(url, filename)
  URL.revokeObjectURL(url)
}

export function buildConfigJSON(
  product: Product,
  state: ConfiguratorState,
  breakdown: PriceBreakdown,
  ribColorLabel: string,
) {
  return {
    generatedAt: new Date().toISOString(),
    tool: 'norte-abanicos-configurator (MVP)',
    product: {
      id: product.id,
      name: product.name,
      material: product.material,
      size: product.size,
      version: product.version,
      ribCount: product.ribCount,
      openDimensions: product.openDimensions,
      closedDimensions: product.closedDimensions,
      printableArea: product.printableArea,
    },
    configuration: {
      ribColor: { id: state.ribColorId, label: ribColorLabel },
      engraving: {
        enabled: state.engraving.enabled && product.allowsEngraving,
        text: state.engraving.text,
        type: product.engravingType,
      },
      design: {
        attached: Boolean(state.design.src),
        fileName: state.design.fileName,
        transform: state.design.transform,
      },
      quantity: state.quantity,
    },
    pricing: {
      ...breakdown,
      disclaimer: 'Precio estimado sujeto a confirmación comercial.',
    },
  }
}

export function buildSummaryText(
  product: Product,
  state: ConfiguratorState,
  breakdown: PriceBreakdown,
  ribColorLabel: string,
): string {
  return [
    `NORTE Abanicos — Resumen de configuración`,
    `Modelo: ${product.name}`,
    `Medidas: ${product.openDimensions} abierto / ${product.closedDimensions} cerrado`,
    `Color de varilla: ${ribColorLabel}`,
    `Grabado: ${
      state.engraving.enabled && product.allowsEngraving
        ? `Sí — "${state.engraving.text || 'a definir'}"`
        : 'No'
    }`,
    `Diseño propio: ${state.design.src ? `Sí (${state.design.fileName ?? 'cargado'})` : 'No'}`,
    `Cantidad: ${state.quantity} u.`,
    `Precio unitario estimado: ${formatARS(breakdown.unitFinal)}`,
    `Total estimado: ${formatARS(breakdown.total)}`,
    `* Precio estimado sujeto a confirmación comercial.`,
  ].join('\n')
}

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml']

export function readImageFile(file: File): Promise<{ src: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      reject(new Error('Formato no soportado. Usá PNG, JPG/JPEG o SVG.'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve({ src: reader.result as string, fileName: file.name })
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'))
    reader.readAsDataURL(file)
  })
}
