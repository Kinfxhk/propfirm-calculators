import { useMemo, useState } from 'react'
import { calculatePayout, parseSteppedCaps } from '../lib/calculators'
import { fmtMoney } from '../lib/format'
import { readNumber, tryInput } from '../lib/inputs'
import type { Translations } from '../lib/i18n'
import { FIRM_PRESETS } from '../lib/presets'
import type { FirmId, FirmPreset, Lang } from '../lib/types'
import { FirmPresetBar } from './FirmPresetBar'

interface PayoutCalcProps {
  t: Translations
  lang: Lang
}

const SAMPLE_CAPS = '1500, 2000, 2500, 3000'
const QUICK_SPLITS = [80, 90, 100]

export function PayoutCalc({ t, lang }: PayoutCalcProps) {
  const [selectedFirm, setSelectedFirm] = useState<FirmId>('tradeify')
  const [accountSize, setAccountSize] = useState<string>('50000')
  const [currentBalance, setCurrentBalance] = useState<string>('54500')
  const [safetyNet, setSafetyNet] = useState<string>('2100')
  const [splitPct, setSplitPct] = useState<string>('90')
  const [maxPayoutCap, setMaxPayoutCap] = useState<string>('2000')
  const [useSteppedCaps, setUseSteppedCaps] = useState<boolean>(false)
  const [steppedCapsRaw, setSteppedCapsRaw] = useState<string>(SAMPLE_CAPS)
  const [cycles, setCycles] = useState<string>('4')
  const [profitPerCycle, setProfitPerCycle] = useState<string>('2000')

  const handleFirmSelect = (preset: FirmPreset) => {
    setSelectedFirm(preset.id)
    if (preset.id === 'custom') return
    setUseSteppedCaps(false)
    setSteppedCapsRaw(SAMPLE_CAPS)
    setAccountSize(String(preset.accountSize))
    setSafetyNet(String(preset.safetyNet))
    setSplitPct(String(preset.payoutSplitPct))
    setMaxPayoutCap(String(preset.maxPayoutCap))
    setCurrentBalance(String(preset.accountSize + preset.safetyNet + 2400))
  }

  const handleReset = () => {
    const tradeify = FIRM_PRESETS[0]
    handleFirmSelect(tradeify)
    setCurrentBalance('54500')
    setCycles('4')
    setProfitPerCycle('2000')
  }

  const steps = useMemo(() => useSteppedCaps
    ? tryInput(() => parseSteppedCaps(steppedCapsRaw))
    : [], [useSteppedCaps, steppedCapsRaw])
  const result = useMemo(() => tryInput(() => calculatePayout({
    accountSize: readNumber(accountSize),
    currentBalance: readNumber(currentBalance),
    safetyNet: readNumber(safetyNet),
    splitPct: readNumber(splitPct),
    maxPayoutCap: readNumber(maxPayoutCap),
    steppedCaps: steps ?? [],
    useSteppedCaps,
    cycles: readNumber(cycles),
    profitPerCycle: readNumber(profitPerCycle),
  })), [
    accountSize,
    currentBalance,
    safetyNet,
    splitPct,
    maxPayoutCap,
    steps,
    useSteppedCaps,
    cycles,
    profitPerCycle,
  ])

  return (
    <div className="panel-body">
      <div className="panel-header">
        <div>
          <h2>{t.payout.title}</h2>
          <p>{t.payout.desc}</p>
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
              <label htmlFor="po-account-size">{t.common.accountSize}</label>
              <input
                id="po-account-size"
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
              <label htmlFor="po-current-bal">{t.common.currentBalance}</label>
              <input
                id="po-current-bal"
                className="input"
                type="number"
                min="0"
                step="any"
                value={currentBalance}
                onChange={(e) => setCurrentBalance(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="po-safety-net">{t.payout.safetyNet}</label>
              <input
                id="po-safety-net"
                className="input"
                type="number"
                min="0"
                step="any"
                value={safetyNet}
                onChange={(e) => {
                  setSelectedFirm('custom')
                  setSafetyNet(e.target.value)
                }}
              />
              <span className="field-hint">{t.payout.safetyNetHint}</span>
            </div>

            <div className="field">
              <label htmlFor="po-split">{t.payout.payoutSplit}</label>
              <div className="segmented" style={{ marginBottom: 4 }}>
                {QUICK_SPLITS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    className="chip-btn"
                    aria-pressed={Number(splitPct) === pct}
                    onClick={() => {
                      setSelectedFirm('custom')
                      setSplitPct(String(pct))
                    }}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
              <input
                id="po-split"
                className="input"
                type="number"
                min="0"
                max="100"
                step="any"
                value={splitPct}
                onChange={(e) => {
                  setSelectedFirm('custom')
                  setSplitPct(e.target.value)
                }}
              />
            </div>
          </div>

          <div className="divider" />

          <div className="field-grid two-col">
            <div className="field">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={useSteppedCaps}
                  onChange={(e) => {
                    setSelectedFirm('custom')
                    setUseSteppedCaps(e.target.checked)
                  }}
                />
                <span>{t.payout.useSteppedCaps}</span>
              </label>

              {!useSteppedCaps ? (
                <>
                  <label htmlFor="po-max-cap">{t.payout.maxPayoutCap}</label>
                  <input
                    id="po-max-cap"
                    className="input"
                    type="number"
                    min="0"
                    step="any"
                    value={maxPayoutCap}
                    onChange={(e) => {
                      setSelectedFirm('custom')
                      setMaxPayoutCap(e.target.value)
                    }}
                  />
                </>
              ) : (
                <>
                  <label htmlFor="po-stepped-caps">{t.payout.steppedCapsLabel}</label>
                  <input
                    id="po-stepped-caps"
                    className="input mono"
                    type="text"
                    aria-invalid={!steps}
                    value={steppedCapsRaw}
                    onChange={(e) => setSteppedCapsRaw(e.target.value)}
                  />
                  <span className="field-hint">{t.payout.steppedCapsHint}</span>
                </>
              )}
            </div>

            <div className="field">
              <label htmlFor="po-cycles">{t.payout.cycles}</label>
              <input
                id="po-cycles"
                className="input"
                type="number"
                min="1"
                max="24"
                step="1"
                value={cycles}
                onChange={(e) => setCycles(e.target.value)}
              />

              <label htmlFor="po-profit-cycle" style={{ marginTop: 8 }}>
                {t.payout.profitPerCycle}
              </label>
              <input
                id="po-profit-cycle"
                className="input"
                type="number"
                step="any"
                value={profitPerCycle}
                onChange={(e) => setProfitPerCycle(e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="card" aria-label={t.common.output}>
          <h3 className="card-title">{t.common.output}</h3>
          {!result ? (
            <p className="text-danger" role="alert">{!steps ? t.payout.invalidCaps : t.payout.invalid}</p>
          ) : (
            <>
              <p className="result-note">{t.payout.note}</p>
              <div className="kpi-grid">
                <div className="kpi-box hero">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="kpi-label">{t.payout.results.netToTrader} ({t.payout.firstCycle})</span>
                    <span
                      className={`status-badge ${result.bufferMet ? 'status-ok' : 'status-warn'}`}
                    >
                      {result.bufferMet
                        ? t.payout.results.bufferMet
                        : `${t.payout.results.bufferShortfall}: ${fmtMoney(result.shortfallToBuffer, 2)}`}
                    </span>
                  </div>
                  <div className="kpi-value text-ok">
                    {fmtMoney(result.firstCycleNetToTrader, 2)}
                  </div>
                  <span className="kpi-sub">
                    {t.payout.results.requiredMinBalance}: {fmtMoney(result.requiredMinBalance, 2)}
                  </span>
                </div>

                <div className="kpi-box">
                  <span className="kpi-label">{t.payout.results.eligibleWithdrawal} ({t.payout.firstCycle})</span>
                  <span className="kpi-value">{fmtMoney(result.firstCycleEligible, 2)}</span>
                </div>

                <div className="kpi-box">
                  <span className="kpi-label">{t.payout.results.postPayoutBalance} ({t.payout.firstCycle})</span>
                  <span className="kpi-value">{fmtMoney(result.firstCyclePostBalance, 2)}</span>
                </div>

                <div className="kpi-box hero">
                  <span className="kpi-label">
                    {t.payout.results.totalNetAcrossCycles} ({result.rows.length})
                  </span>
                  <span className="kpi-value text-ok">{fmtMoney(result.totalNetAcrossCycles, 2)}</span>
                </div>
              </div>

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t.payout.results.cycleCol}</th>
                      <th>{t.payout.results.startBalCol}</th>
                      <th>{t.payout.results.addedProfitCol}</th>
                      <th>{t.payout.results.capCol}</th>
                      <th>{t.payout.results.eligibleCol}</th>
                      <th>{t.payout.results.netCol}</th>
                      <th>{t.payout.results.postBalCol}</th>
                      <th>{t.payout.results.cumNetCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row) => (
                      <tr key={row.cycle}>
                        <td className="mono">#{row.cycle}</td>
                        <td className="num">{fmtMoney(row.startingBalance, 2)}</td>
                        <td className="num">{fmtMoney(row.addedProfit, 2)}</td>
                        <td className="num">
                          {row.capApplied === null ? t.common.noCap : fmtMoney(row.capApplied, 2)}
                        </td>
                        <td className="num">{fmtMoney(row.eligibleWithdrawal, 2)}</td>
                        <td className="num text-ok">{fmtMoney(row.netToTrader, 2)}</td>
                        <td className="num">{fmtMoney(row.postPayoutBalance, 2)}</td>
                        <td className="num">{fmtMoney(row.cumulativeNetToTrader, 2)}</td>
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
