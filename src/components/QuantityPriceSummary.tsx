import type { Product } from '../types/product'
import { MIN_QUANTITY } from '../data/products'
import type { PriceBreakdown } from '../utils/pricing'
import { formatARS } from '../utils/pricing'

interface QuantityPriceSummaryProps {
  product: Product
  quantity: number
  breakdown: PriceBreakdown
  onQuantityChange: (qty: number) => void
}

export default function QuantityPriceSummary({
  product,
  quantity,
  breakdown,
  onQuantityChange,
}: QuantityPriceSummaryProps) {
  const clamp = (q: number) => Math.max(MIN_QUANTITY, Math.min(10000, Math.round(q)))

  return (
    <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-neutral-800">Cantidad</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onQuantityChange(clamp(quantity - 10))}
            className="h-8 w-8 rounded-lg bg-neutral-100 text-sm font-bold text-neutral-700 transition hover:bg-neutral-200"
            aria-label="Restar 10"
          >
            −
          </button>
          <input
            type="number"
            min={MIN_QUANTITY}
            step={1}
            value={quantity}
            onChange={(e) => onQuantityChange(clamp(Number(e.target.value) || MIN_QUANTITY))}
            className="h-8 w-20 rounded-lg border border-neutral-200 text-center text-sm font-semibold focus:border-brand-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onQuantityChange(clamp(quantity + 10))}
            className="h-8 w-8 rounded-lg bg-neutral-100 text-sm font-bold text-neutral-700 transition hover:bg-neutral-200"
            aria-label="Sumar 10"
          >
            +
          </button>
        </div>
      </div>
      <p className="text-xs text-neutral-400">
        Mínimo {MIN_QUANTITY} u. — se admite 1 diseño cada 10 abanicos.
      </p>

      <div className="space-y-1.5 border-t border-neutral-100 pt-3 text-sm">
        <div className="flex justify-between text-neutral-500">
          <span>Precio base</span>
          <span>{formatARS(breakdown.unitBase)}</span>
        </div>
        {breakdown.engravingExtra > 0 && (
          <div className="flex justify-between text-neutral-500">
            <span>Grabado láser</span>
            <span>+{formatARS(breakdown.engravingExtra)}</span>
          </div>
        )}
        {breakdown.versionDiscountPct > 0 && (
          <div className="flex justify-between text-emerald-600">
            <span>Versión Low Cost</span>
            <span>−{Math.round(breakdown.versionDiscountPct * 100)}%</span>
          </div>
        )}
        {breakdown.quantityDiscountPct > 0 && (
          <div className="flex justify-between text-emerald-600">
            <span>Por cantidad ({breakdown.quantityDiscountLabel})</span>
            <span>−{Math.round(breakdown.quantityDiscountPct * 100)}%</span>
          </div>
        )}
        <div className="flex justify-between font-semibold text-neutral-800">
          <span>Unitario estimado</span>
          <span>{formatARS(breakdown.unitFinal)}</span>
        </div>
      </div>

      <div className="rounded-xl bg-brand-50 px-3 py-2.5">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-brand-700">
            Total estimado ({quantity} u.)
          </span>
          <span className="font-display text-xl font-bold text-brand-800">
            {formatARS(breakdown.total)}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] leading-snug text-brand-600/80">
          Precio estimado sujeto a confirmación comercial.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 text-[11px] text-neutral-500">
        {product.quantityDiscounts.map((tier) => (
          <span
            key={tier.minQty}
            className={`rounded-full px-2 py-0.5 ring-1 ${
              quantity >= tier.minQty && (tier.maxQty === null || quantity <= tier.maxQty)
                ? 'bg-brand-700 text-white ring-brand-700'
                : 'bg-white ring-neutral-200'
            }`}
          >
            {tier.label}
          </span>
        ))}
      </div>
    </div>
  )
}
