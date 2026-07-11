// @vitest-environment node
import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from './app.ts'
import { expectedLoginHash } from './lib/hash.ts'
import { DEMO_MFA_CODE } from './store/sessionStore.ts'

const MAKER = 'maker@dummybank.com'
const PASSWORD = 'password123'

/** App with a controllable clock; advance() moves time forward. */
function testApp() {
  let currentTime = 1_000_000
  const app = createApp({ now: () => currentTime })
  return {
    app,
    advance(ms: number) {
      currentTime += ms
    },
  }
}

async function issueWord(app: ReturnType<typeof testApp>['app'], email = MAKER) {
  const res = await request(app).post('/api/getSecureWord').send({ email })
  expect(res.status).toBe(200)
  return res.body.secureWord as string
}

async function loginToMfa(t: ReturnType<typeof testApp>, email = MAKER) {
  const word = await issueWord(t.app, email)
  const res = await request(t.app)
    .post('/api/login')
    .send({ email, secureWord: word, hashedPassword: expectedLoginHash(PASSWORD, word) })
  expect(res.status).toBe(200)
  return res.body.mfaSessionId as string
}

describe('POST /api/getSecureWord', () => {
  it('issues a secure word with expiry metadata', async () => {
    const t = testApp()
    const res = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })
    expect(res.status).toBe(200)
    expect(res.body.secureWord).toMatch(/^[A-Z]+ [A-Z]+$/)
    expect(res.body.expiresIn).toBe(60)
  })

  it('rejects malformed emails', async () => {
    const t = testApp()
    const res = await request(t.app).post('/api/getSecureWord').send({ email: 'not-an-email' })
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('INVALID_EMAIL')
  })

  it('returns the same word for repeat requests within its 60s life', async () => {
    const t = testApp()
    const first = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })
    t.advance(5_000)
    const second = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })

    expect(second.status).toBe(200)
    expect(second.body.secureWord).toBe(first.body.secureWord)
    expect(second.body.issuedAt).toBe(first.body.issuedAt)
  })

  it('mints a fresh word once the previous one has expired', async () => {
    const t = testApp()
    const first = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })
    t.advance(60_001)
    const next = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })

    expect(next.status).toBe(200)
    // A later issuedAt proves a fresh word was minted rather than the old one returned.
    expect(next.body.issuedAt).toBeGreaterThan(first.body.issuedAt)
  })

  it('rate-limits minting a new word within 10s of consuming the last one', async () => {
    const t = testApp()
    const word = await issueWord(t.app)
    // A successful login consumes the word (single-use), so the next request
    // must mint — and that mint is rate-limited within 10s.
    await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: expectedLoginHash(PASSWORD, word) })

    const blocked = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })
    expect(blocked.status).toBe(429)
    expect(blocked.body.error.code).toBe('RATE_LIMITED')

    t.advance(10_001)
    const allowed = await request(t.app).post('/api/getSecureWord').send({ email: MAKER })
    expect(allowed.status).toBe(200)
  })
})

describe('POST /api/login', () => {
  it('returns an mfaSessionId (not a token) for valid credentials', async () => {
    const t = testApp()
    const word = await issueWord(t.app)
    const res = await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: expectedLoginHash(PASSWORD, word) })
    expect(res.status).toBe(200)
    expect(res.body.mfaSessionId).toBeTruthy()
    expect(res.body.token).toBeUndefined()
  })

  it('rejects an expired secure word', async () => {
    const t = testApp()
    const word = await issueWord(t.app)
    t.advance(60_001)
    const res = await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: expectedLoginHash(PASSWORD, word) })
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('SECURE_WORD_EXPIRED')
  })

  it('rejects a wrong secure word', async () => {
    const t = testApp()
    await issueWord(t.app)
    const res = await request(t.app)
      .post('/api/login')
      .send({
        email: MAKER,
        secureWord: 'WRONG WORD',
        hashedPassword: expectedLoginHash(PASSWORD, 'WRONG WORD'),
      })
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('SECURE_WORD_INVALID')
  })

  it('rejects a wrong password without leaking which field failed', async () => {
    const t = testApp()
    const word = await issueWord(t.app)
    const res = await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: expectedLoginHash('nope', word) })
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('treats the secure word as single-use after successful login', async () => {
    const t = testApp()
    const word = await issueWord(t.app)
    const hash = expectedLoginHash(PASSWORD, word)
    await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: hash })
    const replay = await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: hash })
    expect(replay.status).toBe(401)
    expect(replay.body.error.code).toBe('SECURE_WORD_INVALID')
  })
})

describe('POST /api/verifyMfa', () => {
  it('issues token, role and user on the demo code', async () => {
    const t = testApp()
    const mfaSessionId = await loginToMfa(t)
    const res = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId, code: DEMO_MFA_CODE })
    expect(res.status).toBe(200)
    expect(res.body.token).toBeTruthy()
    expect(res.body.role).toBe('maker')
    expect(res.body.user.maskedEmail).toBe('m•••r@dummybank.com')
  })

  it('counts down attempts and locks the account on the third failure', async () => {
    const t = testApp()
    const mfaSessionId = await loginToMfa(t)

    const first = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId, code: '000000' })
    expect(first.status).toBe(401)
    expect(first.body.error.message).toContain('2 attempts')

    const second = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId, code: '000000' })
    expect(second.status).toBe(401)
    expect(second.body.error.message).toContain('1 attempt')

    const third = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId, code: '000000' })
    expect(third.status).toBe(423)
    expect(third.body.error.code).toBe('ACCOUNT_LOCKED')

    // Locked account cannot restart the flow at the login step either.
    t.advance(10_001)
    const word = await issueWord(t.app)
    const login = await request(t.app)
      .post('/api/login')
      .send({ email: MAKER, secureWord: word, hashedPassword: expectedLoginHash(PASSWORD, word) })
    expect(login.status).toBe(423)
  })

  it('rejects an unknown mfa session', async () => {
    const t = testApp()
    const res = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId: 'bogus', code: DEMO_MFA_CODE })
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('MFA_SESSION_INVALID')
  })
})

describe('GET /api/transaction-history', () => {
  it('rejects requests without a bearer token', async () => {
    const t = testApp()
    const res = await request(t.app).get('/api/transaction-history')
    expect(res.status).toBe(401)
  })

  it('returns the fixture rows for an authenticated user', async () => {
    const t = testApp()
    const mfaSessionId = await loginToMfa(t)
    const auth = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId, code: DEMO_MFA_CODE })

    const res = await request(t.app)
      .get('/api/transaction-history')
      .set('Authorization', `Bearer ${auth.body.token}`)
    expect(res.status).toBe(200)
    expect(res.body.transactions).toHaveLength(10)
    expect(res.body.transactions[0].merchant).toBe('Whole Foods Market')
  })

  it('stops honouring a token after logout (instant revocation)', async () => {
    const t = testApp()
    const mfaSessionId = await loginToMfa(t)
    const auth = await request(t.app)
      .post('/api/verifyMfa')
      .send({ mfaSessionId, code: DEMO_MFA_CODE })
    const token = auth.body.token as string

    await request(t.app).post('/api/logout').set('Authorization', `Bearer ${token}`)
    const res = await request(t.app)
      .get('/api/transaction-history')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(401)
  })
})
