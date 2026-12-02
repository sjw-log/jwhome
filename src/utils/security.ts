const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Parses JSON while stripping prototype-polluting keys (`__proto__`, `constructor`, `prototype`).
 */
export function safeJsonParse<T>(raw: string): T | null {
  try {
    return JSON.parse(raw, (key, value) => {
      if (DANGEROUS_KEYS.has(key)) return undefined
      return value
    }) as T
  } catch {
    return null
  }
}

/**
 * Allows only `http:` and `https:` URLs, blocking `javascript:`, `data:`, `vbscript:`, etc.
 */
export function sanitizeHttpUrl(rawUrl: unknown, allowAutoHttps = false): string | null {
  if (typeof rawUrl !== 'string') return null
  // Strip ASCII control chars / tabs / newlines that browsers may ignore in scheme parsing
  const cleaned = Array.from(rawUrl)
    .filter((ch) => {
      const code = ch.charCodeAt(0)
      return code > 31 && code !== 127
    })
    .join('')
    .trim()
  if (!cleaned) return null

  const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)
  const candidate = !hasExplicitScheme && allowAutoHttps ? `https://${cleaned}` : cleaned

  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return parsed.href
  } catch {
    return null
  }
}

/**
 * Allows only `#RRGGBB` hex colors to prevent CSS value injection.
 */
export function sanitizeHexColor(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : ''
}

export function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}
