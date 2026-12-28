import { TRANSLATIONS } from '../lib/i18n'
import { FIRM_PRESETS } from '../lib/presets'
import type { FirmId, FirmPreset, Lang } from '../lib/types'

interface FirmPresetBarProps {
  selectedFirm: FirmId
  lang: Lang
  label: string
  onSelect: (preset: FirmPreset) => void
}

export function FirmPresetBar({ selectedFirm, lang, label, onSelect }: FirmPresetBarProps) {
  const selected = FIRM_PRESETS.find((firm) => firm.id === selectedFirm)
  const example = selected?.example
  const t = TRANSLATIONS[lang].common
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
      {example && (
        <div className="preset-note">
          {example.planStage[lang]} · {t.exampleDate} {example.illustrationDate} · {t.illustrative}{' '}
          <a href={example.sourceUrl} target="_blank" rel="noopener noreferrer">
            {selected.name} ↗
          </a>
        </div>
      )}
    </div>
  )
}
