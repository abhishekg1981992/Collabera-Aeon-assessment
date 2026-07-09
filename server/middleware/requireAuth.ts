import type { NextFunction, Request, Response } from 'express'
import type { SessionStore, TokenRecord } from '../store/sessionStore.ts'

declare module 'express-serve-static-core' {
  interface Request {
    session?: TokenRecord
  }
}

/**
 * Bearer-token check for protected endpoints. The client-side route guard is
 * UX; this is the actual boundary — a viewer poking at endpoints directly
 * still needs a valid token.
 */
export function requireAuth(store: SessionStore) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.header('authorization')
    const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : undefined
    const record = token ? store.getToken(token) : undefined

    if (!record) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Sign in to continue.' } })
      return
    }

    req.session = record
    next()
  }
}
