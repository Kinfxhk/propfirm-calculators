import { useMemo, useState } from 'react'
import { calculateConsistency, parseDailyPnlInput } from '../lib/calculators'
import { fmtMoney, fmtPct, fmtShare, fmtSignedMoney } from '../lib/format'
import { readNumber, tryInput } from '../lib/inputs'
import type { Translations } from '../lib/i18n'
import { FIRM_PRESETS } from '../lib/presets'
import type { FirmId, FirmPreset, Lang } from '../lib/types'
import { FirmPresetBar } from './FirmPresetBar'

interface ConsistencyCalcProps {
  t: Translations
  lang: Lang
}

const SAMPLE_PNLS = '1200, -250, 650, 800, 400'
const QUICK_CAPS = [20, 30, 40, 50]

export function ConsistencyCalc({ t, lang }: ConsistencyCalcProps) {
  const [selectedFirm, setSelectedFirm] = useState<FirmId>('apex')
  const [capPct, setCapPct] = useState<string>('30')
  const [comparison, setComparison] = useState<'inclusive' | 'strict'>('inclusive')
  const [rawText, setRawText] = useState(SAMPLE_PNLS)
  const [table, setTable] = useState<string[] | null>(null)
  const days = useMemo(() => table
    ? tryInput(() => table.map((cell) => {
      const value = readNumber(cell)
      const cents = Math.round(value * 100)
      if (!Number.isSafeInteger(cents) || cents / 100 !== value) {
        throw new RangeError('Invalid daily PnL')
      }
      return value
    }))
    : tryInput(() => parseDailyPnlInput(rawText)), [table, rawText])
  const result = useMemo(() => days && tryInput(() => calculateConsistency({
    dailyPnls: days,
    capPct: readNumber(capPct),
    comparison,
  })), [days, capPct, comparison])

  const handleFirmSelect = (preset: FirmPreset) => {
    setSelectedFirm(preset.id)
    if (preset.id === 'custom') return
    setComparison('inclusive')
    setCapPct(String(preset.consistencyPct))
  }

  const loadText = (text: string) => {
    setRawText(text)
    setTable(null)
  }

  const statusBadge =
    !result || result.daysCount === 0 || Number(capPct) === 0
      ? null
      : result.totalNetProfit <= 0
        ? { cls: 'status-warn', text: t.consistency.results.statusNoProfit }
        : result.passed
          ? { cls: 'status-ok', text: t.consistency.results.statusPass }
          : { cls: 'status-danger', text: t.consistency.results.statusFail }

  return (
    <div className="panel-body">
      <div className="panel-header">
        <div>
          <h2>{t.consistency.title}</h2>
          <p>{t.consistency.desc}</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            const apex = FIRM_PRESETS.find((f) => f.id === 'apex')!
            handleFirmSelect(apex)
            loadText(SAMPLE_PNLS)
          }}
        >
          {t.common.resetDefaults}
        </button>
      </div>

      <FirmPresetBar
        selectedFirm={selectedFirm}
        lang={lang}
        label={t.common.firmPreset}
        onSelect={handleFirmSelect}
      />

      <div className="calc-grid">
        <section className="card" aria-label={t.common.parameters}>
          <h3 className="card-title">{t.common.parameters}</h3>

          <div className="field">
            <label htmlFor="con-cap">{t.consistency.rulePct}</label>
            <div className="segmented" style={{ marginBottom: 6 }}>
              {QUICK_CAPS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className="chip-btn"
                  aria-pressed={Number(capPct) === pct}
                  onClick={() => {
                    setSelectedFirm('custom')
                    setCapPct(String(pct))
                  }}
                >
                  {pct}%
                </button>
              ))}
            </div>
            <input
              id="con-cap"
              className="input"
              type="number"
              min="0"
              max="100"
              step="any"
              value={capPct}
              onChange={(e) => {
                setSelectedFirm('custom')
                setCapPct(e.target.value)
              }}
            />
          </div>

          <div className="field" style={{ marginTop: 10 }}>
            <label htmlFor="con-comparison">{t.consistency.comparison}</label>
            <select
              id="con-comparison"
              className="select"
              value={comparison}
              disabled={readNumber(capPct) === 0}
              onChange={(e) => {
                setSelectedFirm('custom')
                setComparison(e.target.value === 'strict' ? 'strict' : 'inclusive')
              }}
            >
              <option value="inclusive">{t.consistency.inclusive}</option>
              <option value="strict">{t.consistency.strict}</option>
            </select>
          </div>

          <div className="divider" />

          <div className="segmented" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={!table}
              disabled={table !== null && !days}
              onClick={() => table && days && loadText(days.map(String).join(', '))}
            >
              {t.consistency.inputModePaste}
            </button>
            <button
              type="button"
              className="chip-btn"
              aria-pressed={table !== null}
              disabled={!table && !days}
              onClick={() => !table && days && setTable(days.map(String))}
            >
              {t.consistency.inputModeTable} ({table ? table.length : (days?.length ?? 0)})
            </button>
          </div>

          {!table ? (
            <div className="field">
              <label htmlFor="con-paste">{t.consistency.pasteLabel}</label>
              <textarea
                id="con-paste"
                className="textarea"
                placeholder={t.consistency.pastePlaceholder}
                aria-invalid={!days}
                aria-describedby="con-preview"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
              />
              <div className="result-note" id="con-preview">
                {t.consistency.grouping}
                {days && days.length > 0 && (
                  <div className="mono">
                    {t.consistency.preview} ({days.length}) · {days.map((n) => fmtSignedMoney(n, 2)).join(' · ')}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="field-grid">
              {table.map((val, idx) => (
                <div
                  key={idx}
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <span className="mono" style={{ minWidth: 64, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {t.common.day.replace('{n}', String(idx + 1))}
                  </span>
                  <input
                    className="input"
                    type="number"
                    step="any"
                    aria-label={t.common.day.replace('{n}', String(idx + 1))}
                    value={val}
                    onChange={(e) => setTable(table.with(idx, e.target.value))}
                  />
                  <button
                    type="button"
                    className="chip-btn"
                    aria-label={t.consistency.remove + ' ' + t.common.day.replace('{n}', String(idx + 1))}
                    onClick={() => setTable(table.filter((_, i) => idx !== i))}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="inline-actions">
            {table !== null && (
              <button type="button" className="chip-btn" onClick={() => setTable([...table, '0'])}>
                + {t.consistency.addDay}
              </button>
            )}
            <button
              type="button"
              className="chip-btn"
              onClick={() => loadText(SAMPLE_PNLS)}
            >
              {t.consistency.loadSample}
            </button>
            <button type="button" className="chip-btn" onClick={() => loadText('')}>
              {t.consistency.clearAll}
            </button>
          </div>
        </section>

        <section className="card" aria-label={t.common.output}>
          <h3 className="card-title">{t.common.output}</h3>
          {!result ? (
            <p className="text-danger" role="alert">{t.consistency.invalid}</p>
          ) : result.daysCount === 0 ? (
            <p className="field-hint">{t.consistency.results.emptyState}</p>
          ) : (
            <>
              <p className="result-note">{t.consistency.note}</p>
              <div className="kpi-grid">
                <div className="kpi-box hero">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="kpi-label">{t.consistency.results.bestDayShare}</span>
                    {statusBadge && (
                      <span className={`status-badge ${statusBadge.cls}`}>{statusBadge.text}</span>
                    )}
                  </div>
                  <div className="kpi-value">
                    {result.totalNetProfit > 0 ? fmtShare(result.bestDaySharePct, Number(capPct)) : '—'}{' '}
                    <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      · {Number(capPct) > 0 && t.consistency.capLabel}
                      {Number(capPct) > 0 && (comparison === 'strict' ? ' < ' : ' ≤ ')}
                      {Number(capPct) > 0 ? `${capPct}%` : t.common.noCap}
                    </span>
                  </div>
                  <span className="kpi-sub">{t.consistency.results.formulaHint}</span>
                </div>

                <div className="kpi-box">
                  <span className="kpi-label">{t.consistency.results.totalNetProfit}</span>
                  <span
                    className={`kpi-value ${
                      result.totalNetProfit > 0 ? 'text-ok' : result.totalNetProfit < 0 ? 'text-danger' : ''
                    }`}
                  >
                    {fmtSignedMoney(result.totalNetProfit, 2)}
                  </span>
                  <span className="kpi-sub">{t.consistency.days} · {result.daysCount}</span>
                </div>

                <div className="kpi-box">
                  <span className="kpi-label">{t.consistency.results.bestDayPnl}</span>
                  <span className="kpi-value">{result.bestDayIndex >= 0 ? fmtSignedMoney(result.bestDayPnl, 2) : '—'}</span>
                  <span className="kpi-sub">
                    {result.bestDayIndex >= 0
                      ? t.common.day.replace('{n}', String(result.bestDayIndex + 1))
                      : '—'}
                  </span>
                </div>

                <div className="kpi-box hero">
                  <span className="kpi-label">{t.consistency.results.additionalProfitNeeded}</span>
                  <span
                    className={`kpi-value ${
                      result.additionalProfitNeeded === null ? '' : result.passed ? 'text-ok' : 'text-warn'
                    }`}
                  >
                    {result.additionalProfitNeeded === null ? '—' : fmtMoney(result.additionalProfitNeeded, 2)}
                  </span>
                  <span className="kpi-sub">
                    {t.consistency.results.targetTotalProfit}:{' '}
                    {result.targetTotalProfit > 0 ? fmtMoney(result.targetTotalProfit, 2) : '—'} ·{' '}
                    {t.consistency.results.maxAllowedBestDay}:{' '}
                    {result.maxAllowedBestDayAtCurrent > 0
                      ? fmtMoney(result.maxAllowedBestDayAtCurrent, 2)
                      : '—'}
                  </span>
                </div>
              </div>

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t.common.pnl}</th>
                      <th>{t.common.share}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.breakdown.map((row) => (
                      <tr key={row.dayIndex} className={row.isBestDay ? 'highlight-row' : undefined}>
                        <td>
                          {t.common.day.replace('{n}', String(row.dayIndex))}{' '}
                          {row.isBestDay && (
                            <span className="tab-tag" style={{ marginLeft: 6 }}>
                              {t.consistency.results.bestTag}
                            </span>
                          )}
                        </td>
                        <td className="num">{fmtSignedMoney(row.pnl, 2)}</td>
                        <td className="num">{result.totalNetProfit > 0 ? fmtPct(row.sharePct, 2) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
