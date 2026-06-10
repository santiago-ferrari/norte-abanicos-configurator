import type { Product } from '../types/product'
import type { EngravingState } from '../types/configurator'

interface EngravingControlProps {
  product: Product
  engraving: EngravingState
  onChange: (engraving: EngravingState) => void
}

export default function EngravingControl({ product, engraving, onChange }: EngravingControlProps) {
  if (!product.allowsEngraving) {
    return (
      <div className="rounded-2xl bg-neutral-100 p-4 text-sm text-neutral-500">
        El grabado láser no está disponible en la versión{' '}
        <strong>{product.version === 'low-cost' ? 'Low Cost' : product.version}</strong>. Elegí un
        modelo Tradicional o Ecofan para grabar la varilla.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
        <span className="text-sm font-semibold text-neutral-800">
          Grabado láser en varilla
          <span className="block text-xs font-normal text-neutral-500">
            Se graba sobre la varilla guía derecha
          </span>
        </span>
        <span
          role="switch"
          aria-checked={engraving.enabled}
          onClick={() => onChange({ ...engraving, enabled: !engraving.enabled })}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
            engraving.enabled ? 'bg-brand-600' : 'bg-neutral-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
              engraving.enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </span>
      </label>

      {engraving.enabled && (
        <div>
          <input
            type="text"
            value={engraving.text}
            maxLength={26}
            onChange={(e) => onChange({ ...engraving, text: e.target.value })}
            placeholder="Tu marca, evento o fecha"
            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
          <p className="mt-1 text-right text-xs text-neutral-400">{engraving.text.length}/26</p>
        </div>
      )}
    </div>
  )
}
