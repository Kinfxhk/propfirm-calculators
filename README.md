# Prop Firm Calculators（自營交易計算器套件）

[Open the app](https://kinfxhk.github.io/propfirm-calculators/) · English and Traditional Chinese (Hong Kong) · Light and dark themes

These three calculators run locally in your browser. The firm buttons load **illustrative examples dated 2026-12-28**. The plan and stage are unspecified. The date identifies the examples, and the links take you to official sites to check your own terms. Results cannot establish account safety or payout eligibility.

所有公司預設均為 2026-12-28 的通用示例，未指定方案及階段。日期只標示示例版本。請核對官網最新條款。所有運算在瀏覽器內完成，結果不保證帳戶安全或出金資格。

## Drawdown · 爆倉距離 `#drawdown`

- Static uses the initial account size. EOD uses the highest confirmed close, at least the initial size. Intraday also includes current equity. A blank peak assumes the higher of initial size and current equity. The breach floor is that basis less the drawdown limit.
- A blank daily limit disables it. Zero or invalid limits stop the estimate. A blank daily PnL assumes zero. Losses consume the daily allowance and gains do not increase it.
- Risk budget is the smaller of the selected fraction of the buffer and the remaining daily allowance, rounded down to cents. Per-contract stop risk rounds up to cents. Sizing leaves at least one cent before either breach line. Fees, slippage and firm-specific trailing locks are excluded.

固定回撤以初始規模計算。收盤追蹤用已確認的最高收盤值，盤中追蹤亦計入目前淨值，兩者均不低於初始規模。水位留空時取初始規模和目前淨值的較高者。日限留空表示停用，零或無效則停算。今日盈虧留空按零計算。風險預算取緩衝比例金額和日餘額的較低者，止損後須離兩條界線至少一仙。未計費用、滑價及停止追蹤條件。

## Consistency · 一致性 `#consistency`

- Check the parsed preview before using pasted figures. `$1,200.50, -$400` means two days. Plain `1,200` means two days of 1 and 200. Spaces, semicolons and newlines also separate days.
- Best-day share uses net profit including losses and can exceed 100%. A blank cap is invalid. Explicit 0 disables this check. No positive day means no target. A nonpositive net cannot meet the rule.
- Select inclusive (≤) or strict (<). The target is the first whole cent of net profit that meets the comparison, assuming future days never exceed the current best. With a $100 best day and $100 net at 30%, spread at least $233.34 over additional days. At $200 net and 50%, inclusive needs $0 and strict needs $0.01.

請先核對每日盈虧預覽。千分位金額須加 $，普通逗號分隔交易日。最佳單日佔比以扣除虧損後的淨利計算，可超過 100%。上限留空無效，填零停用。淨利非正數不能達標，沒有盈利日則不顯示差額。可選 ≤ 或 <，按仙計算達標所需的最低淨利，假設新增盈利分散到多日且不刷新最高日。

## Payout · 出金路徑 `#payout`

- Cycle 1 starts with the entered balance. Each later cycle adds the assumed profit or loss. Gross withdrawal is limited by the amount above the retained balance and the applicable cap. The account is debited the gross amount. The trader receives the split share, rounded to cents each cycle.
- Fixed cap 0 means uncapped. For steps, use positive amounts without thousands separators, or explicitly enter `unlimited`, `none` or `∞`. The final step repeats. Selecting another firm restores its fixed cap. A retained balance is separate from any minimum request balance, timing or approval rules.

首期用目前餘額，第二期起才加入每期盈虧。可提總額受最低保留餘額及上限限制，帳戶扣除總額，交易員按比例實收。固定上限填零表示無上限。階梯請輸入不帶千分位的正數或明確填寫 `unlimited`、`none`、`∞`。末項重複，切換公司會重設階梯。最低保留餘額有別於最低申請餘額，未計其他審批條件。

## Development

Use Node.js 24. Numeric inputs accept up to two decimal places. Cycle counts are whole numbers from 1 to 24.

```bash
npm ci --no-audit --no-fund
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Use `npm run dev` for the Vite development server. Pull requests run read-only checks. Only a push to main or a manual run on main can publish a passing build to GitHub Pages.

## License

[MIT](./LICENSE) © 2026 Kinfxhk
