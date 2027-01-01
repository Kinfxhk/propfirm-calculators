export type Lang = 'zh-HK' | 'en'

export type CalculatorTab = 'drawdown' | 'consistency' | 'payout'

export type DrawdownType = 'eod' | 'intraday' | 'static'

export type FirmId =
  | 'tradeify'
  | 'tpt'
  | 'tpt_eod'
  | 'apex'
  | 'apex_instant'
  | 'lucid'
  | 'vest'
  | 'vest_eval'
  | 'ftmo'
  | 'ftmo_cfd'
  | 'custom'

export type InstrumentId =
  | 'MNQ'
  | 'MES'
  | 'MGC'
  | 'MYM'
  | 'NQ'
  | 'ES'
  | 'GC'
  | 'CUSTOM'

export interface FirmPreset {
  id: FirmId
  name: string
  nameZh: string
  example: {
    planStage: Record<Lang, string>
    illustrationDate: string
    sourceUrl: string
  } | null
  accountSize: number
  drawdownType: DrawdownType
  maxDrawdownLimit: number
  dailyLossLimit?: number
  consistencyPct: number
  consistencyComparison?: ConsistencyInput['comparison']
  payoutSplitPct: number
  safetyNet: number
  maxPayoutCap: number
}

export interface InstrumentPreset {
  id: InstrumentId
  label: string
  dollarPerPoint: number
  tickSize: number
  tickValue: number
}

export interface DrawdownInput {
  accountSize: number
  drawdownType: DrawdownType
  maxDrawdownLimit: number
  currentBalance: number
  highWaterMark?: number
  dailyLossLimit?: number
  todayPnl?: number
  dollarPerPoint: number
  tickSize?: number
  stopLossPoints: number
  riskPctOfBuffer: number
}

export interface DrawdownResult {
  effectiveHighWaterMark: number
  breachLevel: number
  bufferDollars: number
  bufferPctOfLimit: number
  bufferPctOfBalance: number
  isBreached: boolean
  dailyRemainingLoss: number | null
  riskBudgetDollars: number
  riskPerContractDollars: number
  suggestedMaxContracts: number
}

export interface ConsistencyInput {
  dailyPnls: number[]
  capPct: number
  comparison?: 'inclusive' | 'strict'
}

export interface ConsistencyDayBreakdown {
  dayIndex: number
  pnl: number
  sharePct: number
  isBestDay: boolean
}

export interface ConsistencyResult {
  daysCount: number
  totalNetProfit: number
  bestDayPnl: number
  bestDayIndex: number
  bestDaySharePct: number
  passed: boolean
  additionalProfitNeeded: number | null
  targetTotalProfit: number
  maxAllowedBestDayAtCurrent: number
  breakdown: ConsistencyDayBreakdown[]
}

export interface PayoutInput {
  accountSize: number
  currentBalance: number
  safetyNet: number
  splitPct: number
  maxPayoutCap?: number
  steppedCaps: (number | null)[]
  useSteppedCaps: boolean
  cycles: number
  profitPerCycle: number
}

export interface PayoutCycleRow {
  cycle: number
  startingBalance: number
  addedProfit: number
  balanceBeforePayout: number
  requiredMinBalance: number
  capApplied: number | null
  eligibleWithdrawal: number
  netToTrader: number
  postPayoutBalance: number
  cumulativeNetToTrader: number
  bufferMet: boolean
  shortfallToBuffer: number
}

export interface PayoutResult {
  requiredMinBalance: number
  currentProfitAboveAccount: number
  bufferMet: boolean
  shortfallToBuffer: number
  firstCycleEligible: number
  firstCycleNetToTrader: number
  firstCyclePostBalance: number
  totalNetAcrossCycles: number
  rows: PayoutCycleRow[]
}
