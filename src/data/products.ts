import type { Product, QuantityDiscount, RibColor } from '../types/product'

/**
 * Datos comerciales MOCK basados en el catálogo real de NORTE Abanicos.
 * Precios de referencia (ARS, junio 2026) — siempre sujetos a confirmación comercial.
 */

export const WOOD_RIB_COLORS: RibColor[] = [
  { id: 'crudo', label: 'Crudo', hex: '#c9a878', darkHex: '#a0805a', engravingHex: '#5d4427' },
  { id: 'blanco', label: 'Blanco', hex: '#f2efe9', darkHex: '#cfc9bd', engravingHex: '#8a8378' },
  { id: 'negro', label: 'Negro', hex: '#26241f', darkHex: '#121110', engravingHex: '#b9a98c' },
]

export const ECOFAN_RIB_COLORS: RibColor[] = [
  { id: 'blanco', label: 'Blanco', hex: '#f3f1ec', darkHex: '#d2cfc6', engravingHex: '#8d897e' },
  { id: 'negro', label: 'Negro', hex: '#23211e', darkHex: '#100f0e', engravingHex: '#c5bba6' },
  { id: 'gris', label: 'Gris', hex: '#9aa0a3', darkHex: '#73797c', engravingHex: '#3c4042' },
  { id: 'amarillo', label: 'Amarillo', hex: '#e8d531', darkHex: '#bfae1f', engravingHex: '#6e6410' },
  { id: 'verde', label: 'Verde', hex: '#3f9e57', darkHex: '#2c7a40', engravingHex: '#143d20' },
  { id: 'azul', label: 'Azul', hex: '#2456c5', darkHex: '#173f99', engravingHex: '#0b1f4d' },
  { id: 'rojo', label: 'Rojo', hex: '#cf3030', darkHex: '#a32020', engravingHex: '#561010' },
  { id: 'rosa', label: 'Rosa', hex: '#f08bb4', darkHex: '#d2638f', engravingHex: '#7a2c4c' },
]

/** Escala de descuentos por cantidad, común a todo el catálogo (mock). */
export const STANDARD_QUANTITY_DISCOUNTS: QuantityDiscount[] = [
  { minQty: 10, maxQty: 24, discountPct: 0, label: '10 a 24 u.' },
  { minQty: 25, maxQty: 49, discountPct: 0.05, label: '25 a 49 u. (-5%)' },
  { minQty: 50, maxQty: 99, discountPct: 0.1, label: '50 a 99 u. (-10%)' },
  { minQty: 100, maxQty: null, discountPct: 0.18, label: '100 o más u. (-18%)' },
]

/** Pedido mínimo: 1 diseño cada 10 abanicos. */
export const MIN_QUANTITY = 10

export const products: Product[] = [
  {
    id: 'madera-pocket-tradicional',
    name: 'Madera MDF Pocket Tradicional',
    material: 'madera-mdf',
    size: 'pocket',
    version: 'tradicional',
    ribCount: 8,
    hasWristStrap: true,
    allowsEngraving: true,
    engravingType: 'laser',
    availableRibColors: WOOD_RIB_COLORS,
    basePrice: 16585,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 19, heightCm: 33, note: 'Frente de tela sublimada, sin límites de diseño' },
    assetKey: 'madera-mdf',
    description: 'Armazón de madera fibroplus 3 mm, tela de poliéster sublimada, pulsera de agarre y grabado láser en varilla.',
    openDimensions: '19 × 33 cm',
    closedDimensions: '19 × 3 cm',
  },
  {
    id: 'madera-standard-tradicional',
    name: 'Madera MDF Standard Tradicional',
    material: 'madera-mdf',
    size: 'standard',
    version: 'tradicional',
    ribCount: 8,
    hasWristStrap: true,
    allowsEngraving: true,
    engravingType: 'laser',
    availableRibColors: WOOD_RIB_COLORS,
    basePrice: 19555,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 24, heightCm: 44, note: 'Frente de tela sublimada, sin límites de diseño' },
    assetKey: 'madera-mdf',
    description: 'El clásico de NORTE. Armazón de madera fibroplus 3 mm, tela de poliéster sublimada, pulsera de agarre y grabado láser en varilla.',
    openDimensions: '24 × 44 cm',
    closedDimensions: '24 × 3 cm',
  },
  {
    id: 'madera-xl-tradicional',
    name: 'Madera MDF XL Tradicional',
    material: 'madera-mdf',
    size: 'xl',
    version: 'tradicional',
    ribCount: 8,
    hasWristStrap: true,
    allowsEngraving: true,
    engravingType: 'laser',
    availableRibColors: WOOD_RIB_COLORS,
    basePrice: 22278,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 28, heightCm: 51, note: 'Frente de tela sublimada, sin límites de diseño' },
    assetKey: 'madera-mdf',
    description: 'Máximo impacto visual. Armazón de madera fibroplus 3 mm, tela sublimada, pulsera de agarre y grabado láser.',
    openDimensions: '28 × 51 cm',
    closedDimensions: '28 × 3,5 cm',
  },
  {
    id: 'madera-pocket-lowcost',
    name: 'Madera MDF Pocket Low Cost',
    material: 'madera-mdf',
    size: 'pocket',
    version: 'low-cost',
    ribCount: 6,
    hasWristStrap: false,
    allowsEngraving: false,
    engravingType: null,
    availableRibColors: WOOD_RIB_COLORS,
    basePrice: 16585,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 19, heightCm: 33 },
    assetKey: 'madera-mdf',
    description: 'Versión económica: 6 varillas, sin pulsera de agarre ni grabado. Misma tela sublimada sin límites.',
    openDimensions: '19 × 33 cm',
    closedDimensions: '19 × 3 cm',
  },
  {
    id: 'madera-standard-lowcost',
    name: 'Madera MDF Standard Low Cost',
    material: 'madera-mdf',
    size: 'standard',
    version: 'low-cost',
    ribCount: 6,
    hasWristStrap: false,
    allowsEngraving: false,
    engravingType: null,
    availableRibColors: WOOD_RIB_COLORS,
    basePrice: 19555,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 24, heightCm: 44 },
    assetKey: 'madera-mdf',
    description: 'Versión económica: 6 varillas, sin pulsera de agarre ni grabado. Misma tela sublimada sin límites.',
    openDimensions: '24 × 44 cm',
    closedDimensions: '24 × 3 cm',
  },
  {
    id: 'ecofan-pocket',
    name: 'Ecofan Pocket',
    material: 'ecofan',
    size: 'pocket',
    version: 'unica',
    ribCount: 8,
    hasWristStrap: false,
    allowsEngraving: true,
    engravingType: 'laser',
    availableRibColors: ECOFAN_RIB_COLORS,
    basePrice: 22940,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 20, heightCm: 38 },
    assetKey: 'ecofan',
    description: 'Plástico 100% reciclado, hiperflexible y resistente al agua. Tela sublimada, grabado y color de varilla a elección.',
    openDimensions: '20 × 38 cm',
    closedDimensions: '20 × 3 cm',
  },
  {
    id: 'ecofan-standard',
    name: 'Ecofan Standard',
    material: 'ecofan',
    size: 'standard',
    version: 'unica',
    ribCount: 8,
    hasWristStrap: false,
    allowsEngraving: true,
    engravingType: 'laser',
    availableRibColors: ECOFAN_RIB_COLORS,
    basePrice: 22940,
    quantityDiscounts: STANDARD_QUANTITY_DISCOUNTS,
    printableArea: { widthCm: 23, heightCm: 44 },
    assetKey: 'ecofan',
    description: 'Plástico 100% reciclado, hiperflexible y resistente al agua. Tela sublimada, grabado y color de varilla a elección.',
    openDimensions: '23 × 44 cm',
    closedDimensions: '23 × 3 cm',
  },
]

export const HERO_PRODUCT_ID = 'madera-standard-tradicional'

export function getProduct(id: string): Product {
  const found = products.find((p) => p.id === id)
  if (!found) throw new Error(`Producto desconocido: ${id}`)
  return found
}
