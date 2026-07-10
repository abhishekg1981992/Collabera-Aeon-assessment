import { describe, expect, it } from 'vitest'
import { loginHash, sha256Hex } from './crypto.ts'

describe('sha256Hex', () => {
  it('matches the known SHA-256 vector for an empty string', async () => {
    expect(await sha256Hex('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    )
  })

  it('matches the known SHA-256 vector for "abc"', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })
})

describe('loginHash', () => {
  it('binds the digest to the secure word so it rotates with the word', async () => {
    const a = await loginHash('password123', 'SILVER CRANE')
    const b = await loginHash('password123', 'GOLDEN FALCON')
    expect(a).not.toBe(b)
  })

  it('is deterministic for the same password and word', async () => {
    const a = await loginHash('password123', 'SILVER CRANE')
    const b = await loginHash('password123', 'SILVER CRANE')
    expect(a).toBe(b)
  })
})
