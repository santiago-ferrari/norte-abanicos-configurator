import { useCallback, useMemo, useRef, useState } from 'react'
import type {
  ConfiguratorState,
  DesignTransform,
  EngravingState,
  TabId,
} from '../types/configurator'
import { EMPTY_TRANSFORM } from '../types/configurator'
import { getProduct, HERO_PRODUCT_ID, MIN_QUANTITY } from '../data/products'
import { getAssets, withBase } from '../data/assetManifest'
import { presetDesigns } from '../data/presetDesigns'
import { computePrice } from '../utils/pricing'
import { buildQuoteMessage, buildWhatsAppURL } from '../utils/whatsapp'
import {
  buildConfigJSON,
  buildSummaryText,
  downloadDataUrl,
  downloadJSON,
} from '../utils/export'
import type { FanCanvasHandle } from './FanCanvas'
import FanPreview from './FanPreview'
import TopViewTabs from './TopViewTabs'
import BottomOptionCarousel from './BottomOptionCarousel'
import ProductOptionsPanel from './ProductOptionsPanel'

const INITIAL_STATE: ConfiguratorState = {
  productId: HERO_PRODUCT_ID,
  // Varilla negra + preset "Líneas": réplica del abanico hero real de NORTE
  ribColorId: 'negro',
  design: {
    src: presetDesigns[0].src,
    fileName: `Preset · ${presetDesigns[0].label}`,
    transform: EMPTY_TRANSFORM,
  },
  engraving: { enabled: true, text: 'Tu marca' },
  quantity: 50,
  activeTab: 'full',
}

export default function ProductCustomizer() {
  const [state, setState] = useState<ConfiguratorState>(INITIAL_STATE)
  const [toast, setToast] = useState<string | null>(null)
  const canvasRef = useRef<FanCanvasHandle>(null)

  const product = useMemo(() => getProduct(state.productId), [state.productId])
  const ribColor =
    product.availableRibColors.find((c) => c.id === state.ribColorId) ??
    product.availableRibColors[0]

  const breakdown = useMemo(
    () =>
      computePrice(product, {
        engravingEnabled: state.engraving.enabled,
        quantity: state.quantity,
      }),
    [product, state.engraving.enabled, state.quantity],
  )

  const whatsAppUrl = useMemo(
    () => buildWhatsAppURL(buildQuoteMessage(product, state, breakdown, ribColor.label)),
    [product, state, breakdown, ribColor.label],
  )

  const showToast = useCallback((message: string) => {
    setToast(message)
    setTimeout(() => setToast(null), 3000)
  }, [])

  const setTab = (activeTab: TabId) => setState((s) => ({ ...s, activeTab }))

  const handleSelectProduct = (id: string) => {
    setState((s) => {
      const next = getProduct(id)
      const ribColorId = next.availableRibColors.some((c) => c.id === s.ribColorId)
        ? s.ribColorId
        : next.availableRibColors[0].id
      return { ...s, productId: id, ribColorId }
    })
  }

  const handleDesignUpload = useCallback((src: string, fileName: string) => {
    setState((s) => ({
      ...s,
      design: { src, fileName, transform: EMPTY_TRANSFORM },
      activeTab: s.activeTab === 'full' ? 'tela' : s.activeTab,
    }))
  }, [])

  const handleTransformChange = useCallback((transform: DesignTransform) => {
    setState((s) => ({ ...s, design: { ...s.design, transform } }))
  }, [])

  const handleResetDesign = () =>
    setState((s) => ({
      ...s,
      design: { src: null, fileName: null, transform: EMPTY_TRANSFORM },
    }))

  const handleEngravingChange = (engraving: EngravingState) =>
    setState((s) => ({ ...s, engraving }))

  const handleQuantityChange = (quantity: number) =>
    setState((s) => ({ ...s, quantity: Math.max(MIN_QUANTITY, quantity) }))

  const handleExportPNG = () => {
    const url = canvasRef.current?.exportPNG(2)
    if (url) {
      downloadDataUrl(url, `norte-${product.id}-preview.png`)
    } else {
      showToast('No se pudo exportar la imagen.')
    }
  }

  const handleExportJSON = () => {
    downloadJSON(
      buildConfigJSON(product, state, breakdown, ribColor.label),
      `norte-${product.id}-config.json`,
    )
  }

  const handleCopySummary = async () => {
    await navigator.clipboard.writeText(
      buildSummaryText(product, state, breakdown, ribColor.label),
    )
  }

  return (
    <div className="flex h-full min-h-screen flex-col">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-center gap-3 px-4 pb-2 pt-5 lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <img
            src={withBase('/assets/brand/logo-personalizados.webp')}
            alt="NORTE Personalizados"
            className="h-9 w-auto rounded-lg object-contain"
          />
          <div className="leading-tight">
            <p className="font-display text-lg font-bold tracking-tight text-neutral-900">
              NORTE <span className="text-accent-500">Mod Shop</span>
            </p>
            <p className="text-[11px] text-neutral-500">Diseñá tu abanico personalizado</p>
          </div>
        </div>
        <TopViewTabs active={state.activeTab} onChange={setTab} />
        <div className="hidden w-44 lg:block" aria-hidden />
      </header>

      {/* Cuerpo principal */}
      <main className="grid flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-4 px-4 pb-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Escenario + carrusel */}
        <section className="flex min-h-[60vh] min-w-0 flex-col gap-1">
          <div className="min-h-0 flex-1">
            <FanPreview
              ref={canvasRef}
              product={product}
              ribColor={ribColor}
              design={state.design}
              engraving={state.engraving}
              showPrintableGuide={state.activeTab === 'tela'}
              allowSelection={state.activeTab === 'tela' || state.activeTab === 'full'}
              referencePhoto={getAssets(product.assetKey).referenceOpen}
              onTransformChange={handleTransformChange}
              onDesignUpload={handleDesignUpload}
              onUploadError={showToast}
            />
          </div>
          <BottomOptionCarousel
            activeTab={state.activeTab}
            product={product}
            ribColorId={state.ribColorId}
            engraving={state.engraving}
            quantity={state.quantity}
            designFileName={state.design.fileName}
            onSelectProduct={handleSelectProduct}
            onSelectRibColor={(ribColorId) => setState((s) => ({ ...s, ribColorId }))}
            onSelectPreset={(src, label) => handleDesignUpload(src, `Preset · ${label}`)}
            onDesignUpload={handleDesignUpload}
            onUploadError={showToast}
            onEngravingChange={handleEngravingChange}
            onQuantityChange={handleQuantityChange}
          />
        </section>

        {/* Panel lateral */}
        <div className="overflow-hidden rounded-3xl bg-white/70 shadow-lg shadow-black/5 ring-1 ring-black/5 backdrop-blur">
          <ProductOptionsPanel
            state={state}
            product={product}
            ribColor={ribColor}
            breakdown={breakdown}
            whatsAppUrl={whatsAppUrl}
            onTransformChange={handleTransformChange}
            onCenterDesign={() => canvasRef.current?.centerDesign()}
            onResetDesign={handleResetDesign}
            onDesignUpload={handleDesignUpload}
            onUploadError={showToast}
            onEngravingChange={handleEngravingChange}
            onRibColorChange={(ribColorId) => setState((s) => ({ ...s, ribColorId }))}
            onQuantityChange={handleQuantityChange}
            onExportPNG={handleExportPNG}
            onExportJSON={handleExportJSON}
            onCopySummary={handleCopySummary}
          />
        </div>
      </main>

      {/* Toast de errores */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      <footer className="px-8 pb-3 text-center text-[11px] text-neutral-400">
        MVP demo — precios estimados sujetos a confirmación comercial ·{' '}
        <a
          href="https://norteabanicos.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-neutral-600"
        >
          norteabanicos.com
        </a>
      </footer>
    </div>
  )
}
