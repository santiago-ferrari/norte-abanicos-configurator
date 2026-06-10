import type { TabId } from '../types/configurator'

const TABS: { id: TabId; label: string }[] = [
  { id: 'full', label: 'Vista completa' },
  { id: 'tela', label: 'Tela' },
  { id: 'varillas', label: 'Varillas' },
  { id: 'grabado', label: 'Grabado' },
  { id: 'resumen', label: 'Resumen' },
]

interface TopViewTabsProps {
  active: TabId
  onChange: (tab: TabId) => void
}

export default function TopViewTabs({ active, onChange }: TopViewTabsProps) {
  return (
    <nav className="flex items-center gap-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-black/5">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:text-sm ${
            active === tab.id
              ? 'bg-brand-700 text-white shadow'
              : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
