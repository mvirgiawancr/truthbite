// In-memory rate limiter — best-effort on serverless (resets on cold start).
// For production multi-instance: swap store for Vercel KV / Redis.

interface Entry {
  count: number
  windowStart: number
}

const store = new Map<string, Entry>()

export const RATE_WINDOW_MS = 4 * 60 * 60 * 1000 // 4 hours
export const RATE_LIMIT = 5

export function getClientIp(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  )
}

export function checkRateLimit(ip: string, cost = 1): {
  allowed: boolean
  remaining: number
  resetAt: number
  retryAfterSecs: number
} {
  const now = Date.now()
  const entry = store.get(ip)

  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    store.set(ip, { count: cost, windowStart: now })
    return {
      allowed: true,
      remaining: RATE_LIMIT - cost,
      resetAt: now + RATE_WINDOW_MS,
      retryAfterSecs: 0,
    }
  }

  const resetAt = entry.windowStart + RATE_WINDOW_MS

  if (entry.count + cost > RATE_LIMIT) {
    return {
      allowed: false,
      remaining: 0,
      resetAt,
      retryAfterSecs: Math.ceil((resetAt - now) / 1000),
    }
  }

  entry.count += cost
  return {
    allowed: true,
    remaining: RATE_LIMIT - entry.count,
    resetAt,
    retryAfterSecs: 0,
  }
}
