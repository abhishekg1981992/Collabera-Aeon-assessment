import { Router } from 'express'
import { expectedLoginHash } from '../lib/hash.ts'
import {
  DEMO_MFA_CODE,
  SECURE_WORD_TTL_MS,
  type SessionStore,
} from '../store/sessionStore.ts'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function fail(code: string, message: string) {
  return { error: { code, message } }
}

export function authRoutes(store: SessionStore): Router {
  const router = Router()

  router.post('/getSecureWord', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    if (!EMAIL_PATTERN.test(email)) {
      res.status(400).json(fail('INVALID_EMAIL', 'Enter a valid email address.'))
      return
    }

    const respondWith = (record: { word: string; issuedAt: number }) =>
      res.json({
        secureWord: record.word,
        issuedAt: record.issuedAt,
        expiresIn: SECURE_WORD_TTL_MS / 1000,
      })

    // Idempotent within the word's lifetime: a still-valid word is returned
    // unchanged (with its original issuedAt, so the countdown stays accurate)
    // rather than minted anew on every request.
    const existing = store.getSecureWord(email)
    if (existing && !store.isSecureWordExpired(existing)) {
      respondWith(existing)
      return
    }

    // Only minting a fresh word is rate-limited (e.g. after the previous word
    // was consumed by login and a new one is requested within 10s).
    const retryAfterMs = store.secureWordRetryAfterMs(email)
    if (retryAfterMs > 0) {
      const seconds = Math.ceil(retryAfterMs / 1000)
      res
        .status(429)
        .set('Retry-After', String(seconds))
        .json(fail('RATE_LIMITED', `Please wait ${seconds}s before requesting a new secure word.`))
      return
    }

    // Issued for any well-formed email so responses don't reveal which
    // accounts exist; credentials are only checked at the login step.
    respondWith(store.issueSecureWord(email))
  })

  router.post('/login', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const secureWord = typeof req.body?.secureWord === 'string' ? req.body.secureWord : ''
    const hashedPassword =
      typeof req.body?.hashedPassword === 'string' ? req.body.hashedPassword : ''

    if (!email || !secureWord || !hashedPassword) {
      res.status(400).json(fail('MISSING_FIELDS', 'Email, secure word and password are required.'))
      return
    }

    if (store.isLocked(email)) {
      res
        .status(423)
        .json(fail('ACCOUNT_LOCKED', 'This account is locked after too many failed attempts.'))
      return
    }

    const record = store.getSecureWord(email)
    if (!record || record.word !== secureWord) {
      res.status(401).json(fail('SECURE_WORD_INVALID', 'Secure word is not valid. Start again.'))
      return
    }

    if (store.isSecureWordExpired(record)) {
      store.consumeSecureWord(email)
      res
        .status(401)
        .json(fail('SECURE_WORD_EXPIRED', 'Your secure word has expired. Request a new one.'))
      return
    }

    const account = store.findAccount(email)
    if (!account || expectedLoginHash(account.password, record.word) !== hashedPassword) {
      res.status(401).json(fail('INVALID_CREDENTIALS', 'Email or password is incorrect.'))
      return
    }

    // Word is single-use: consumed on successful password verification.
    store.consumeSecureWord(email)
    const mfaSessionId = store.createMfaSession(email)
    res.json({ mfaSessionId })
  })

  router.post('/verifyMfa', (req, res) => {
    const mfaSessionId =
      typeof req.body?.mfaSessionId === 'string' ? req.body.mfaSessionId : ''
    const code = typeof req.body?.code === 'string' ? req.body.code : ''

    const session = store.getMfaSession(mfaSessionId)
    if (!session) {
      res.status(401).json(fail('MFA_SESSION_INVALID', 'Your session is invalid. Sign in again.'))
      return
    }

    const { email } = session
    if (store.isLocked(email)) {
      res
        .status(423)
        .json(fail('ACCOUNT_LOCKED', 'This account is locked after too many failed attempts.'))
      return
    }

    if (!/^\d{6}$/.test(code) || code !== DEMO_MFA_CODE) {
      const remaining = store.recordMfaFailure(email)
      if (remaining === 0) {
        res
          .status(423)
          .json(fail('ACCOUNT_LOCKED', 'This account is locked after too many failed attempts.'))
        return
      }
      res
        .status(401)
        .json(
          fail(
            'MFA_CODE_INVALID',
            `That code is not correct. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
          ),
        )
      return
    }

    store.clearMfaFailures(email)
    const account = store.findAccount(email)
    if (!account) {
      res.status(401).json(fail('MFA_SESSION_INVALID', 'Your session is invalid. Sign in again.'))
      return
    }

    const token = store.issueToken(account.email, account.role)
    const [localPart = '', domain = ''] = account.email.split('@')
    const maskedEmail = `${localPart[0]}•••${localPart.at(-1)}@${domain}`
    res.json({
      token,
      role: account.role,
      user: { name: account.name, email: account.email, maskedEmail },
    })
  })

  router.post('/logout', (req, res) => {
    const header = req.header('authorization')
    const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : undefined
    if (token) store.revokeToken(token)
    res.json({ ok: true })
  })

  return router
}
