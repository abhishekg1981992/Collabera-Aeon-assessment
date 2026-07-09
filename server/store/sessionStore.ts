export type Role = 'maker' | 'viewer'

export interface Account {
  email: string
  password: string // demo fixture only; production stores argon2/bcrypt hashes
  role: Role
  name: string
}

export interface SecureWordRecord {
  word: string
  issuedAt: number
}

export interface MfaSession {
  email: string
  createdAt: number
}

export interface TokenRecord {
  email: string
  role: Role
  issuedAt: number
}

export const SECURE_WORD_TTL_MS = 60_000
export const SECURE_WORD_RATE_LIMIT_MS = 10_000
export const MAX_MFA_ATTEMPTS = 3
export const DEMO_MFA_CODE = '473829'

export const accounts: Account[] = [
  { email: 'maker@dummybank.com', password: 'password123', role: 'maker', name: 'Marcus Webb' },
  { email: 'viewer@dummybank.com', password: 'password123', role: 'viewer', name: 'Vivian Ong' },
]

const ADJECTIVES = ['SILVER', 'GOLDEN', 'CRIMSON', 'AZURE', 'AMBER', 'IVORY', 'COBALT', 'VELVET']
const ANIMALS = ['CRANE', 'FALCON', 'OTTER', 'PANTHER', 'HERON', 'MARLIN', 'LYNX', 'RAVEN']

/**
 * All mutable auth state for the mock API, keyed per instance so each test
 * gets an isolated store. Production equivalents: Redis for secure words,
 * rate limits and lockout counters; a real session/JWT layer for tokens.
 */
export class SessionStore {
  private secureWords = new Map<string, SecureWordRecord>()
  private lastIssueAt = new Map<string, number>()
  private mfaSessions = new Map<string, MfaSession>()
  private mfaFailures = new Map<string, number>()
  private lockedAccounts = new Set<string>()
  private tokens = new Map<string, TokenRecord>()

  constructor(private readonly now: () => number = Date.now) {}

  findAccount(email: string): Account | undefined {
    return accounts.find((a) => a.email === email)
  }

  /** Returns milliseconds the caller must still wait, or 0 if allowed. */
  secureWordRetryAfterMs(email: string): number {
    const last = this.lastIssueAt.get(email)
    if (last === undefined) return 0
    const elapsed = this.now() - last
    return elapsed >= SECURE_WORD_RATE_LIMIT_MS ? 0 : SECURE_WORD_RATE_LIMIT_MS - elapsed
  }

  issueSecureWord(email: string): SecureWordRecord {
    const word = `${pick(ADJECTIVES)} ${pick(ANIMALS)}`
    const record: SecureWordRecord = { word, issuedAt: this.now() }
    this.secureWords.set(email, record)
    this.lastIssueAt.set(email, record.issuedAt)
    return record
  }

  getSecureWord(email: string): SecureWordRecord | undefined {
    return this.secureWords.get(email)
  }

  isSecureWordExpired(record: SecureWordRecord): boolean {
    return this.now() - record.issuedAt > SECURE_WORD_TTL_MS
  }

  consumeSecureWord(email: string): void {
    this.secureWords.delete(email)
  }

  createMfaSession(email: string): string {
    const id = crypto.randomUUID()
    this.mfaSessions.set(id, { email, createdAt: this.now() })
    return id
  }

  getMfaSession(id: string): MfaSession | undefined {
    return this.mfaSessions.get(id)
  }

  isLocked(email: string): boolean {
    return this.lockedAccounts.has(email)
  }

  /** Records a failed MFA attempt; returns attempts remaining (locks at 0). */
  recordMfaFailure(email: string): number {
    const failures = (this.mfaFailures.get(email) ?? 0) + 1
    this.mfaFailures.set(email, failures)
    const remaining = MAX_MFA_ATTEMPTS - failures
    if (remaining <= 0) this.lockedAccounts.add(email)
    return Math.max(remaining, 0)
  }

  clearMfaFailures(email: string): void {
    this.mfaFailures.delete(email)
  }

  issueToken(email: string, role: Role): string {
    const token = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '')
    this.tokens.set(token, { email, role, issuedAt: this.now() })
    return token
  }

  getToken(token: string): TokenRecord | undefined {
    return this.tokens.get(token)
  }

  revokeToken(token: string): void {
    this.tokens.delete(token)
  }
}

function pick<T>(list: T[]): T {
  const item = list[Math.floor(Math.random() * list.length)]
  if (item === undefined) throw new Error('empty list')
  return item
}
