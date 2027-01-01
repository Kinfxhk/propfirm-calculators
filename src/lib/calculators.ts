import type {
  ConsistencyInput,
  ConsistencyResult,
  DrawdownInput,
  DrawdownResult,
  PayoutCycleRow,
  PayoutInput,
  PayoutResult,
} from './types'

function checkedCents(cents: number): number {
  // At 2^46 dollars adjacent floating-point values are more than a cent apart.
  if (!Number.isSafeInteger(cents) || Math.abs(cents) >= 2 ** 46 * 100) {
    throw new RangeError('Amount out of range')
  }
  return cents
}

// Money in cents and percentages in basis points. Reject sub-cent inputs
// instead of rounding a loss or limit in a direction that increases risk.
export function hundredths(value: number): number {
  // Scale the fraction separately so a large whole part cannot create a false half-cent.
  const whole = Math.trunc(value)
  const units = checkedCents(whole * 100 + Math.round((value - whole) * 100))
  if (units / 100 !== value) {
    throw new RangeError('Expected a finite value with at most two decimal places')
  }
  return units
}

function percentage(value: number): number {
  if (value < 0 || value > 100) throw new RangeError('Percentage out of range')
  return hundredths(value)
}

export function calculateDrawdown(input: DrawdownInput): DrawdownResult {
  const account = hundredths(input.accountSize)
  const limit = hundredths(input.maxDrawdownLimit)
  const balance = hundredths(input.currentBalance)
  const daily = input.dailyLossLimit === undefined ? null : hundredths(input.dailyLossLimit)
  const today = hundredths(input.todayPnl ?? 0)
  const pointValue = hundredths(input.dollarPerPoint)
  const stop = hundredths(input.stopLossPoints)
  const risk = percentage(input.riskPctOfBuffer)
  if (account <= 0 || limit <= 0 || balance < 0 || (daily !== null && daily <= 0) ||
      pointValue <= 0 || stop <= 0) {
    throw new RangeError('Invalid drawdown parameters')
  }
  if (input.tickSize !== undefined) {
    const tick = hundredths(input.tickSize)
    if (tick <= 0 || stop % tick !== 0) throw new RangeError('Invalid stop increment')
  }

  let peak = account
  if (input.drawdownType !== 'static') {
    const hwm = hundredths(input.highWaterMark ?? input.currentBalance)
    if (hwm < 0) throw new RangeError('Invalid high-water mark')
    peak = input.drawdownType === 'eod'
      ? Math.max(account, hwm)
      : Math.max(account, hwm, balance)
  }

  const floor = Math.max(0, peak - limit)
  const buffer = Math.max(0, balance - floor)
  const remaining = daily === null ? null : Math.max(0, daily + Math.min(0, today))
  const hardLimit = Math.min(buffer, remaining ?? buffer)
  // Scaled products can exceed the safe integer range even when the result fits.
  const budget = Math.min(Number(BigInt(buffer) * BigInt(risk) / 10000n), hardLimit)
  // The percentage budget is inclusive, but touching either loss boundary breaches it.
  const usable = Math.max(0, Math.min(budget, hardLimit - 1))
  const perContract = checkedCents(Number((BigInt(pointValue) * BigInt(stop) + 99n) / 100n))

  return {
    effectiveHighWaterMark: peak / 100,
    breachLevel: floor / 100,
    bufferDollars: buffer / 100,
    bufferPctOfLimit: buffer / limit * 100,
    bufferPctOfBalance: balance > 0 ? buffer / balance * 100 : 0,
    isBreached: balance <= floor,
    dailyRemainingLoss: remaining === null ? null : remaining / 100,
    riskBudgetDollars: budget / 100,
    riskPerContractDollars: perContract / 100,
    suggestedMaxContracts: Math.floor(usable / perContract),
  }
}

export function parseDailyPnlInput(raw: string): number[] {
  // Only dollar-prefixed amounts opt into grouping. Plain 1,200 remains two days.
  const normalized = raw.replace(/\$[+-]?\d{1,3}(?:,\d{3})+(?!\d)/g,
    (amount) => amount.replaceAll(',', ''))
  return normalized.split(/[\s,;]+/).filter(Boolean).map((token) => {
    if (!/^(?:[+-]?\$?|\$[+-]?)(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(token)) {
      throw new RangeError('Invalid daily PnL')
    }
    return hundredths(Number(token.replace('$', ''))) / 100
  })
}

export function calculateConsistency(input: ConsistencyInput): ConsistencyResult {
  const cap = percentage(input.capPct)
  const strict = input.comparison === 'strict'
  const cents = input.dailyPnls.map(hundredths)
  // Offsetting days can take intermediate sums beyond even the safe integer range.
  const total = checkedCents(Number(cents.reduce((sum, day) => sum + BigInt(day), 0n)))
  const best = cents.reduce((max, day) => Math.max(max, day), 0)
  const bestDayIndex = best > 0 ? cents.indexOf(best) : -1
  let bestDaySharePct = total > 0 ? best * 100 / total : 0
  let target = 0
  let additionalProfitNeeded: number | null = null
  let maxAllowed = 0
  if (cap > 0 && best > 0) {
    // Strict requires the first cent above the ratio, inclusive takes its ceiling.
    const numerator = BigInt(best) * 10000n
    const divisor = BigInt(cap)
    target = checkedCents(Number(strict ? numerator / divisor + 1n : (numerator + divisor - 1n) / divisor))
    additionalProfitNeeded = checkedCents(Math.max(0, target - total)) / 100
    if (total > 0) {
      const scaledTotal = BigInt(total) * divisor
      maxAllowed = Number((scaledTotal - (strict ? 1n : 0n)) / 10000n)
      if (numerator === scaledTotal) bestDaySharePct = input.capPct
    }
  }

  return {
    daysCount: cents.length,
    totalNetProfit: total / 100,
    bestDayPnl: best / 100,
    bestDayIndex,
    bestDaySharePct,
    passed: total > 0 && total >= target,
    additionalProfitNeeded,
    targetTotalProfit: target / 100,
    maxAllowedBestDayAtCurrent: maxAllowed / 100,
    breakdown: cents.map((day, idx) => ({
      dayIndex: idx + 1,
      pnl: day / 100,
      sharePct: total > 0 ? day * 100 / total : 0,
      isBestDay: idx === bestDayIndex,
    })),
  }
}

export function parseSteppedCaps(raw: string): (number | null)[] {
  if (/^[,;]|[,;]\s*[,;]/.test(raw.trim())) throw new RangeError('Missing step')
  const tokens = raw.trim().split(/[\s,;]+/).filter(Boolean)
  if (!tokens.length) throw new RangeError('Missing stepped caps')
  return tokens.map((token) => {
    if (/^(unlimited|none|∞)$/i.test(token)) return null
    const cap = Number(token.replace(/^\$/, ''))
    if (!/^\$?\d+(?:\.\d{1,2})?$/.test(token) || hundredths(cap) <= 0) {
      throw new RangeError('Invalid stepped cap')
    }
    return cap
  })
}

export function calculatePayout(input: PayoutInput): PayoutResult {
  const account = hundredths(input.accountSize)
  const balance = hundredths(input.currentBalance)
  const safetyNet = hundredths(input.safetyNet)
  const split = percentage(input.splitPct)
  const profit = hundredths(input.profitPerCycle)
  const { cycles } = input
  if (account <= 0 || balance < 0 || safetyNet < 0 ||
      !Number.isInteger(cycles) || cycles < 1 || cycles > 24) {
    throw new RangeError('Invalid payout parameters')
  }

  // The fixed-cap input explicitly labels 0 as uncapped. In a stepped
  // schedule only an explicit unlimited keyword produces a null entry.
  const caps = input.useSteppedCaps
    ? input.steppedCaps
    : [input.maxPayoutCap === 0 ? null : input.maxPayoutCap]
  if (!caps.length) throw new RangeError('Missing payout cap')
  const limits = caps.map((cap) => {
    if (cap === null) return null
    if (cap === undefined || cap <= 0) throw new RangeError('Invalid payout cap')
    return hundredths(cap)
  })

  const required = checkedCents(account + safetyNet)
  const rows: PayoutCycleRow[] = []
  let running = balance
  let cumulativeNet = 0
  for (let i = 0; i < cycles; i++) {
    const added = i === 0 ? 0 : profit
    const before = checkedCents(running + added)
    const cap = limits[Math.min(i, limits.length - 1)]
    const available = Math.max(0, before - required)
    const gross = Math.min(available, cap ?? available)
    const net = Number((BigInt(gross) * BigInt(split) + 5000n) / 10000n)
    const after = before - gross
    cumulativeNet = checkedCents(cumulativeNet + net)
    rows.push({
      cycle: i + 1,
      startingBalance: running / 100,
      addedProfit: added / 100,
      balanceBeforePayout: before / 100,
      requiredMinBalance: required / 100,
      capApplied: cap === null ? null : cap / 100,
      eligibleWithdrawal: gross / 100,
      netToTrader: net / 100,
      postPayoutBalance: after / 100,
      cumulativeNetToTrader: cumulativeNet / 100,
      bufferMet: before >= required,
      shortfallToBuffer: checkedCents(Math.max(0, required - before)) / 100,
    })
    running = after
  }

  return {
    requiredMinBalance: required / 100,
    currentProfitAboveAccount: (balance - account) / 100,
    bufferMet: balance >= required,
    shortfallToBuffer: Math.max(0, required - balance) / 100,
    firstCycleEligible: rows[0].eligibleWithdrawal,
    firstCycleNetToTrader: rows[0].netToTrader,
    firstCyclePostBalance: rows[0].postPayoutBalance,
    totalNetAcrossCycles: cumulativeNet / 100,
    rows,
  }
}
