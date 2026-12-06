import { FIRM_PRESETS } from '../lib/presets'
import type { FirmId, FirmPreset, Lang } from '../lib/types'

interface FirmPresetBarProps {
  selectedFirm: FirmId
  lang: Lang
  label: string
  onSelect: (preset: FirmPreset) => void
}

export function FirmPresetBar({ selectedFirm, lang, label, onSelect }: FirmPresetBarProps) {
  return (
    <div className="preset-bar" role="group" aria-label={label}>
      <span className="preset-label">{label}:</span>
      {FIRM_PRESETS.map((firm) => (
        <button
          key={firm.id}
          type="button"
          className="chip-btn"
          aria-pressed={selectedFirm === firm.id}
          onClick={() => onSelect(firm)}
        >
          {lang === 'zh-HK' ? firm.nameZh : firm.name}
        </button>
      ))}
    </div>
  )
}
