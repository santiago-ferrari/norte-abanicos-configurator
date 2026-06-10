import type { Product } from '../types/product'
import type { ConfiguratorState } from '../types/configurator'
import type { PriceBreakdown } from './pricing'
import { formatARS } from './pricing'

export const WHATSAPP_NUMBER = '5493517721696'

const SIZE_LABELS: Record<string, string> = {
  pocket: 'Pocket',
  standard: 'Standard',
  xl: 'XL',
}

const VERSION_LABELS: Record<string, string> = {
  tradicional: 'Tradicional',
  'low-cost': 'Low Cost',
  unica: 'Única',
}

export function buildQuoteMessage(
  product: Product,
  state: ConfiguratorState,
  breakdown: PriceBreakdown,
  ribColorLabel: string,
): string {
  const lines = [
    'Hola, quiero cotizar este abanico personalizado 👋',
    '',
    `• Modelo: ${product.name}`,
    `• Talle: ${SIZE_LABELS[product.size]} (${product.openDimensions} abierto)`,
    `• Versión: ${VERSION_LABELS[product.version]}`,
    `• Color de varilla: ${ribColorLabel}`,
    `• Cantidad: ${state.quantity} unidades`,
    `• Grabado en varilla: ${
      state.engraving.enabled && product.allowsEngraving
        ? `Sí — "${state.engraving.text || 'a definir'}"`
        : 'No'
    }`,
    `• Diseño propio: ${
      state.design.src
        ? `Sí (${state.design.fileName ?? 'diseño cargado'}) — lo envío por este chat`
        : 'Todavía no, necesito ayuda con el diseño'
    }`,
    `• Precio estimado: ${formatARS(breakdown.total)} (${formatARS(breakdown.unitFinal)} c/u)`,
    '',
    'Precio estimado sujeto a confirmación comercial.',
  ]
  return lines.join('\n')
}

export function buildWhatsAppURL(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
