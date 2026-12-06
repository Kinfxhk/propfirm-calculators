export function fmtMoney(val: number, decimals = 0): string {
  const sign = val < 0 ? '-' : ''
  const abs = Math.abs(val)
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function fmtSignedMoney(val: number, decimals = 0): string {
  const sign = val > 0 ? '+' : val < 0 ? '-' : ''
  const abs = Math.abs(val)
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function fmtPct(val: number, decimals = 1): string {
  return `${val.toFixed(decimals)}%`
}
