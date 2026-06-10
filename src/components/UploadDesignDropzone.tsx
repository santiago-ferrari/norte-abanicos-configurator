import { useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { readImageFile } from '../utils/export'

interface UploadDesignDropzoneProps {
  fileName: string | null
  onDesignUpload: (src: string, fileName: string) => void
  onUploadError: (message: string) => void
  compact?: boolean
}

export default function UploadDesignDropzone({
  fileName,
  onDesignUpload,
  onUploadError,
  compact = false,
}: UploadDesignDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const { src, fileName: name } = await readImageFile(file)
      onDesignUpload(src, name)
    } catch (err) {
      onUploadError(err instanceof Error ? err.message : 'No se pudo cargar el archivo.')
    }
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    void handleFile(e.dataTransfer.files?.[0])
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors ${
        dragOver
          ? 'border-brand-600 bg-brand-50'
          : 'border-neutral-300 bg-white hover:border-brand-600 hover:bg-brand-50/50'
      } ${compact ? 'gap-1 px-3 py-3' : 'gap-2 px-4 py-6'}`}
    >
      <span className={`${compact ? 'text-xl' : 'text-3xl'}`} aria-hidden>
        ⬆️
      </span>
      <p className={`font-semibold text-neutral-800 ${compact ? 'text-xs' : 'text-sm'}`}>
        {fileName ? 'Reemplazar diseño' : 'Subí tu diseño'}
      </p>
      <p className="text-xs text-neutral-500">
        {fileName ?? 'Arrastrá o hacé clic · PNG, JPG, SVG'}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </div>
  )
}
