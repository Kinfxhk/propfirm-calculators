export function fmtMoney(val: number, decimals = 0): string {
  const sign = val < 0 ? '-' : ''
  const abs = Math.abs(val)
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function fmtSignedMoney(val: number, decimals = 0): string {
  return (val > 0 ? '+' : '') + fmtMoney(val, decimals)
}

export function fmtPct(val: number, decimals = 1): string {
  return `${val.toFixed(decimals)}%`
}

// Keep the status and the displayed ratio consistent just across a boundary.
export function fmtShare(val: number, cap: number): string {
  if (val !== cap && fmtPct(val, 2) === fmtPct(cap, 2)) {
    return (val > cap ? '> ' : '< ') + fmtPct(cap, 2)
  }
  return fmtPct(val, 2)
}
