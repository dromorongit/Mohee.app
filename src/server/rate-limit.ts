// Campus networks often share a single public IP, so per-IP limits are set
// high enough that a whole campus can log in / register without being
// blocked. Per-email login limits (and REGISTRATION_OPEN for sign-up) are
// the backstops against abuse from a shared IP.
const LOGIN_WINDOW_MS = 15 * 60 * 1000
const LOGIN_MAX_PER_EMAIL_AND_IP = 5
const LOGIN_MAX_PER_IP = 40
const LOGIN_MAX_PER_EMAIL = 10

const SIGNUP_WINDOW_MS = 60 * 60 * 1000
const SIGNUP_MAX_PER_IP = 20

const LOGIN_RATE_LIMIT_MESSAGE =
  "Too many attempts. Try again in a few minutes."
const SIGNUP_RATE_LIMIT_MESSAGE =
  "Too many sign-up attempts. Try again later."

type Counter = { count: number; start: number }

const loginAttemptsByEmailAndIp = new Map<string, Counter>()
const loginAttemptsByIp = new Map<string, Counter>()
const loginAttemptsByEmail = new Map<string, Counter>()
const signupAttemptsByIp = new Map<string, Counter>()

// x-forwarded-for may be spoofable depending on the upstream proxy, so the
// IP here is not a trustworthy identity on its own. Per-email login limits
// (and REGISTRATION_OPEN for sign-up) are the backstops. Do not change how
// the IP is chosen here.
export function clientIP(headers: unknown): string {
  let raw: string | undefined
  if (headers !== null && typeof headers === "object") {
    const record = headers as Record<string, unknown>
    const get = record.get
    if (typeof get === "function") {
      const value = get.call(record, "x-forwarded-for")
      raw = typeof value === "string" ? value : undefined
    } else {
      const value = record["x-forwarded-for"]
      if (typeof value === "string") {
        raw = value
      } else if (Array.isArray(value) && typeof value[0] === "string") {
        raw = value[0]
      }
    }
  }
  if (typeof raw === "string" && raw.length > 0) {
    const first = raw.split(",")[0]?.trim()
    if (first.length > 0) {
      return first
    }
  }
  return "unknown"
}

function countsOf(map: Map<string, Counter>, key: string, windowMs: number): number {
  const now = Date.now()
  const entry = map.get(key)
  if (!entry) {
    return 0
  }
  if (now - entry.start >= windowMs) {
    map.delete(key)
    return 0
  }
  return entry.count
}

function record(map: Map<string, Counter>, key: string, windowMs: number): void {
  const now = Date.now()
  const entry = map.get(key)
  if (!entry || now - entry.start >= windowMs) {
    map.set(key, { count: 1, start: now })
    return
  }
  entry.count++
}

export function loginAllowed(ip: string, email: string): boolean {
  const emailLower = email.toLowerCase()
  const key = `${emailLower}|${ip}`
  return (
    countsOf(loginAttemptsByEmailAndIp, key, LOGIN_WINDOW_MS) <
      LOGIN_MAX_PER_EMAIL_AND_IP &&
    countsOf(loginAttemptsByIp, ip, LOGIN_WINDOW_MS) < LOGIN_MAX_PER_IP &&
    countsOf(loginAttemptsByEmail, emailLower, LOGIN_WINDOW_MS) <
      LOGIN_MAX_PER_EMAIL
  )
}

export function loginRateLimit(ip: string, email: string): {
  allowed: boolean
  message: string
} {
  return {
    allowed: loginAllowed(ip, email),
    message: LOGIN_RATE_LIMIT_MESSAGE,
  }
}

export function recordLoginFailure(ip: string, email: string): void {
  const emailLower = email.toLowerCase()
  const key = `${emailLower}|${ip}`
  record(loginAttemptsByEmailAndIp, key, LOGIN_WINDOW_MS)
  record(loginAttemptsByIp, ip, LOGIN_WINDOW_MS)
  record(loginAttemptsByEmail, emailLower, LOGIN_WINDOW_MS)
}

export function clearLoginFailures(ip: string, email: string): void {
  const emailLower = email.toLowerCase()
  loginAttemptsByEmailAndIp.delete(`${emailLower}|${ip}`)
  loginAttemptsByEmail.delete(emailLower)
}

export function signupRateLimit(ip: string): {
  allowed: boolean
  message: string
} {
  return {
    allowed: countsOf(signupAttemptsByIp, ip, SIGNUP_WINDOW_MS) < SIGNUP_MAX_PER_IP,
    message: SIGNUP_RATE_LIMIT_MESSAGE,
  }
}

export function recordSignupAttempt(ip: string): void {
  record(signupAttemptsByIp, ip, SIGNUP_WINDOW_MS)
}

const POST_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const POST_MAX_PER_USER = 10
const POST_RATE_LIMIT_MESSAGE =
  "You've created too many posts recently. Try again later."

const postAttemptsByUser = new Map<string, Counter>()

export function postRateLimit(userId: string): {
  allowed: boolean
  message: string
} {
  return {
    allowed: countsOf(postAttemptsByUser, userId, POST_WINDOW_MS) <
      POST_MAX_PER_USER,
    message: POST_RATE_LIMIT_MESSAGE,
  }
}

export function recordPostAttempt(userId: string): void {
  record(postAttemptsByUser, userId, POST_WINDOW_MS)
}

const FOLLOW_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const FOLLOW_MAX_PER_USER = 30
const FOLLOW_RATE_LIMIT_MESSAGE =
  "You've followed or unfollowed too many users recently. Try again later."

const followAttemptsByUser = new Map<string, Counter>()

export function followRateLimit(userId: string): {
  allowed: boolean
  message: string
} {
  return {
    allowed: countsOf(followAttemptsByUser, userId, FOLLOW_WINDOW_MS) <
      FOLLOW_MAX_PER_USER,
    message: FOLLOW_RATE_LIMIT_MESSAGE,
  }
}

export function recordFollowAttempt(userId: string): void {
  record(followAttemptsByUser, userId, FOLLOW_WINDOW_MS)
}
