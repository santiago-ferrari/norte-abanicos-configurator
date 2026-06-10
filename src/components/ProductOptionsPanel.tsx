import type { ConfiguratorState, DesignTransform, EngravingState } from '../types/configurator'
import type { Product, RibColor } from '../types/product'
import type { PriceBreakdown } from '../utils/pricing'
import UploadDesignDropzone from './UploadDesignDropzone'
import EngravingControl from './EngravingControl'
import QuantityPriceSummary from './QuantityPriceSummary'
import QuoteButton from './QuoteButton'
import ExportActions from './ExportActions'

interface ProductOptionsPanelProps {
  state: ConfiguratorState
  product: Product
  ribColor: RibColor
  breakdown: PriceBreakdown
  whatsAppUrl: string
  onTransformChange: (t: DesignTransform) => void
  onCenterDesign: () => void
  onResetDesign: () => void
  onDesignUpload: (src: string, fileName: string) => void
  onUploadError: (message: string) => void
  onEngravingChange: (engraving: EngravingState) => void
  onRibColorChange: (id: string) => void
  onQuantityChange: (qty: number) => void
  onExportPNG: () => void
  onExportJSON: () => void
  onCopySummary: () => Promise<void>
}

const VERSION_LABELS: Record<string, string> = {
  tradicional: 'Tradicional',
  'low-cost': 'Low Cost',
  unica: 'Única',
}

export default function ProductOptionsPanel({
  state,
  product,
  ribColor,
  breakdown,
  whatsAppUrl,
  onTransformChange,
  onCenterDesign,
  onResetDesign,
  onDesignUpload,
  onUploadError,
  onEngravingChange,
  onRibColorChange,
  onQuantityChange,
  onExportPNG,
  onExportJSON,
  onCopySummary,
}: ProductOptionsPanelProps) {
  const { activeTab, design, engraving } = state

  return (
    <aside className="flex h-full flex-col gap-4 overflow-y-auto p-5">
      {/* Encabezado del producto */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent-500">
          {product.material === 'ecofan' ? 'Ecofan · plástico reciclado' : 'Madera fibroplus 3 mm'}
        </p>
        <h2 className="font-display text-xl font-bold leading-tight text-neutral-900">
          {product.name}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">{product.description}</p>
      </div>

      {/* Sección contextual según el tab activo */}
      {activeTab === 'tela' && (
        <section className="space-y-3">
          <SectionTitle>Tu diseño en la tela</SectionTitle>
          <UploadDesignDropzone
            fileName={design.fileName}
            onDesignUpload={onDesignUpload}
            onUploadError={onUploadError}
          />
          {design.src && (
            <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
              <SliderRow
                label="Escala"
                min={0.3}
                max={4}
                step={0.01}
                value={design.transform.widthRel || 2}
                onChange={(v) => onTransformChange({ ...design.transform, widthRel: v })}
              />
              <SliderRow
                label="Rotación"
                min={-180}
                max={180}
                step={1}
                value={design.transform.rotation}
                suffix="°"
                onChange={(v) => onTransformChange({ ...design.transform, rotation: v })}
              />
              <div className="flex gap-2">
                <button type="button" onClick={onCenterDesign} className={smallButton}>
                  ⊙ Centrar
                </button>
                <button type="button" onClick={onResetDesign} className={smallButton}>
                  ↺ Quitar diseño
                </button>
              </div>
              <p className="text-[11px] leading-snug text-neutral-400">
                También podés arrastrar, escalar y rotar el diseño directamente sobre el abanico.
              </p>
            </div>
          )}
        </section>
      )}

      {activeTab === 'varillas' && (
        <section className="space-y-3">
          <SectionTitle>Color de varillas</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {product.availableRibColors.map((color) => (
              <button
                key={color.id}
                type="button"
                onClick={() => onRibColorChange(color.id)}
                title={color.label}
                className={`h-10 w-10 rounded-full shadow-inner ring-2 transition-transform hover:scale-110 ${
                  color.id === state.ribColorId ? 'ring-brand-700 ring-offset-2' : 'ring-black/10'
                }`}
                style={{ background: `linear-gradient(135deg, ${color.hex}, ${color.darkHex})` }}
              />
            ))}
          </div>
          <p className="text-xs text-neutral-500">
            Seleccionado: <strong>{ribColor.label}</strong>
            {product.material === 'madera-mdf' && ' · otros colores a consultar'}
          </p>
        </section>
      )}

      {activeTab === 'grabado' && (
        <section className="space-y-3">
          <SectionTitle>Grabado en varilla</SectionTitle>
          <EngravingControl product={product} engraving={engraving} onChange={onEngravingChange} />
        </section>
      )}

      {/* Resumen de configuración (siempre visible) */}
      <section className="space-y-2">
        <SectionTitle>Resumen</SectionTitle>
        <dl className="space-y-1.5 rounded-2xl bg-white p-4 text-xs shadow-sm ring-1 ring-black/5">
          <SummaryRow label="Modelo" value={product.name} />
          <SummaryRow
            label="Medidas"
            value={`${product.openDimensions} abierto · ${product.closedDimensions} cerrado`}
          />
          <SummaryRow
            label="Versión"
            value={`${VERSION_LABELS[product.version]} · ${product.ribCount} varillas${
              product.hasWristStrap ? ' · pulsera' : ''
            }`}
          />
          <SummaryRow label="Varillas" value={ribColor.label} />
          <SummaryRow
            label="Grabado"
            value={
              product.allowsEngraving && engraving.enabled
                ? `Sí — "${engraving.text || 'a definir'}"`
                : 'No'
            }
          />
          <SummaryRow
            label="Diseño"
            value={design.src ? design.fileName ?? 'Cargado' : 'Pendiente'}
            highlight={!design.src}
          />
        </dl>
      </section>

      <QuantityPriceSummary
        product={product}
        quantity={state.quantity}
        breakdown={breakdown}
        onQuantityChange={onQuantityChange}
      />

      <div className="mt-auto space-y-3 pt-1">
        <QuoteButton whatsAppUrl={whatsAppUrl} />
        <ExportActions
          onExportPNG={onExportPNG}
          onExportJSON={onExportJSON}
          onCopySummary={onCopySummary}
        />
      </div>
    </aside>
  )
}

const smallButton =
  'flex-1 rounded-xl bg-neutral-100 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-200'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400">
      {children}
    </h3>
  )
}

function SummaryRow({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="shrink-0 text-neutral-400">{label}</dt>
      <dd
        className={`text-right font-medium ${highlight ? 'text-amber-600' : 'text-neutral-700'}`}
      >
        {value}
      </dd>
    </div>
  )
}

function SliderRow({
  label,
  min,
  max,
  step,
  value,
  suffix = '',
  onChange,
}: {
  label: string
  min: number
  max: number
  step: number
  value: number
  suffix?: string
  onChange: (v: number) => void
}) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between text-xs font-semibold text-neutral-600">
        {label}
        <span className="font-normal text-neutral-400">
          {suffix === '°' ? Math.round(value) : value.toFixed(2)}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-brand-700"
      />
    </label>
  )
}
