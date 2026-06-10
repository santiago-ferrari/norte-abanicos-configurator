import { useState } from 'react'

interface ExportActionsProps {
  onExportPNG: () => void
  onExportJSON: () => void
  onCopySummary: () => Promise<void>
}

export default function ExportActions({ onExportPNG, onExportJSON, onCopySummary }: ExportActionsProps) {
  const [copied, setCopied] = useState(false)

  const buttonClass =
    'flex-1 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-neutral-700 shadow-sm ring-1 ring-black/5 transition hover:bg-neutral-50 hover:ring-brand-600/40'

  return (
    <div className="flex gap-2">
      <button type="button" onClick={onExportPNG} className={buttonClass}>
        ⤓ PNG
      </button>
      <button type="button" onClick={onExportJSON} className={buttonClass}>
        {'{ }'} JSON
      </button>
      <button
        type="button"
        onClick={() => {
          void onCopySummary().then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          })
        }}
        className={buttonClass}
      >
        {copied ? '✓ Copiado' : '⧉ Resumen'}
      </button>
    </div>
  )
}
