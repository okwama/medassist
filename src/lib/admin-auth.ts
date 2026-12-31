import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

const KEY_LEN = 64

/**
 * Hashes an admin password using Node's built-in scrypt with a random 16-byte salt.
 * Format: scrypt:<saltHex>:<derivedKeyHex>
 */
export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, KEY_LEN).toString('hex')
  return `scrypt:${salt}:${derived}`
}

/**
 * Verifies a password against either a hashed `scrypt:<salt>:<hash>` value
 * or a legacy plaintext value stored before hashing was enabled.
 */
export function verifyAdminPassword(password: string, stored: string): boolean {
  if (!stored) return false

  if (stored.startsWith('scrypt:')) {
    const [, salt, hashHex] = stored.split(':')
    if (!salt || !hashHex) return false
    const derived = scryptSync(password, salt, KEY_LEN)
    const expected = Buffer.from(hashHex, 'hex')
    if (derived.length !== expected.length) {
      timingSafeEqual(derived, derived)
      return false
    }
    return timingSafeEqual(derived, expected)
  }

  // Legacy plaintext compatibility for pre-existing DB rows
  const bufA = Buffer.from(password)
  const bufB = Buffer.from(stored)
  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufA, bufA)
    return false
  }
  return timingSafeEqual(bufA, bufB)
}
