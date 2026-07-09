import { createHash } from 'node:crypto'

/**
 * Mirrors the client's Web Crypto hashing: SHA-256 over "password:secureWord".
 * Binding the digest to the active secure word makes each submission
 * single-use — a captured hash is useless once the word rotates or expires.
 */
export function expectedLoginHash(password: string, secureWord: string): string {
  return createHash('sha256').update(`${password}:${secureWord}`).digest('hex')
}
