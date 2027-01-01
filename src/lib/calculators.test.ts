import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateConsistency,
  calculateDrawdown,
  calculatePayout,
  parseDailyPnlInput,
  parseSteppedCaps,
} from './calculators.ts'
import { fmtShare } from './format.ts'
import { readNumber, readOptional, tryInput } from './inputs.ts'
import { FIRM_PRESETS, INSTRUMENT_PRESETS } from './presets.ts'

test('Drawdown: EOD Trailing with profit above account size', () => {
  const res = calculateDrawdown({
    accountSize: 50000,
    drawdownType: 'eod',
    maxDrawdownLimit: 2000,
    currentBalance: 51500,
    highWaterMark: 52000,
    dailyLossLimit: 1000,
    todayPnl: -300,
    dollarPerPoint: 2, // MNQ
    stopLossPoints: 20, // $40/contract
    riskPctOfBuffer: 10, // 10% of $1,500 = $150 -> floor(150/40) = 3 contracts
  })

  assert.equal(res.effectiveHighWaterMark, 52000)
  assert.equal(res.breachLevel, 50000)
  assert.equal(res.bufferDollars, 1500)
  assert.equal(res.bufferPctOfLimit, 75)
  assert.equal(res.isBreached, false)
  assert.equal(res.dailyRemainingLoss, 700)
  assert.equal(res.riskBudgetDollars, 150)
  assert.equal(res.riskPerContractDollars, 40)
  assert.equal(res.suggestedMaxContracts, 3)
})

test('Drawdown: Static ignores high-water mark', () => {
  const res = calculateDrawdown({
    accountSize: 100000,
    drawdownType: 'static',
    maxDrawdownLimit: 10000,
    currentBalance: 103000,
    highWaterMark: 108000,
    dailyLossLimit: 5000,
    todayPnl: 200,
    dollarPerPoint: 5, // MES
    stopLossPoints: 20,
    riskPctOfBuffer: 20,
  })

  assert.equal(res.effectiveHighWaterMark, 100000)
  assert.equal(res.breachLevel, 90000)
  assert.equal(res.bufferDollars, 13000)
  assert.equal(res.dailyRemainingLoss, 5000)
  assert.equal(res.suggestedMaxContracts, 26)
})

test('Consistency: exact additional profit needed formula bestDay / capPct - totalProfit', () => {
  // Best day = 1200, total = 2400 -> 50% share; cap = 30%
  // Target total = 1200 / 0.30 = 4000; additional needed = 4000 - 2400 = 1600
  const res = calculateConsistency({
    dailyPnls: [1200, 600, 600],
    capPct: 30,
  })

  assert.equal(res.totalNetProfit, 2400)
  assert.equal(res.bestDayPnl, 1200)
  assert.equal(res.bestDaySharePct, 50)
  assert.equal(res.passed, false)
  assert.equal(res.targetTotalProfit, 4000)
  assert.equal(res.additionalProfitNeeded, 1600)
})

test('Consistency: passing case & bulk parser', () => {
  const parsed = parseDailyPnlInput('$500, -100\n600; 400 +600')
  assert.deepEqual(parsed, [500, -100, 600, 400, 600])

  const res = calculateConsistency({
    dailyPnls: parsed,
    capPct: 30,
  })
  // Total = 2000, best = 600 -> 30% <= 30% -> PASS
  assert.equal(res.totalNetProfit, 2000)
  assert.equal(res.bestDayPnl, 600)
  assert.equal(res.bestDaySharePct, 30)
  assert.equal(res.passed, true)
  assert.equal(res.additionalProfitNeeded, 0)
})

test('Payout: buffer lock, split, and stepped multi-cycle caps', () => {
  const caps = parseSteppedCaps('1500, 2000, 2500')
  assert.deepEqual(caps, [1500, 2000, 2500])

  const res = calculatePayout({
    accountSize: 50000,
    currentBalance: 54500,
    safetyNet: 2100, // min retained = 52100 -> available cycle 1 = 2400
    splitPct: 90,
    maxPayoutCap: 2000,
    steppedCaps: caps,
    useSteppedCaps: true,
    cycles: 3,
    profitPerCycle: 2000,
  })

  assert.equal(res.requiredMinBalance, 52100)
  assert.equal(res.bufferMet, true)
  // Cycle 1: 54500 - 52100 = 2400 available, capped at 1500 -> net 1350, post = 53000
  assert.equal(res.firstCycleEligible, 1500)
  assert.equal(res.firstCycleNetToTrader, 1350)
  assert.equal(res.firstCyclePostBalance, 53000)

  // Cycle 2: 53000 + 2000 = 55000, available = 2900, capped at 2000 -> net 1800, post = 53000
  assert.equal(res.rows[1].eligibleWithdrawal, 2000)
  assert.equal(res.rows[1].netToTrader, 1800)
  assert.equal(res.rows[1].postPayoutBalance, 53000)

  // Cycle 3: 53000 + 2000 = 55000, available = 2900, capped at 2500 -> net 2250, post = 52500
  assert.equal(res.rows[2].eligibleWithdrawal, 2500)
  assert.equal(res.rows[2].netToTrader, 2250)
  assert.equal(res.rows[2].postPayoutBalance, 52500)
  assert.equal(res.totalNetAcrossCycles, 5400)
})

test('Presets: no blacklisted prop firms present', () => {
  const blacklist = [
    'goat funded',
    'blue guardian',
    'uprofit',
    'topone',
    'funded futures family',
    'alpha futures',
    'elite trader funding',
    'ticktick',
    'ck prop',
    'ck capital',
    'leeloo',
    'propshoptrader',
    'fxify',
    'holaprime',
    'oneup',
  ]
  const serialized = JSON.stringify(FIRM_PRESETS).toLowerCase()
  for (const banned of blacklist) {
    assert.equal(serialized.includes(banned), false, `Found banned firm: ${banned}`)
  }
})

const drawdown = {
  accountSize: 50000, maxDrawdownLimit: 2000, currentBalance: 50000, highWaterMark: 50000,
  drawdownType: 'eod' as const, dailyLossLimit: 1000, todayPnl: -1000,
  dollarPerPoint: 2, stopLossPoints: 20, riskPctOfBuffer: 10,
}

test('Drawdown: exhausted or nearly exhausted daily allowance constrains sizing', () => {
  for (const [todayPnl, budget, contracts] of [
    [-1100, 0, 0], [-1000, 0, 0], [-961, 39, 0], [-960, 40, 0],
    [-959.99, 40.01, 1], [-920, 80, 1], [-910, 90, 2], [500, 200, 5],
  ]) {
    const r = calculateDrawdown({ ...drawdown, todayPnl })
    assert.equal(r.riskBudgetDollars, budget)
    assert.equal(r.suggestedMaxContracts, contracts)
  }
})

test('Drawdown: omitted limit leaves risk budget intact, invalid limits stop calculation', () => {
  const r = calculateDrawdown({ ...drawdown, dailyLossLimit: undefined })
  assert.equal(r.dailyRemainingLoss, null)
  assert.equal(r.riskBudgetDollars, 200)
  assert.equal(r.suggestedMaxContracts, 5)
  for (const dailyLossLimit of [0, -1, NaN, Infinity]) {
    assert.throws(() => calculateDrawdown({ ...drawdown, dailyLossLimit }), RangeError)
  }
})

test('Drawdown: preset stops must span whole ticks, including decimal tick sizes', () => {
  const input = { ...drawdown, dailyLossLimit: undefined }
  const mnq = INSTRUMENT_PRESETS.find((p) => p.id === 'MNQ')!
  for (const stopLossPoints of [0.01, 0.26]) {
    assert.throws(() => calculateDrawdown({ ...input, ...mnq, stopLossPoints }), RangeError)
  }
  assert.equal(calculateDrawdown({ ...input, ...mnq, stopLossPoints: 0.25 }).riskPerContractDollars, 0.5)
  assert.equal(calculateDrawdown({ ...input, tickSize: 0.1, stopLossPoints: 0.3 }).riskPerContractDollars, 0.6)
  assert.equal(calculateDrawdown({ ...input, stopLossPoints: 0.01 }).riskPerContractDollars, 0.02)
})

test('Drawdown: large products still floor budgets and ceil stop risk to cents', () => {
  const r = calculateDrawdown({ ...drawdown, dailyLossLimit: undefined,
    currentBalance: 10_000_048_000.01, riskPctOfBuffer: 99.99,
    dollarPerPoint: 1_000_000.01, stopLossPoints: 1_000_000.01 })
  assert.equal(r.riskBudgetDollars, 9_999_000_000)
  assert.equal(r.riskPerContractDollars, 1_000_000_020_000.01)
})

test('Drawdown: even 100% risk must leave room above the floor', () => {
  const input = { ...drawdown, riskPctOfBuffer: 100, dailyLossLimit: undefined }
  assert.equal(calculateDrawdown(input).suggestedMaxContracts, 49)
  assert.equal(calculateDrawdown({ ...input, currentBalance: 48000 }).suggestedMaxContracts, 0)
  assert.equal(calculateDrawdown({ ...input, currentBalance: 48000.10, dollarPerPoint: 0.10,
    stopLossPoints: 1 }).suggestedMaxContracts, 0)
})

test('Drawdown: floor clamps at zero when limit exceeds account peak', () => {
  const active = calculateDrawdown({
    ...drawdown,
    accountSize: 1000,
    maxDrawdownLimit: 2000,
    currentBalance: 500,
    highWaterMark: 1000,
    dailyLossLimit: undefined,
    riskPctOfBuffer: 100,
  })
  assert.equal(active.breachLevel, 0)
  assert.equal(active.bufferDollars, 500)
  assert.equal(active.isBreached, false)
  assert.equal(active.suggestedMaxContracts, 12)

  const wiped = calculateDrawdown({
    ...drawdown,
    accountSize: 1000,
    maxDrawdownLimit: 2000,
    currentBalance: 0,
    highWaterMark: 1000,
    dailyLossLimit: undefined,
    riskPctOfBuffer: 100,
  })
  assert.equal(wiped.breachLevel, 0)
  assert.equal(wiped.bufferDollars, 0)
  assert.equal(wiped.isBreached, true)
  assert.equal(wiped.suggestedMaxContracts, 0)
})

test('Drawdown: only intraday advances with an unconfirmed peak', () => {
  const input = { ...drawdown, currentBalance: 51500 }
  for (const [drawdownType, expected] of [['eod', 48000], ['intraday', 49500], ['static', 48000]] as const) {
    assert.equal(calculateDrawdown({ ...input, drawdownType }).breachLevel, expected)
  }
  assert.equal(calculateDrawdown({ ...input, highWaterMark: undefined }).breachLevel, 49500)
  assert.equal(calculateDrawdown({ ...input, highWaterMark: 49000 }).breachLevel, 48000)
})

const payout = {
  accountSize: 50000, currentBalance: 54500, safetyNet: 2100, splitPct: 90,
  useSteppedCaps: true, steppedCaps: [1500, 2000], cycles: 3, profitPerCycle: 3000,
}

test('Payout: final step repeats even with trailing separators', () => {
  for (const raw of ['1500, 2000', '1500, 2000 ', '1500, 2000,', ' 1500; 2000, \n']) {
    const steppedCaps = parseSteppedCaps(raw)
    assert.deepEqual(steppedCaps, [1500, 2000])
    const third = calculatePayout({ ...payout, steppedCaps }).rows[2]
    assert.equal(third.eligibleWithdrawal, 2000)
    assert.equal(third.netToTrader, 1800)
    assert.equal(third.postPayoutBalance, 55000)
  }
})

test('Payout: invalid steps cannot silently remove a cap or shift the schedule', () => {
  for (const raw of ['', ' , ; ', '1500, ,2000', '1500, -1', '0', '1500, oops, 2000', 'Infinity', '$']) {
    assert.throws(() => parseSteppedCaps(raw), RangeError)
  }
  for (const steppedCaps of [[], [0], [-1], [NaN]]) {
    assert.throws(() => calculatePayout({ ...payout, steppedCaps }), RangeError)
  }
  for (const unlimited of ['unlimited', 'None', '∞']) {
    const steppedCaps = parseSteppedCaps('1500, 2000, ' + unlimited)
    const third = calculatePayout({ ...payout, steppedCaps }).rows[2]
    assert.equal(third.capApplied, null)
    assert.equal(third.eligibleWithdrawal, 4900)
  }
})

test('Payout: shortfalls and losing cycles never produce negative withdrawals', () => {
  const r = calculatePayout({ ...payout, currentBalance: 52000, profitPerCycle: -500 })
  assert.equal(r.shortfallToBuffer, 100)
  assert.equal(r.firstCycleEligible, 0)
  assert.equal(r.rows[2].shortfallToBuffer, 1100)
  assert.equal(r.rows[2].postPayoutBalance, 51000)
  assert.equal(r.totalNetAcrossCycles, 0)
})

test('Payout: trader split does not change the gross deduction', () => {
  for (const splitPct of [0, 100]) {
    const r = calculatePayout({ ...payout, splitPct })
    assert.equal(r.firstCycleEligible, 1500)
    assert.equal(r.firstCycleNetToTrader, splitPct === 0 ? 0 : 1500)
    assert.equal(r.firstCyclePostBalance, 53000)
  }
})

test('Payout: a split just below half a cent rounds down even for large balances', () => {
  const r = calculatePayout({ ...payout, cycles: 1, useSteppedCaps: false, maxPayoutCap: 0,
    currentBalance: 10_000_052_150.01, splitPct: 99.99 })
  assert.equal(r.firstCycleEligible, 10_000_000_050.01)
  assert.equal(r.firstCycleNetToTrader, 9_999_000_050)
})

test('Payout: reject retained balances and cumulative payouts that lose cents', () => {
  assert.throws(() => calculatePayout({ ...payout, accountSize: 50_000_000_000_000,
    safetyNet: 50_000_000_000_000.01 }), RangeError)
  assert.throws(() => calculatePayout({ ...payout, splitPct: 100, profitPerCycle: 50_000_000_000_000,
    useSteppedCaps: false, maxPayoutCap: 0 }), RangeError)
})

test('Consistency: currency grouping is explicit, plain commas separate days', () => {
  assert.deepEqual(parseDailyPnlInput('$1,200 -400'), [1200, -400])
  assert.deepEqual(parseDailyPnlInput('$1,200.50, -$400'), [1200.5, -400])
  assert.deepEqual(parseDailyPnlInput('-$1,200,500.25; +$400'), [-1200500.25, 400])
  assert.deepEqual(parseDailyPnlInput('1,200,300,-20'), [1, 200, 300, -20])
  assert.throws(() => parseDailyPnlInput('500, oops, -400'), RangeError)
})

test('Consistency: retain ratios above 100%, no green zero without positive profit', () => {
  assert.equal(calculateConsistency({ dailyPnls: [200, -100], capPct: 30 }).bestDaySharePct, 200)
  for (const dailyPnls of [[], [0], [-100], [500, -600], [500, -500]]) {
    const r = calculateConsistency({ dailyPnls, capPct: 30 })
    assert.equal(r.passed, false)
    assert.notEqual(r.additionalProfitNeeded, 0)
  }
  assert.throws(() => calculateConsistency({ dailyPnls: [100], capPct: NaN }), RangeError)
})

test('Consistency: minimum additional cents pass on back-substitution with best unchanged', () => {
  const r = calculateConsistency({ dailyPnls: [100], capPct: 30 })
  assert.equal(r.additionalProfitNeeded, 233.34)
  assert.equal(r.targetTotalProfit, 333.34)
  for (const [last, passed] of [[33.34, true], [33.33, false]] as const) {
    assert.equal(calculateConsistency({ dailyPnls: [100, 100, 100, last], capPct: 30 }).passed, passed)
  }
})

test('Consistency: strict comparison needs one extra cent at equality', () => {
  const input = { dailyPnls: [100, 100], capPct: 50 }
  assert.equal(calculateConsistency({ ...input, comparison: 'inclusive' }).passed, true)
  const r = calculateConsistency({ ...input, comparison: 'strict' })
  assert.equal(r.passed, false)
  assert.equal(r.additionalProfitNeeded, 0.01)
  assert.equal(calculateConsistency({ ...input, dailyPnls: [100, 100, 0.01], comparison: 'strict' }).passed, true)
  assert.equal(calculateConsistency({ dailyPnls: [0.07, 0.07], capPct: 50 }).additionalProfitNeeded, 0)
})

test('Consistency: strict maximum stays one cent below an exact large cap', () => {
  const r = calculateConsistency({ dailyPnls: [5_000_000_000, 5_000_000_000],
    capPct: 100, comparison: 'strict' })
  assert.equal(r.maxAllowedBestDayAtCurrent, 9_999_999_999.99)
})

test('Forms: validate decimal places before conversion can round away extra digits', () => {
  for (const value of ['1.000', '30.00000000000000001', '0.' + '0'.repeat(330) + '1']) {
    assert.ok(Number.isNaN(readNumber(value)))
  }
  assert.equal(readNumber(' -.05 '), -0.05)
  assert.equal(readNumber('10.'), 10)
})

test('Consistency: large exact cents round-trip without a false half-cent', () => {
  const days = parseDailyPnlInput('35184372088832.02 -35184372088832.01')
  assert.equal(calculateConsistency({ dailyPnls: days, capPct: 100 }).totalNetProfit, 0.01)
  assert.throws(() => parseDailyPnlInput('70368744177664.01'), RangeError)
})

test('Consistency: only the final sum must fit, even when intermediate cents exceed safe integers', () => {
  const large = 50_000_000_000_000
  for (const dailyPnls of [
    [large, large, 0.01, -large, -large],
    [-large, -large, 0.01, large, large],
    [large, -large, large, -large, 0.01],
  ]) {
    const result = calculateConsistency({ dailyPnls, capPct: 100 })
    assert.equal(result.totalNetProfit, 0.01)
    assert.equal(result.bestDayIndex, dailyPnls.indexOf(large))
    assert.deepEqual(result.breakdown.map(day => day.pnl), dailyPnls)
  }
  assert.throws(() => calculateConsistency({ dailyPnls: [large, large], capPct: 100 }), RangeError)
  assert.throws(() => calculateConsistency({ dailyPnls: [2 ** 46, -(2 ** 46)], capPct: 100 }), RangeError)
})

test('Forms: only empty optional fields are omitted, invalid values suppress results', () => {
  assert.equal(readOptional('  '), undefined)
  assert.equal(readOptional('0'), 0)
  for (const raw of ['0', '-20', 'invalid', '0.001']) {
    const dailyLossLimit = readOptional(raw)
    assert.equal(tryInput(() => calculateDrawdown({ ...drawdown, dailyLossLimit })), null)
  }
  const capPct = readNumber('')
  assert.equal(tryInput(() => calculateConsistency({ dailyPnls: [100], capPct })), null)
  assert.equal(calculateConsistency({ dailyPnls: [100], capPct: 0 }).additionalProfitNeeded, null)
})

test('Consistency: a rounded percentage must not hide the side of the cap', () => {
  assert.equal(fmtShare(10000 / 333.33, 30), '> 30.00%')
  assert.equal(fmtShare(10000 / 333.34, 30), '< 30.00%')
  assert.equal(fmtShare(30, 30), '30.00%')
  assert.equal(fmtShare(200, 30), '200.00%')
  const r = calculateConsistency({ dailyPnls: [60_000_000_000_000.02], capPct: 100 })
  assert.equal(fmtShare(r.bestDaySharePct, 100), '100.00%')
})

test('Payout: a fixed cap ignores old steps and only an explicit zero disables it', () => {
  const fixed = { ...payout, useSteppedCaps: false, maxPayoutCap: 2000 }
  assert.equal(calculatePayout(fixed).firstCycleEligible, 2000)
  assert.equal(calculatePayout({ ...fixed, maxPayoutCap: 0 }).firstCycleEligible, 2400)
  assert.throws(() => calculatePayout({ ...fixed, maxPayoutCap: NaN }), RangeError)
})

test('Presets: every firm example includes a date, bilingual scope and reference', () => {
  for (const preset of FIRM_PRESETS.filter((firm) => firm.id !== 'custom')) {
    assert.ok(preset.example)
    assert.match(preset.example.illustrationDate, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(preset.example.planStage.en && preset.example.planStage['zh-HK'])
    assert.equal(new URL(preset.example.sourceUrl).protocol, 'https:')
    assert.ok(preset.dailyLossLimit === undefined || preset.dailyLossLimit > 0)
  }
})

test('Presets: 2026-12 Apex 50K, Vest 50K, and FTMO Futures never overstate drawdown', () => {
  const apexEval = FIRM_PRESETS.find((f) => f.id === 'apex')
  const apexInstant = FIRM_PRESETS.find((f) => f.id === 'apex_instant')
  const vestInstant = FIRM_PRESETS.find((f) => f.id === 'vest')
  const ftmoFut = FIRM_PRESETS.find((f) => f.id === 'ftmo')
  assert.equal(apexEval?.maxDrawdownLimit, 2000)
  assert.equal(apexInstant?.maxDrawdownLimit, 1500)
  assert.equal(apexInstant?.dailyLossLimit, 1000)
  assert.equal(vestInstant?.maxDrawdownLimit, 2000)
  assert.equal(vestInstant?.dailyLossLimit, undefined)
  assert.equal(ftmoFut?.drawdownType, 'eod')
})

test('Presets: Apex strictly excludes a best day equal to the illustrated cap', () => {
  const apex = FIRM_PRESETS.find((f) => f.id === 'apex')!
  const r = calculateConsistency({ dailyPnls: [300, 300, 200, 200],
    capPct: apex.consistencyPct, comparison: apex.consistencyComparison })
  assert.equal(r.passed, false)
  assert.equal(r.additionalProfitNeeded, 0.01)
})
