export type TabId = 'full' | 'tela' | 'varillas' | 'grabado' | 'resumen'

/**
 * Transformación del diseño del usuario, relativa a la geometría del abanico
 * (independiente del tamaño en píxeles del canvas):
 * - offsetU / offsetV: desplazamiento del centro de la imagen respecto del
 *   pivote (remache), en unidades de radio exterior.
 * - widthRel: ancho renderizado de la imagen en unidades de radio exterior.
 *   0 significa "pendiente de auto-ajuste" (se calcula al cargar la imagen).
 * - rotation: grados.
 */
export interface DesignTransform {
  offsetU: number
  offsetV: number
  widthRel: number
  rotation: number
}

export interface DesignState {
  src: string | null
  fileName: string | null
  transform: DesignTransform
}

export interface EngravingState {
  enabled: boolean
  text: string
}

export interface ConfiguratorState {
  productId: string
  ribColorId: string
  design: DesignState
  engraving: EngravingState
  quantity: number
  activeTab: TabId
}

export const EMPTY_TRANSFORM: DesignTransform = {
  offsetU: 0,
  offsetV: 0,
  widthRel: 0,
  rotation: 0,
}
