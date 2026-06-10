import type { Product } from '../types/product'

/** Adicional mock por grabado láser en varilla (por unidad, ARS). */
export const ENGRAVING_UNIT_PRICE = 1200

/** Descuento mock para versiones Low Cost. */
export const LOW_COST_DISCOUNT_PCT = 0.12

export interface PriceBreakdown {
  unitBase: number
  engravingExtra: number
  versionDiscountPct: number
  quantityDiscountPct: number
  quantityDiscountLabel: string
  /** Precio unitario final con todos los ajustes */
  unitFinal: number
  quantity: number
  total: number
  currency: 'ARS'
}

export function getQuantityDiscount(product: Product, quantity: number) {
  const tier = product.quantityDiscounts.find(
    (t) => quantity >= t.minQty && (t.maxQty === null || quantity <= t.maxQty),
  )
  return tier ?? { minQty: 0, maxQty: null, discountPct: 0, label: 'Sin descuento' }
}

export function computePrice(
  product: Product,
  opts: { engravingEnabled: boolean; quantity: number },
): PriceBreakdown {
  const unitBase = product.basePrice
  const engravingExtra =
    opts.engravingEnabled && product.allowsEngraving ? ENGRAVING_UNIT_PRICE : 0
  const versionDiscountPct = product.version === 'low-cost' ? LOW_COST_DISCOUNT_PCT : 0
  const tier = getQuantityDiscount(product, opts.quantity)

  const unitAfterVersion = (unitBase + engravingExtra) * (1 - versionDiscountPct)
  const unitFinal = Math.round(unitAfterVersion * (1 - tier.discountPct))

  return {
    unitBase,
    engravingExtra,
    versionDiscountPct,
    quantityDiscountPct: tier.discountPct,
    quantityDiscountLabel: tier.label,
    unitFinal,
    quantity: opts.quantity,
    total: unitFinal * opts.quantity,
    currency: 'ARS',
  }
}

export function formatARS(value: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value)
}
