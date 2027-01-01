import { useMemo, useState } from 'react'
import { calculateDrawdown, hundredths } from '../lib/calculators'
import { fmtMoney, fmtPct } from '../lib/format'
import { readNumber, readOptional, tryInput } from '../lib/inputs'
import type { Translations } from '../lib/i18n'
import { FIRM_PRESETS, INSTRUMENT_PRESETS } from '../lib/presets'
import type { DrawdownType, FirmId, FirmPreset, InstrumentId, Lang } from '../lib/types'
import { FirmPresetBar } from './FirmPresetBar'

interface DrawdownCalcProps {
  t: Translations
  lang: Lang
}

export function DrawdownCalc({ t, lang }: DrawdownCalcProps) {
  const [selectedFirm, setSelectedFirm] = useState<FirmId>('tradeify')
  const [accountSize, setAccountSize] = useState<string>('50000')
  const [drawdownType, setDrawdownType] = useState<DrawdownType>('eod')
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState<string>('2000')
  const [currentBalance, setCurrentBalance] = useState<string>('51200')
  const [highWaterMark, setHighWaterMark] = useState<string>('')
  const [dailyLossLimit, setDailyLossLimit] = useState<string>(String(FIRM_PRESETS[0].dailyLossLimit ?? ''))
  const [todayPnl, setTodayPnl] = useState<string>('0')
  const [instrument, setInstrument] = useState<InstrumentId>('MNQ')
  const [dollarPerPoint, setDollarPerPoint] = useState<string>('2')
  const [stopLossPoints, setStopLossPoints] = useState<string>('20')
  const [riskPct, setRiskPct] = useState<string>('10')

  const handleFirmSelect = (preset: FirmPreset) => {
    setSelectedFirm(preset.id)
    if (preset.id === 'custom') return
    setAccountSize(String(preset.accountSize))
    setDrawdownType(preset.drawdownType)
    setMaxDrawdownLimit(String(preset.maxDrawdownLimit))
    setDailyLossLimit(String(preset.dailyLossLimit ?? ''))
    setCurrentBalance(String(preset.accountSize + Math.round(preset.maxDrawdownLimit * 0.5)))
    setHighWaterMark('')
    setTodayPnl('0')
  }

  const handleReset = () => {
    const tradeify = FIRM_PRESETS[0]
    handleFirmSelect(tradeify)
    setCurrentBalance('51200')
    setInstrument('MNQ')
    setDollarPerPoint('2')
    setStopLossPoints('20')
    setRiskPct('10')
  }

  const handleInstrumentChange = (id: InstrumentId) => {
    setInstrument(id)
    const found = INSTRUMENT_PRESETS.find((p) => p.id === id)
    if (found && id !== 'CUSTOM') {
      setDollarPerPoint(String(found.dollarPerPoint))
    }
  }

  const tickSize = instrument === 'CUSTOM' ? undefined : INSTRUMENT_PRESETS.find((p) => p.id === instrument)?.tickSize
  const result = useMemo(() => tryInput(() => calculateDrawdown({
    accountSize: readNumber(accountSize),
    drawdownType,
    maxDrawdownLimit: readNumber(maxDrawdownLimit),
    currentBalance: readNumber(currentBalance),
    highWaterMark: drawdownType === 'static' ? undefined : readOptional(highWaterMark),
    dailyLossLimit: readOptional(dailyLossLimit),
    todayPnl: readOptional(todayPnl),
    dollarPerPoint: readNumber(dollarPerPoint),
    tickSize,
    stopLossPoints: readNumber(stopLossPoints),
    riskPctOfBuffer: readNumber(riskPct),
  })), [
    accountSize,
    drawdownType,
    maxDrawdownLimit,
    currentBalance,
    highWaterMark,
    dailyLossLimit,
    todayPnl,
    dollarPerPoint,
    tickSize,
    stopLossPoints,
    riskPct,
  ])

  const daily = readOptional(dailyLossLimit)
  const invalidDaily = daily !== undefined && (daily <= 0 || tryInput(() => hundredths(daily)) === null)
  const totalHealthPct = Math.min(100, result?.bufferPctOfLimit ?? 0)
  const dailyHealthPct =
    result && result.dailyRemainingLoss !== null && daily !== undefined && daily > 0
      ? Math.min(100, (result.dailyRemainingLoss / daily) * 100)
      : 100
  const healthPct = Math.min(totalHealthPct, dailyHealthPct)
  const danger = result?.isBreached || result?.dailyRemainingLoss === 0
  const dailyTight =
    !danger &&
    result !== null &&
    result.dailyRemainingLoss !== null &&
    (dailyHealthPct < 35 || result.suggestedMaxContracts === 0)
  const warn = !danger && (healthPct < 35 || dailyTight)
  const statusClass = danger ? 'status-danger' : warn ? 'status-warn' : 'status-ok'
  const statusLabel = result?.isBreached
    ? t.drawdown.results.breachedBadge
    : result?.dailyRemainingLoss === 0
      ? t.drawdown.exhausted
      : warn ? t.drawdown.results.cautionBadge : t.drawdown.results.safeBadge
  const meterColor = danger ? 'var(--danger)' : warn ? 'var(--warn)' : 'var(--ok)'

  return (
    <div className="panel-body">
      <div className="panel-header">
        <div>
          <h2>{t.drawdown.title}</h2>
          <p>{t.drawdown.desc}</p>
        </div>
        <button type="button" className="icon-btn" onClick={handleReset}>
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
          <div className="field-grid two-col">
            <div className="field">
              <label htmlFor="dd-account-size">{t.common.accountSize}</label>
              <input
                id="dd-account-size"
                className="input"
                type="number"
                min="0"
                step="any"
                value={accountSize}
                onChange={(e) => {
                  setSelectedFirm('custom')
                  setAccountSize(e.target.value)
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="dd-type">{t.drawdown.drawdownType}</label>
              <select
                id="dd-type"
                className="select"
                value={drawdownType}
                onChange={(e) => {
                  setSelectedFirm('custom')
                  setDrawdownType(e.target.value as DrawdownType)
                }}
              >
                <option value="eod">{t.drawdown.types.eod}</option>
                <option value="intraday">{t.drawdown.types.intraday}</option>
                <option value="static">{t.drawdown.types.static}</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="dd-max-limit">{t.drawdown.maxDrawdownLimit}</label>
              <input
                id="dd-max-limit"
                className="input"
                type="number"
                min="0"
                step="any"
                value={maxDrawdownLimit}
                onChange={(e) => {
                  setSelectedFirm('custom')
                  setMaxDrawdownLimit(e.target.value)
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="dd-current-bal">{t.common.currentBalance}</label>
              <input
                id="dd-current-bal"
                className="input"
                type="number"
                min="0"
                step="any"
                value={currentBalance}
                onChange={(e) => setCurrentBalance(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="dd-hwm">
                <span>{drawdownType === 'eod' ? t.drawdown.eodPeak
                  : drawdownType === 'intraday' ? t.drawdown.intradayPeak : t.drawdown.highWaterMark}</span>
                <span className="field-hint">{t.common.optional}</span>
              </label>
              <input
                id="dd-hwm"
                className="input"
                type="text"
                inputMode="decimal"
                disabled={drawdownType === 'static'}
                placeholder={drawdownType === 'static' ? '—' : t.common.optional}
                value={drawdownType === 'static' ? '' : highWaterMark}
                onChange={(e) => setHighWaterMark(e.target.value)}
              />
              <span className="field-hint">{t.drawdown.highWaterMarkHint}</span>
            </div>

            <div className="field">
              <label htmlFor="dd-daily-limit">
                <span>{t.drawdown.dailyLossLimit}</span>
                <span className="field-hint">{t.common.optional}</span>
              </label>
              <input
                id="dd-daily-limit"
                className="input"
                type="text"
                inputMode="decimal"
                aria-invalid={invalidDaily}
                aria-describedby="dd-daily-hint"
                value={dailyLossLimit}
                onChange={(e) => {
                  setSelectedFirm('custom')
                  setDailyLossLimit(e.target.value)
                }}
              />
              <span id="dd-daily-hint" className="field-hint">{t.drawdown.dailyHint}</span>
            </div>

            <div className="field">
              <label htmlFor="dd-today-pnl">
                <span>{t.drawdown.todayPnl}</span>
                <span className="field-hint">{t.common.optional}</span>
              </label>
              <input
                id="dd-today-pnl"
                className="input"
                type="text"
                inputMode="decimal"
                value={todayPnl}
                onChange={(e) => setTodayPnl(e.target.value)}
              />
            </div>
          </div>

          <div className="divider" />

          <div className="field-grid two-col">
            <div className="field">
              <label htmlFor="dd-instrument">{t.drawdown.instrument}</label>
              <select
                id="dd-instrument"
                className="select"
                value={instrument}
                onChange={(e) => handleInstrumentChange(e.target.value as InstrumentId)}
              >
                {INSTRUMENT_PRESETS.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.id === 'CUSTOM' ? t.common.custom : inst.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="dd-point-val">{t.drawdown.dollarPerPoint}</label>
              <input
                id="dd-point-val"
                className="input"
                type="number"
                min="0.01"
                step="any"
                value={dollarPerPoint}
                onChange={(e) => {
                  setInstrument('CUSTOM')
                  setDollarPerPoint(e.target.value)
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="dd-sl-pts">{t.drawdown.stopLossPoints}</label>
              <input
                id="dd-sl-pts"
                className="input"
                type="number"
                min={tickSize ?? 0.01}
                step={tickSize ?? 'any'}
                value={stopLossPoints}
                onChange={(e) => setStopLossPoints(e.target.value)}
              />
              {tickSize && <span className="field-hint">{t.drawdown.tickHint.replace('{n}', String(tickSize))}</span>}
            </div>

            <div className="field">
              <label htmlFor="dd-risk-pct">{t.drawdown.riskPct}</label>
              <input
                id="dd-risk-pct"
                className="input"
                type="number"
                min="0"
                max="100"
                step="any"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="card" aria-label={t.common.output}>
          <h3 className="card-title">{t.common.output}</h3>
          {!result ? (
            <p className="text-danger" role="alert">{invalidDaily ? t.drawdown.invalidDaily : t.drawdown.invalid}</p>
          ) : (
            <>
              <p className="result-note">{t.drawdown.note}</p>
              <div className="kpi-grid">
                <div className="kpi-box hero">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="kpi-label">{t.drawdown.results.buffer}</span>
                    <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
                  </div>
                  <div className="kpi-value">
                    {fmtMoney(result.bufferDollars, 2)}{' '}
                    <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      ({fmtPct(result.bufferPctOfLimit, 1)} {t.drawdown.ofLimit} · {fmtPct(result.bufferPctOfBalance, 2)} {t.drawdown.ofBalance})
                    </span>
                  </div>
                  <div className="meter-track" aria-hidden="true">
                    <div
                      className="meter-fill"
                      style={{ width: `${healthPct}%`, backgroundColor: meterColor }}
                    />
                  </div>
                </div>

                <div className="kpi-box">
                  <span className="kpi-label">{t.drawdown.results.breachLevel}</span>
                  <span className="kpi-value text-danger">{fmtMoney(result.breachLevel, 2)}</span>
                  <span className="kpi-sub">
                    {t.drawdown.results.effectiveHwm}: {fmtMoney(result.effectiveHighWaterMark, 2)}
                  </span>
                </div>

                <div className="kpi-box">
                  <span className="kpi-label">{t.drawdown.results.dailyRemaining}</span>
                  <span className="kpi-value">
                    {result.dailyRemainingLoss === null
                      ? t.drawdown.results.noDailyLimit
                      : fmtMoney(result.dailyRemainingLoss, 2)}
                  </span>
                  <span className="kpi-sub">
                    {Number(dailyLossLimit) > 0 ? `DLL: ${fmtMoney(Number(dailyLossLimit), 2)}` : '—'}
                  </span>
                </div>

                <div className="kpi-box hero">
                  <span className="kpi-label">{t.drawdown.results.maxContracts}</span>
                  <div className="kpi-value">
                    {result.suggestedMaxContracts}{' '}
                    <span style={{ fontSize: '1rem', fontWeight: 600 }}>
                      {t.drawdown.results.contractsUnit} ({instrument})
                    </span>
                  </div>
                  <span className="kpi-sub">
                    {t.drawdown.results.riskBudget}: {fmtMoney(result.riskBudgetDollars, 2)} ·{' '}
                    {t.drawdown.results.riskPerContract}: {fmtMoney(result.riskPerContractDollars, 2)}
                  </span>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
