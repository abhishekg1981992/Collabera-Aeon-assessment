/** Hex-encoded SHA-256 via the Web Crypto API (no crypto library needed). */
export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * The password never leaves the browser in plain text. Hashing it together
 * with the active secure word makes the digest single-use: once the word
 * expires or is consumed, a captured hash cannot be replayed.
 */
export function loginHash(password: string, secureWord: string): Promise<string> {
  return sha256Hex(`${password}:${secureWord}`)
}
