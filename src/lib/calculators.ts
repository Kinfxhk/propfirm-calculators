import type {
  ConsistencyInput,
  ConsistencyResult,
  DrawdownInput,
  DrawdownResult,
  PayoutCycleRow,
  PayoutInput,
  PayoutResult,
} from './types'

const EPSILON = 1e-9

function safeNum(n: number | undefined, fallback = 0): number {
  return typeof n === 'number' && Number.isFinite(n) ? n : fallback
}

export function calculateDrawdown(input: DrawdownInput): DrawdownResult {
  const accountSize = Math.max(0, safeNum(input.accountSize))
  const maxDrawdownLimit = Math.max(0, safeNum(input.maxDrawdownLimit))
  const currentBalance = Math.max(0, safeNum(input.currentBalance))
  const rawHwm = safeNum(input.highWaterMark, 0)

  const effectiveHighWaterMark =
    input.drawdownType === 'static'
      ? accountSize
      : Math.max(accountSize, currentBalance, rawHwm)

  const breachLevel = Math.max(0, effectiveHighWaterMark - maxDrawdownLimit)
  const rawBuffer = currentBalance - breachLevel
  const isBreached = rawBuffer <= 0
  const bufferDollars = Math.max(0, rawBuffer)

  const bufferPctOfLimit =
    maxDrawdownLimit > 0 ? (bufferDollars / maxDrawdownLimit) * 100 : 0
  const bufferPctOfBalance =
    currentBalance > 0 ? (bufferDollars / currentBalance) * 100 : 0

  const dailyLossLimit = Math.max(0, safeNum(input.dailyLossLimit, 0))
  const todayPnl = safeNum(input.todayPnl, 0)
  let dailyRemainingLoss: number | null = null
  if (dailyLossLimit > 0) {
    // If todayPnl is negative, it consumes daily loss budget; if positive, full daily loss limit remains.
    const usedLoss = todayPnl < 0 ? Math.abs(todayPnl) : 0
    const rawDailyRemaining = Math.max(0, dailyLossLimit - usedLoss)
    dailyRemainingLoss = Math.min(rawDailyRemaining, bufferDollars)
  }

  const dollarPerPoint = Math.max(0, safeNum(input.dollarPerPoint, 0))
  const stopLossPoints = Math.max(0, safeNum(input.stopLossPoints, 0))
  const riskPct = Math.max(0, Math.min(100, safeNum(input.riskPctOfBuffer, 0)))

  const riskBudgetDollars = bufferDollars * (riskPct / 100)
  const riskPerContractDollars = dollarPerPoint * stopLossPoints

  const suggestedMaxContracts =
    riskPerContractDollars > 0 && riskBudgetDollars > 0
      ? Math.floor((riskBudgetDollars + EPSILON) / riskPerContractDollars)
      : 0

  return {
    effectiveHighWaterMark,
    breachLevel,
    bufferDollars,
    bufferPctOfLimit,
    bufferPctOfBalance,
    isBreached,
    dailyRemainingLoss,
    riskBudgetDollars,
    riskPerContractDollars,
    suggestedMaxContracts,
  }
}

export function parseDailyPnlInput(raw: string): number[] {
  if (!raw.trim()) return []
  // Split on newlines, semicolons, tabs, spaces, or commas (that are not thousands separators inside $1,200)
  // First normalize newlines/semicolons/tabs to spaces, then split on whitespace or commas followed by space/non-3-digits
  const tokens = raw
    .replace(/[\n\r;\t]+/g, ' ')
    .split(/[\s,]+/)
    .map((token) => token.replace(/[$,+]/g, '').trim())
    .filter((token) => token.length > 0)

  const numbers: number[] = []
  for (const token of tokens) {
    const parsed = Number(token)
    if (Number.isFinite(parsed)) {
      numbers.push(parsed)
    }
  }
  return numbers
}

export function calculateConsistency(input: ConsistencyInput): ConsistencyResult {
  const dailyPnls = input.dailyPnls.filter((n) => Number.isFinite(n))
  const capPct = Math.max(0, Math.min(100, safeNum(input.capPct, 30)))

  const daysCount = dailyPnls.length
  const totalNetProfit = dailyPnls.reduce((acc, v) => acc + v, 0)

  let bestDayPnl = 0
  let bestDayIndex = -1
  dailyPnls.forEach((pnl, idx) => {
    if (bestDayIndex === -1 || pnl > bestDayPnl) {
      bestDayPnl = pnl
      bestDayIndex = idx
    }
  })

  if (daysCount === 0) {
    return {
      daysCount: 0,
      totalNetProfit: 0,
      bestDayPnl: 0,
      bestDayIndex: -1,
      bestDaySharePct: 0,
      passed: false,
      additionalProfitNeeded: 0,
      targetTotalProfit: 0,
      maxAllowedBestDayAtCurrent: 0,
      breakdown: [],
    }
  }

  const bestDaySharePct =
    totalNetProfit > 0 && bestDayPnl > 0
      ? (bestDayPnl / totalNetProfit) * 100
      : 0

  // If capPct === 0, consistency rule is disabled (pass when net profit > 0)
  const ruleDisabled = capPct <= 0
  const passed =
    totalNetProfit > 0 &&
    (ruleDisabled || bestDayPnl <= 0 || bestDaySharePct <= capPct + EPSILON)

  let targetTotalProfit = 0
  let additionalProfitNeeded = 0

  if (!ruleDisabled && bestDayPnl > 0) {
    targetTotalProfit = bestDayPnl / (capPct / 100)
    if (!passed) {
      additionalProfitNeeded = Math.max(0, targetTotalProfit - totalNetProfit)
    }
  }

  const maxAllowedBestDayAtCurrent =
    !ruleDisabled && totalNetProfit > 0 ? totalNetProfit * (capPct / 100) : 0

  const breakdown = dailyPnls.map((pnl, idx) => ({
    dayIndex: idx + 1,
    pnl,
    sharePct: totalNetProfit > 0 ? (pnl / totalNetProfit) * 100 : 0,
    isBestDay: idx === bestDayIndex && bestDayPnl > 0,
  }))

  return {
    daysCount,
    totalNetProfit,
    bestDayPnl,
    bestDayIndex,
    bestDaySharePct,
    passed,
    additionalProfitNeeded,
    targetTotalProfit,
    maxAllowedBestDayAtCurrent,
    breakdown,
  }
}

export function parseSteppedCaps(raw: string): number[] {
  if (!raw.trim()) return []
  return raw
    .split(/[\s,;]+/)
    .map((s) => Number(s.replace(/[$,]/g, '').trim()))
    .filter((n) => Number.isFinite(n) && n >= 0)
}

export function calculatePayout(input: PayoutInput): PayoutResult {
  const accountSize = Math.max(0, safeNum(input.accountSize))
  const currentBalance = Math.max(0, safeNum(input.currentBalance))
  const safetyNet = Math.max(0, safeNum(input.safetyNet))
  const splitPct = Math.max(0, Math.min(100, safeNum(input.splitPct, 80)))
  const maxPayoutCap = Math.max(0, safeNum(input.maxPayoutCap, 0))
  const cycles = Math.max(1, Math.min(24, Math.floor(safeNum(input.cycles, 1))))
  const profitPerCycle = safeNum(input.profitPerCycle, 0)
  const steppedCaps = input.steppedCaps.filter((n) => Number.isFinite(n) && n >= 0)

  const requiredMinBalance = accountSize + safetyNet
  const currentProfitAboveAccount = currentBalance - accountSize
  const initialBufferMet = currentBalance >= requiredMinBalance - EPSILON
  const initialShortfall = Math.max(0, requiredMinBalance - currentBalance)

  const rows: PayoutCycleRow[] = []
  let runningBalance = currentBalance
  let cumulativeNet = 0

  for (let i = 0; i < cycles; i++) {
    const cycle = i + 1
    const startingBalance = runningBalance
    const addedProfit = i === 0 ? 0 : profitPerCycle
    const balanceBeforePayout = startingBalance + addedProfit

    const capForCycle = input.useSteppedCaps
      ? steppedCaps.length > 0
        ? steppedCaps[Math.min(i, steppedCaps.length - 1)]
        : 0
      : maxPayoutCap

    const rawAvailable = Math.max(0, balanceBeforePayout - requiredMinBalance)
    const eligibleWithdrawal =
      capForCycle > 0 ? Math.min(rawAvailable, capForCycle) : rawAvailable
    const netToTrader = eligibleWithdrawal * (splitPct / 100)
    const postPayoutBalance = balanceBeforePayout - eligibleWithdrawal
    cumulativeNet += netToTrader

    const bufferMet = balanceBeforePayout >= requiredMinBalance - EPSILON
    const shortfallToBuffer = Math.max(0, requiredMinBalance - balanceBeforePayout)

    rows.push({
      cycle,
      startingBalance,
      addedProfit,
      balanceBeforePayout,
      requiredMinBalance,
      capApplied: capForCycle > 0 ? capForCycle : null,
      eligibleWithdrawal,
      netToTrader,
      postPayoutBalance,
      cumulativeNetToTrader: cumulativeNet,
      bufferMet,
      shortfallToBuffer,
    })

    runningBalance = postPayoutBalance
  }

  const first = rows[0]

  return {
    requiredMinBalance,
    currentProfitAboveAccount,
    bufferMet: initialBufferMet,
    shortfallToBuffer: initialShortfall,
    firstCycleEligible: first ? first.eligibleWithdrawal : 0,
    firstCycleNetToTrader: first ? first.netToTrader : 0,
    firstCyclePostBalance: first ? first.postPayoutBalance : currentBalance,
    totalNetAcrossCycles: cumulativeNet,
    rows,
  }
}
