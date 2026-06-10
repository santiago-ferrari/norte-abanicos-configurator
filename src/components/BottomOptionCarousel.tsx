import type { TabId, EngravingState } from '../types/configurator'
import type { Product } from '../types/product'
import { products } from '../data/products'
import { getAssets } from '../data/assetManifest'
import { presetDesigns } from '../data/presetDesigns'
import UploadDesignDropzone from './UploadDesignDropzone'

interface BottomOptionCarouselProps {
  activeTab: TabId
  product: Product
  ribColorId: string
  engraving: EngravingState
  quantity: number
  designFileName: string | null
  onSelectProduct: (id: string) => void
  onSelectRibColor: (id: string) => void
  onSelectPreset: (src: string, label: string) => void
  onDesignUpload: (src: string, fileName: string) => void
  onUploadError: (message: string) => void
  onEngravingChange: (engraving: EngravingState) => void
  onQuantityChange: (qty: number) => void
}

const SIZE_BADGES: Record<string, string> = { pocket: 'Pocket', standard: 'Standard', xl: 'XL' }

export default function BottomOptionCarousel(props: BottomOptionCarouselProps) {
  const { activeTab } = props

  return (
    <div className="carousel-scroll flex items-stretch gap-3 overflow-x-auto px-1 py-3">
      {activeTab === 'full' && <ProductCards {...props} />}
      {activeTab === 'tela' && <FabricOptions {...props} />}
      {activeTab === 'varillas' && <RibColorOptions {...props} />}
      {activeTab === 'grabado' && <EngravingOptions {...props} />}
      {activeTab === 'resumen' && <QuantityOptions {...props} />}
    </div>
  )
}

function ProductCards({ product, onSelectProduct }: BottomOptionCarouselProps) {
  return (
    <>
      {products.map((p) => {
        const selected = p.id === product.id
        const assets = getAssets(p.assetKey)
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelectProduct(p.id)}
            className={`flex w-40 shrink-0 flex-col items-center gap-2 rounded-2xl bg-white p-3 text-center shadow-sm ring-1 transition-all hover:-translate-y-0.5 hover:shadow-md ${
              selected ? 'ring-2 ring-brand-700' : 'ring-black/5'
            }`}
          >
            <img
              src={assets.thumbnail}
              alt={p.name}
              className="h-16 w-full rounded-lg object-contain"
              loading="lazy"
            />
            <span className="text-xs font-semibold leading-tight text-neutral-800">{p.name}</span>
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-500">
              {SIZE_BADGES[p.size]} · {p.openDimensions}
            </span>
          </button>
        )
      })}
    </>
  )
}

function FabricOptions({
  designFileName,
  onSelectPreset,
  onDesignUpload,
  onUploadError,
}: BottomOptionCarouselProps) {
  return (
    <>
      <div className="w-44 shrink-0">
        <UploadDesignDropzone
          compact
          fileName={designFileName}
          onDesignUpload={onDesignUpload}
          onUploadError={onUploadError}
        />
      </div>
      {presetDesigns.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset.src, preset.label)}
          className="group flex w-32 shrink-0 flex-col items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5 transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <span
            className="h-16 w-full rounded-lg shadow-inner transition group-hover:scale-[1.02]"
            style={{ background: preset.cssPreview, backgroundSize: 'cover' }}
          />
          <span className="text-xs font-semibold text-neutral-700">{preset.label}</span>
        </button>
      ))}
    </>
  )
}

function RibColorOptions({ product, ribColorId, onSelectRibColor }: BottomOptionCarouselProps) {
  return (
    <>
      {product.availableRibColors.map((color) => {
        const selected = color.id === ribColorId
        return (
          <button
            key={color.id}
            type="button"
            onClick={() => onSelectRibColor(color.id)}
            className={`flex w-28 shrink-0 flex-col items-center gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 transition-all hover:-translate-y-0.5 hover:shadow-md ${
              selected ? 'ring-2 ring-brand-700' : 'ring-black/5'
            }`}
          >
            <span
              className="h-12 w-full rounded-lg"
              style={{
                background: `linear-gradient(135deg, ${color.hex} 0%, ${color.darkHex} 100%)`,
              }}
            />
            <span className="text-xs font-semibold text-neutral-700">{color.label}</span>
          </button>
        )
      })}
      {product.material === 'madera-mdf' && (
        <div className="flex w-40 shrink-0 items-center rounded-2xl bg-neutral-100 p-3 text-center text-[11px] leading-snug text-neutral-500">
          Otros colores de varilla a consultar con el equipo comercial
        </div>
      )}
    </>
  )
}

function EngravingOptions({ product, engraving, onEngravingChange }: BottomOptionCarouselProps) {
  if (!product.allowsEngraving) {
    return (
      <div className="flex w-full items-center justify-center rounded-2xl bg-neutral-100 p-4 text-sm text-neutral-500">
        Este modelo no admite grabado en varilla — disponible en versiones Tradicional y Ecofan.
      </div>
    )
  }
  const quickTexts = ['Tu marca', 'norte®', 'Casamiento M&J · 2026', 'Evento 2026']
  return (
    <>
      <button
        type="button"
        onClick={() => onEngravingChange({ ...engraving, enabled: false })}
        className={`w-32 shrink-0 rounded-2xl bg-white p-3 text-xs font-semibold shadow-sm ring-1 transition-all hover:-translate-y-0.5 ${
          !engraving.enabled ? 'ring-2 ring-brand-700 text-brand-700' : 'ring-black/5 text-neutral-600'
        }`}
      >
        Sin grabado
      </button>
      {quickTexts.map((text) => {
        const selected = engraving.enabled && engraving.text === text
        return (
          <button
            key={text}
            type="button"
            onClick={() => onEngravingChange({ enabled: true, text })}
            className={`w-44 shrink-0 rounded-2xl bg-white p-3 shadow-sm ring-1 transition-all hover:-translate-y-0.5 ${
              selected ? 'ring-2 ring-brand-700' : 'ring-black/5'
            }`}
          >
            <span
              className="block truncate text-sm font-semibold tracking-wider text-neutral-700"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              {text}
            </span>
            <span className="text-[10px] text-neutral-400">Grabado láser</span>
          </button>
        )
      })}
    </>
  )
}

function QuantityOptions({ quantity, onQuantityChange }: BottomOptionCarouselProps) {
  const presets = [10, 25, 50, 100, 250, 500]
  return (
    <>
      {presets.map((qty) => (
        <button
          key={qty}
          type="button"
          onClick={() => onQuantityChange(qty)}
          className={`w-28 shrink-0 rounded-2xl bg-white p-3 shadow-sm ring-1 transition-all hover:-translate-y-0.5 ${
            quantity === qty ? 'ring-2 ring-brand-700' : 'ring-black/5'
          }`}
        >
          <span className="block font-display text-lg font-bold text-neutral-800">{qty}</span>
          <span className="text-[10px] text-neutral-400">unidades</span>
        </button>
      ))}
    </>
  )
}
