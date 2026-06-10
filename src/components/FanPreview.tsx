import { forwardRef, useEffect, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import FanCanvas, { type FanCanvasHandle } from './FanCanvas'
import type { Product, RibColor } from '../types/product'
import type { DesignState, DesignTransform, EngravingState } from '../types/configurator'
import { readImageFile } from '../utils/export'

interface FanPreviewProps {
  product: Product
  ribColor: RibColor
  design: DesignState
  engraving: EngravingState
  showPrintableGuide: boolean
  allowSelection: boolean
  /** Foto oficial del producto, mostrada como referencia en el escenario */
  referencePhoto: string | null
  onTransformChange: (t: DesignTransform) => void
  onDesignUpload: (src: string, fileName: string) => void
  onUploadError: (message: string) => void
}

/**
 * Escenario del producto: mide su contenedor, hostea el canvas Konva
 * y maneja el drag & drop de archivos sobre la previsualización.
 */
const FanPreview = forwardRef<FanCanvasHandle, FanPreviewProps>(function FanPreview(
  { product, ribColor, design, engraving, showPrintableGuide, allowSelection, referencePhoto, onTransformChange, onDesignUpload, onUploadError },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      setSize({ width: Math.round(width), height: Math.round(height) })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    try {
      const { src, fileName } = await readImageFile(file)
      onDesignUpload(src, fileName)
    } catch (err) {
      onUploadError(err instanceof Error ? err.message : 'No se pudo cargar el archivo.')
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-3xl bg-[#fafaf7] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)]"
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      {size.width > 0 && size.height > 0 && (
        <FanCanvas
          ref={ref}
          width={size.width}
          height={size.height}
          product={product}
          ribColor={ribColor}
          design={design}
          engraving={engraving}
          showPrintableGuide={showPrintableGuide}
          allowSelection={allowSelection}
          onTransformChange={onTransformChange}
        />
      )}

      {/* Chip con medidas reales */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-xs font-medium text-neutral-600 shadow-sm backdrop-blur">
        {product.openDimensions} abierto · {product.ribCount} varillas
      </div>

      {/* Foto del producto real, como referencia */}
      {referencePhoto && (
        <figure className="pointer-events-none absolute bottom-4 right-4 hidden w-28 overflow-hidden rounded-xl bg-white shadow-md ring-1 ring-black/10 sm:block">
          <img src={referencePhoto} alt="Producto real NORTE" className="aspect-square w-full object-cover" />
          <figcaption className="px-2 py-1 text-center text-[10px] font-medium text-neutral-500">
            Producto real
          </figcaption>
        </figure>
      )}

      {dragOver && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-3xl border-2 border-dashed border-brand-600 bg-brand-50/80 backdrop-blur-[2px]">
          <p className="rounded-2xl bg-white px-6 py-4 text-lg font-semibold text-brand-700 shadow-lg">
            Soltá tu diseño para aplicarlo en la tela
          </p>
        </div>
      )}
    </div>
  )
})

export default FanPreview
