import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateConsistency,
  calculateDrawdown,
  calculatePayout,
  parseDailyPnlInput,
  parseSteppedCaps,
} from './calculators.ts'
import { FIRM_PRESETS } from './presets.ts'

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
