# Prop Firm Calculators（自營交易計算器套件）

A fast, 100% client-side, open-source 3-in-1 calculator suite for prop firm futures & CFD traders. Built with Vite + React + TypeScript.

Live App: **https://kinfxhk.github.io/propfirm-calculators/**

## Calculators

1. **Drawdown Calculator（爆倉距離計算器）** — `#drawdown`
   - Supports **EOD Trailing**, **Intraday Trailing**, and **Static** drawdown models.
   - Outputs exact **Drawdown Buffer ($ & %)**, **Breach Level ($)**, **Daily Remaining Loss ($)**, and **Suggested Max Contracts** based on instrument (`MNQ`, `MES`, `MGC`, `MYM`, `NQ`, `ES`, `GC`, or Custom), stop loss points, and risk % of remaining buffer.

2. **Consistency Checker（一致性檢查器）** — `#consistency`
   - Paste comma/newline/space-separated daily PnLs or edit day-by-day.
   - Evaluates **Total Net Profit**, **Best Day PnL**, **Best Day Share %**, **Pass/Fail**, and **exact additional profit needed** (`bestDay / capPct - totalProfit`) to meet consistency rules.

3. **Payout Estimator（出金路徑估算）** — `#payout`
   - Models **Safety Net / Buffer Lock**, **Payout Split %**, **Max Payout Cap** (or **Stepped Cycle Caps**), and **Multi-Cycle Projections**.

## Features

- Traditional Chinese (`zh-HK`) + English (`en`) toggle
- System-aware Light / Dark mode using `color-scheme: light dark` and `light-dark()`
- Quick-fill firm presets (Tradeify, Take Profit Trader, Apex, Lucid, MyFundedPerps, Vest, FTMO, Custom)
- Zero backend, zero tracking, MIT Licensed

## Development

```bash
npm install
npm run dev
npm test
npm run build
```

## License

[MIT](./LICENSE) © 2026 Kinfxhk
