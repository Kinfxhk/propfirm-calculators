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
    parameters: string
    output: string
    exampleDate: string
    illustrative: string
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
    eodPeak: string
    intradayPeak: string
    dailyHint: string
    invalidDaily: string
    invalid: string
    exhausted: string
    note: string
    ofLimit: string
    ofBalance: string
    highWaterMarkHint: string
    dailyLossLimit: string
    todayPnl: string
    instrument: string
    dollarPerPoint: string
    stopLossPoints: string
    tickHint: string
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
    capLabel: string
    comparison: string
    inclusive: string
    strict: string
    invalid: string
    preview: string
    grouping: string
    note: string
    days: string
    remove: string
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
    invalidCaps: string
    invalid: string
    firstCycle: string
    note: string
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
      firmPreset: '公司示例（快速填入）',
      parameters: '參數',
      output: '估算結果',
      exampleDate: '示例日期',
      illustrative: '示例，請核對官網最新條款。',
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
      desc: '估算回撤緩衝、爆倉線、每日虧損餘額及合約口數上限。',
      drawdownType: '回撤計算類型',
      types: {
        eod: '收盤追蹤 (EOD Trailing)',
        intraday: '盤中追蹤 (Intraday Trailing)',
        static: '固定靜態 (Static)',
      },
      maxDrawdownLimit: '最大回撤額度 ($)',
      highWaterMark: '歷史最高淨值 HWM ($)',
      eodPeak: '已確認最高收盤餘額 ($)',
      intradayPeak: '盤中最高淨值 ($)',
      dailyHint: '留空表示不設日限，填寫時須大於零。',
      invalidDaily: '每日虧損上限須大於零，最多兩位小數。留空可停用。',
      invalid: '請檢查輸入，最多兩位小數。帳戶規模、回撤額、點值及止損須大於零，餘額及水位不可為負，風險比例為 0–100%。',
      exhausted: '每日額度已用盡',
      note: '止損金額須低於回撤及每日虧損界線。未計滑價、費用或停止追蹤條件。',
      ofLimit: '佔限額',
      ofBalance: '佔餘額',
      highWaterMarkHint: '留空時以帳戶規模和目前餘額的較高者估算。固定回撤只用帳戶規模。',
      dailyLossLimit: '每日虧損上限 ($)',
      todayPnl: '今日已實現 / 浮動盈虧 ($)',
      instrument: '交易品種預設',
      dollarPerPoint: '每點價值 ($/pt)',
      stopLossPoints: '單筆止損點數 (pts)',
      tickHint: '止損點數須為 {n} 點的整數倍。',
      riskPct: '動用剩餘緩衝風險比例 (%)',
      results: {
        buffer: '剩餘爆倉緩衝',
        breachLevel: '爆倉觸發水平',
        dailyRemaining: '今日剩餘可虧損額度',
        maxContracts: '估算合約口數上限',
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
      rulePct: '一致性上限比例（%，0 表示停用）',
      capLabel: '上限',
      comparison: '上限比較方式',
      inclusive: '≤ 包括等號',
      strict: '< 嚴格小於',
      invalid: '上限須為 0–100%，每日盈虧及上限最多兩位小數。請檢查每筆輸入。',
      preview: '已辨識的每日盈虧',
      grouping: '$1,200 表示一天。1,200 會拆成兩天，請核對預覽。',
      note: '差額向上取至一仙，假設新增盈利分散於多日且不刷新最佳單日。只檢查所選比例。',
      days: '交易日數',
      remove: '移除',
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
        statusPass: '符合所選上限',
        statusFail: '未符合所選上限',
        statusNoProfit: '總淨利須大於 $0',
        additionalProfitNeeded: '需額外賺取盈利',
        targetTotalProfit: '目標總盈利門檻',
        maxAllowedBestDay: '目前總利可容許最高單日',
        formulaHint: '最佳單日盈利 ÷ 總淨盈利（包括虧損日）',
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
      steppedCapsHint: '例如 1500, 2000, unlimited。金額請勿使用千分位。',
      invalidCaps: '請輸入正數上限，不可有空缺。無上限請明確填寫 unlimited、none 或 ∞。',
      invalid: '請填寫所有數值，最多兩位小數。帳戶規模須大於零，餘額、緩衝及上限不可為負，分潤為 0–100%，週期為 1–24 的整數。',
      firstCycle: '第 1 期',
      note: '由第二期起加入預期盈利。帳戶扣除出金總額，交易員按比例分潤。未核對申請門檻或其他出金條件。',
      cycles: '模擬出金週期數',
      profitPerCycle: '每週期預期新增盈利 ($)',
      results: {
        eligibleWithdrawal: '可提總額（分潤前）',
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
        eligibleCol: '出金總額',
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
      firmPreset: 'Firm Examples',
      parameters: 'Parameters',
      output: 'Estimate',
      exampleDate: 'Example dated',
      illustrative: 'Illustrative only. Check current terms on the official site.',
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
      desc: 'Estimate the drawdown floor, daily allowance and contract limit.',
      drawdownType: 'Drawdown Type',
      types: {
        eod: 'EOD Trailing',
        intraday: 'Intraday Trailing',
        static: 'Static',
      },
      maxDrawdownLimit: 'Max Drawdown Limit ($)',
      highWaterMark: 'High-Water Mark ($)',
      eodPeak: 'Highest confirmed close ($)',
      intradayPeak: 'Intraday peak equity ($)',
      dailyHint: 'Leave blank for no daily limit. Otherwise enter a positive amount.',
      invalidDaily: 'Enter a positive daily limit with up to two decimals or leave it blank.',
      invalid: 'Check inputs (up to two decimals). Use positive size, drawdown, point value and stop, nonnegative balance and peak, and 0–100% risk.',
      exhausted: 'Daily limit reached',
      note: 'Stop risk must stay below both loss limits. Estimates exclude slippage, fees and trailing locks.',
      ofLimit: 'of limit',
      ofBalance: 'of balance',
      highWaterMarkHint: 'Blank assumes the higher of account size and current balance. Static uses account size only.',
      dailyLossLimit: 'Daily Loss Limit ($)',
      todayPnl: "Today's PnL ($)",
      instrument: 'Instrument Preset',
      dollarPerPoint: 'Value per Point ($/pt)',
      stopLossPoints: 'Stop Loss (Points)',
      tickHint: 'Enter a multiple of {n} points.',
      riskPct: 'Risk % of Remaining Buffer',
      results: {
        buffer: 'Drawdown Buffer',
        breachLevel: 'Breach Level',
        dailyRemaining: 'Daily Remaining Loss',
        maxContracts: 'Estimated Contract Limit',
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
      desc: 'Check best-day share and estimate the extra profit needed for the selected cap.',
      rulePct: 'Consistency Cap (%, 0 disables)',
      capLabel: 'Cap',
      comparison: 'Comparison',
      inclusive: '≤ Inclusive',
      strict: '< Strict',
      invalid: 'Check each daily amount and enter a cap from 0 to 100. Use up to two decimals.',
      preview: 'Parsed days',
      grouping: '$1,200 is one day. Plain 1,200 means two days. Check the preview.',
      note: 'The target rounds up to cents and assumes no future day exceeds the current best. Only this ratio is checked.',
      days: 'Days',
      remove: 'Remove',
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
        statusPass: 'Within selected cap',
        statusFail: 'Outside selected cap',
        statusNoProfit: 'Net Profit Must Exceed $0',
        additionalProfitNeeded: 'Additional Profit Needed',
        targetTotalProfit: 'Required Total Profit',
        maxAllowedBestDay: 'Max Allowed Best Day Now',
        formulaHint: 'Best day divided by net profit, including losses',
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
      steppedCapsHint: 'Try 1500, 2000, unlimited. Omit thousands separators.',
      invalidCaps: 'Enter positive steps with no gaps. Use unlimited, none or ∞ for an uncapped step.',
      invalid: 'Complete all fields (up to two decimals). Use a positive size, nonnegative balance, buffer and cap, a 0–100% split and 1–24 whole cycles.',
      firstCycle: 'Cycle 1',
      note: 'New profit starts in cycle 2. The gross amount leaves the account. You receive your share after the split. Request thresholds and other eligibility rules are excluded.',
      cycles: 'Number of Cycles',
      profitPerCycle: 'Assumed Profit / New Cycle ($)',
      results: {
        eligibleWithdrawal: 'Gross Withdrawal',
        netToTrader: 'Trader Net After Split',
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
        eligibleCol: 'Gross Withdrawal',
        netCol: 'Net Payout',
        postBalCol: 'Post-Payout Balance',
        cumNetCol: 'Cum. Net',
      },
    },
  },
}
