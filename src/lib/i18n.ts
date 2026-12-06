import type { Lang } from './types'

export interface Translations {
  appTitle: string
  appSubtitle: string
  switchToEn: string
  switchToZh: string
  themeToggleLight: string
  themeToggleDark: string
  tabs: {
    drawdown: string
    consistency: string
    payout: string
  }
  common: {
    firmPreset: string
    resetDefaults: string
    accountSize: string
    currentBalance: string
    optional: string
    custom: string
    day: string
    share: string
    pnl: string
    status: string
    noCap: string
    clientSideNote: string
    openSourceLabel: string
  }
  drawdown: {
    title: string
    desc: string
    drawdownType: string
    types: {
      eod: string
      intraday: string
      static: string
    }
    maxDrawdownLimit: string
    highWaterMark: string
    highWaterMarkHint: string
    dailyLossLimit: string
    todayPnl: string
    instrument: string
    dollarPerPoint: string
    stopLossPoints: string
    riskPct: string
    results: {
      buffer: string
      breachLevel: string
      dailyRemaining: string
      maxContracts: string
      effectiveHwm: string
      riskBudget: string
      riskPerContract: string
      breachedBadge: string
      safeBadge: string
      cautionBadge: string
      noDailyLimit: string
      contractsUnit: string
    }
  }
  consistency: {
    title: string
    desc: string
    rulePct: string
    inputModePaste: string
    inputModeTable: string
    pasteLabel: string
    pastePlaceholder: string
    addDay: string
    clearAll: string
    loadSample: string
    results: {
      totalNetProfit: string
      bestDayPnl: string
      bestDayShare: string
      statusPass: string
      statusFail: string
      statusNoProfit: string
      additionalProfitNeeded: string
      targetTotalProfit: string
      maxAllowedBestDay: string
      formulaHint: string
      emptyState: string
      bestTag: string
    }
  }
  payout: {
    title: string
    desc: string
    safetyNet: string
    safetyNetHint: string
    payoutSplit: string
    maxPayoutCap: string
    useSteppedCaps: string
    steppedCapsLabel: string
    steppedCapsHint: string
    cycles: string
    profitPerCycle: string
    results: {
      eligibleWithdrawal: string
      netToTrader: string
      postPayoutBalance: string
      bufferStatus: string
      bufferMet: string
      bufferShortfall: string
      requiredMinBalance: string
      totalNetAcrossCycles: string
      cycleCol: string
      startBalCol: string
      addedProfitCol: string
      capCol: string
      eligibleCol: string
      netCol: string
      postBalCol: string
      cumNetCol: string
    }
  }
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  'zh-HK': {
    appTitle: '自營交易計算器套件',
    appSubtitle: '爆倉距離 · 一致性規則 · 出金路徑估算',
    switchToEn: 'EN',
    switchToZh: '繁中',
    themeToggleLight: '切換至淺色模式',
    themeToggleDark: '切換至深色模式',
    tabs: {
      drawdown: '爆倉距離計算器',
      consistency: '一致性檢查器',
      payout: '出金路徑估算',
    },
    common: {
      firmPreset: '公司預設規則（快速填入）',
      resetDefaults: '重設預設值',
      accountSize: '帳戶規模 ($)',
      currentBalance: '目前餘額 / 淨值 ($)',
      optional: '選填',
      custom: '自訂',
      day: '第 {n} 日',
      share: '佔比',
      pnl: '盈虧 ($)',
      status: '狀態',
      noCap: '無上限',
      clientSideNote: '100% 純前端運算，不會上傳任何帳戶資料。',
      openSourceLabel: 'GitHub 開源 (MIT)',
    },
    drawdown: {
      title: '爆倉距離計算器',
      desc: '精確計算帳戶剩餘安全緩衝、觸發爆倉水平、每日剩餘虧損額度及建議最大合約口數。',
      drawdownType: '回撤計算類型',
      types: {
        eod: '收盤追蹤 (EOD Trailing)',
        intraday: '盤中追蹤 (Intraday Trailing)',
        static: '固定靜態 (Static)',
      },
      maxDrawdownLimit: '最大回撤額度 ($)',
      highWaterMark: '歷史最高淨值 HWM ($)',
      highWaterMarkHint: '留空將自動採用帳戶規模與目前餘額之較高者；靜態回撤則固定以帳戶規模計算。',
      dailyLossLimit: '每日虧損上限 ($)',
      todayPnl: '今日已實現 / 浮動盈虧 ($)',
      instrument: '交易品種預設',
      dollarPerPoint: '每點價值 ($/pt)',
      stopLossPoints: '單筆止損點數 (pts)',
      riskPct: '動用剩餘緩衝風險比例 (%)',
      results: {
        buffer: '剩餘爆倉緩衝',
        breachLevel: '爆倉觸發水平',
        dailyRemaining: '今日剩餘可虧損額度',
        maxContracts: '建議最大合約數',
        effectiveHwm: '有效最高水位',
        riskBudget: '單筆風險預算',
        riskPerContract: '每口止損風險',
        breachedBadge: '已觸及爆倉線',
        safeBadge: '緩衝充足',
        cautionBadge: '緩衝偏低',
        noDailyLimit: '未設定每日上限',
        contractsUnit: '口',
      },
    },
    consistency: {
      title: '一致性檢查器',
      desc: '貼上或輸入每日盈虧紀錄，即時計算最佳單日佔比及達標所需額外盈利。',
      rulePct: '一致性上限比例 (%)',
      inputModePaste: '批量貼上',
      inputModeTable: '逐日編輯',
      pasteLabel: '每日盈虧清單（支援逗號、換行或空格分隔）',
      pastePlaceholder: '例如：1250, -320, 640, 890, 410',
      addDay: '新增交易日',
      clearAll: '清除全部',
      loadSample: '載入範例',
      results: {
        totalNetProfit: '總淨盈利',
        bestDayPnl: '最佳單日盈利',
        bestDayShare: '最佳單日佔比',
        statusPass: '符合一致性要求',
        statusFail: '未達標（單日佔比過高）',
        statusNoProfit: '總淨利須大於 $0',
        additionalProfitNeeded: '需額外賺取盈利',
        targetTotalProfit: '目標總盈利門檻',
        maxAllowedBestDay: '目前總利可容許最高單日',
        formulaHint: '計算公式：最佳單日盈利 ÷ 一致性上限 − 目前總淨盈利',
        emptyState: '請輸入至少一個交易日的盈虧數值以開始計算。',
        bestTag: '最佳單日',
      },
    },
    payout: {
      title: '出金路徑估算',
      desc: '根據安全緩衝鎖定額、分潤比例及單次出金上限，模擬單次及多週期出金淨額。',
      safetyNet: '安全緩衝鎖定額 ($)',
      safetyNetHint: '出金後帳戶必須保留於起始規模之上的最低緩衝金額。',
      payoutSplit: '交易員分潤比例 (%)',
      maxPayoutCap: '單次出金上限 ($，0 為無上限)',
      useSteppedCaps: '啟用階梯式週期上限',
      steppedCapsLabel: '各週期上限（逗號分隔，末項重複套用）',
      steppedCapsHint: '例如：1500, 2000, 2500, 3000',
      cycles: '模擬出金週期數',
      profitPerCycle: '每週期預期新增盈利 ($)',
      results: {
        eligibleWithdrawal: '本期可申請出金額',
        netToTrader: '扣除分潤後實收淨額',
        postPayoutBalance: '出金後帳戶餘額',
        bufferStatus: '安全緩衝狀態',
        bufferMet: '已達安全緩衝門檻',
        bufferShortfall: '尚欠緩衝金額',
        requiredMinBalance: '最低保留餘額門檻',
        totalNetAcrossCycles: '多週期累計實收淨額',
        cycleCol: '週期',
        startBalCol: '期初餘額',
        addedProfitCol: '新增盈利',
        capCol: '週期上限',
        eligibleCol: '可出金額',
        netCol: '實收淨額',
        postBalCol: '出金後餘額',
        cumNetCol: '累計實收',
      },
    },
  },
  en: {
    appTitle: 'Prop Firm Calculators',
    appSubtitle: 'Drawdown Buffer · Consistency Rule · Payout Path',
    switchToEn: 'EN',
    switchToZh: '繁中',
    themeToggleLight: 'Switch to light theme',
    themeToggleDark: 'Switch to dark theme',
    tabs: {
      drawdown: 'Drawdown Calculator',
      consistency: 'Consistency Checker',
      payout: 'Payout Estimator',
    },
    common: {
      firmPreset: 'Firm Preset (Quick-Fill)',
      resetDefaults: 'Reset',
      accountSize: 'Account Size ($)',
      currentBalance: 'Current Balance / Equity ($)',
      optional: 'Optional',
      custom: 'Custom',
      day: 'Day {n}',
      share: 'Share',
      pnl: 'PnL ($)',
      status: 'Status',
      noCap: 'Uncapped',
      clientSideNote: '100% client-side. No account data leaves your browser.',
      openSourceLabel: 'Open Source on GitHub (MIT)',
    },
    drawdown: {
      title: 'Drawdown Calculator',
      desc: 'Compute exact remaining drawdown buffer, breach level, daily loss allowance, and suggested max contracts.',
      drawdownType: 'Drawdown Type',
      types: {
        eod: 'EOD Trailing',
        intraday: 'Intraday Trailing',
        static: 'Static',
      },
      maxDrawdownLimit: 'Max Drawdown Limit ($)',
      highWaterMark: 'High-Water Mark ($)',
      highWaterMarkHint: 'Defaults to max(Account Size, Current Balance) if blank; ignored for Static drawdown.',
      dailyLossLimit: 'Daily Loss Limit ($)',
      todayPnl: "Today's PnL ($)",
      instrument: 'Instrument Preset',
      dollarPerPoint: 'Value per Point ($/pt)',
      stopLossPoints: 'Stop Loss (Points)',
      riskPct: 'Risk % of Remaining Buffer',
      results: {
        buffer: 'Drawdown Buffer',
        breachLevel: 'Breach Level',
        dailyRemaining: 'Daily Remaining Loss',
        maxContracts: 'Suggested Max Contracts',
        effectiveHwm: 'Effective HWM',
        riskBudget: 'Risk Budget',
        riskPerContract: 'Risk / Contract',
        breachedBadge: 'Breached',
        safeBadge: 'Healthy Buffer',
        cautionBadge: 'Low Buffer',
        noDailyLimit: 'No Daily Limit',
        contractsUnit: 'contracts',
      },
    },
    consistency: {
      title: 'Consistency Checker',
      desc: 'Paste or enter daily PnL values to verify best-day share and exact additional profit needed to pass.',
      rulePct: 'Consistency Rule Cap (%)',
      inputModePaste: 'Bulk Paste',
      inputModeTable: 'Day Table',
      pasteLabel: 'Daily PnL List (comma, newline, or space separated)',
      pastePlaceholder: 'e.g. 1250, -320, 640, 890, 410',
      addDay: 'Add Day',
      clearAll: 'Clear',
      loadSample: 'Sample',
      results: {
        totalNetProfit: 'Total Net Profit',
        bestDayPnl: 'Best Day PnL',
        bestDayShare: 'Best Day Share',
        statusPass: 'PASS — Within Cap',
        statusFail: 'FAIL — Exceeds Cap',
        statusNoProfit: 'Net Profit Must Exceed $0',
        additionalProfitNeeded: 'Additional Profit Needed',
        targetTotalProfit: 'Required Total Profit',
        maxAllowedBestDay: 'Max Allowed Best Day Now',
        formulaHint: 'Formula: bestDay / capPct − totalProfit',
        emptyState: 'Enter at least one daily PnL value to evaluate consistency.',
        bestTag: 'BEST',
      },
    },
    payout: {
      title: 'Payout Estimator',
      desc: 'Model eligible withdrawals, trader net payout after split, post-payout balance, and multi-cycle paths.',
      safetyNet: 'Safety Net / Buffer Lock ($)',
      safetyNetHint: 'Minimum profit buffer required above starting account size after withdrawal.',
      payoutSplit: 'Trader Split (%)',
      maxPayoutCap: 'Max Payout Cap / Request ($, 0 = None)',
      useSteppedCaps: 'Use Stepped Cycle Caps',
      steppedCapsLabel: 'Stepped Caps (comma-separated, last repeats)',
      steppedCapsHint: 'e.g. 1500, 2000, 2500, 3000',
      cycles: 'Number of Cycles',
      profitPerCycle: 'Assumed Profit / New Cycle ($)',
      results: {
        eligibleWithdrawal: 'Eligible Withdrawal',
        netToTrader: 'Net to Trader',
        postPayoutBalance: 'Post-Payout Balance',
        bufferStatus: 'Safety Buffer Status',
        bufferMet: 'Buffer Lock Met',
        bufferShortfall: 'Shortfall to Buffer',
        requiredMinBalance: 'Min Retained Balance',
        totalNetAcrossCycles: 'Total Net Across Cycles',
        cycleCol: 'Cycle',
        startBalCol: 'Start Bal',
        addedProfitCol: 'New Profit',
        capCol: 'Cap',
        eligibleCol: 'Eligible',
        netCol: 'Net Payout',
        postBalCol: 'Post Bal',
        cumNetCol: 'Cum. Net',
      },
    },
  },
}
