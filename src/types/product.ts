export type Material = 'madera-mdf' | 'ecofan'

export type FanSize = 'pocket' | 'standard' | 'xl'

export type ProductVersion = 'tradicional' | 'low-cost' | 'unica'

export type EngravingType = 'laser' | null

export interface RibColor {
  id: string
  label: string
  /** Color principal de la varilla */
  hex: string
  /** Color de borde/sombra de la varilla */
  darkHex: string
  /** Color con el que se dibuja el grabado sobre esta varilla */
  engravingHex: string
}

export interface QuantityDiscount {
  minQty: number
  /** null = sin tope (ej: 100 o más) */
  maxQty: number | null
  /** 0.10 = 10% */
  discountPct: number
  label: string
}

export interface PrintableArea {
  widthCm: number
  heightCm: number
  note?: string
}

export interface Product {
  id: string
  name: string
  material: Material
  size: FanSize
  version: ProductVersion
  /** Cantidad de varillas internas (sin contar las dos guías laterales) */
  ribCount: number
  hasWristStrap: boolean
  allowsEngraving: boolean
  engravingType: EngravingType
  availableRibColors: RibColor[]
  /** Precio unitario base en ARS */
  basePrice: number
  quantityDiscounts: QuantityDiscount[]
  printableArea: PrintableArea
  /** Clave para buscar assets en assetManifest */
  assetKey: string
  description: string
  openDimensions: string
  closedDimensions: string
}
