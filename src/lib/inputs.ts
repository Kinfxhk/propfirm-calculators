// Keep a cleared field distinct from an explicit zero.
export function readNumber(raw: string): number {
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw.trim()) ? Number(raw) : NaN
}

export function readOptional(raw: string): number | undefined {
  return raw.trim() ? readNumber(raw) : undefined
}

export function tryInput<T>(calculate: () => T): T | null {
  try {
    return calculate()
  } catch (error) {
    if (error instanceof RangeError) return null
    throw error
  }
}
