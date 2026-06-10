/**
 * Manifiesto de assets por modelo (assetKey).
 *
 * Estrategia híbrida del MVP:
 * - El abanico se renderiza por capas vectoriales en Konva (geometría calibrada
 *   contra las fotos oficiales de NORTE).
 * - Las fotos oficiales de la tienda se usan como referencia geométrica y
 *   como thumbnails reales.
 *
 * Para producción: reemplazar estos paths por los assets definitivos
 * provistos por NORTE (ver README, sección "Assets finales").
 */

/** Prefija rutas de /public con el base path del deploy (ej: GitHub Pages) */
export function withBase(path: string): string {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path
}

export interface FanAssetSet {
  /** Foto oficial frontal del producto abierto (referencia / thumbnail grande) */
  referenceOpen: string
  /** Foto oficial cerrado (pendiente para madera — ver README) */
  referenceClosed: string | null
  /** Thumbnail para tarjetas de producto */
  thumbnail: string
  /** Overlay de varillas listo para reemplazar el render vectorial (futuro) */
  ribsOverlay: string | null
  /** Máscara exacta del área imprimible (futuro: provista por NORTE) */
  fabricMask: string | null
}

export const assetManifest: Record<string, FanAssetSet> = {
  'madera-mdf': {
    // Foto real del hero case (abanico blanco con líneas, varillas negras)
    referenceOpen: withBase('/assets/fans/source/hero-white-lines.jpg'),
    referenceClosed: null,
    thumbnail: withBase('/assets/fans/hero-model/thumbnail-real.jpg'),
    ribsOverlay: null,
    fabricMask: null,
  },
  ecofan: {
    referenceOpen: withBase('/assets/fans/ecofan/reference-open.webp'),
    referenceClosed: withBase('/assets/fans/ecofan/reference-closed.webp'),
    thumbnail: withBase('/assets/fans/ecofan/reference-open.webp'),
    ribsOverlay: null,
    fabricMask: null,
  },
}

export function getAssets(assetKey: string): FanAssetSet {
  return assetManifest[assetKey] ?? assetManifest['madera-mdf']
}

/** Fotos reales de NORTE usadas como referencia (public/assets/fans/source/). */
export const sourcePhotos = {
  hero: withBase('/assets/fans/source/hero-white-lines.jpg'),
  darkBlueRedLines: withBase('/assets/fans/source/reference-dark-blue-red-lines.jpg'),
  blueMystic: withBase('/assets/fans/source/reference-blue-mystic.jpg'),
  rainbow: withBase('/assets/fans/source/reference-rainbow.jpg'),
  woodArgentinidad: withBase('/assets/fans/source/reference-wood-argentinidad.png'),
  greenFaces: withBase('/assets/fans/source/reference-green-faces.jpg'),
} as const
