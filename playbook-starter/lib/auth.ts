import { auth } from '@clerk/nextjs/server'

export class AuthError extends Error {
  status = 401
  code = 'UNAUTHORIZED' as const
  constructor() {
    super('Unauthorized')
  }
}

export class ForbiddenError extends Error {
  status = 403
  code = 'FORBIDDEN' as const
  constructor() {
    super('Forbidden')
  }
}

export class NotFoundError extends Error {
  status = 404
  code = 'NOT_FOUND' as const
  constructor(msg = 'Not found') {
    super(msg)
  }
}

export async function requireAuth(): Promise<{ userId: string }> {
  const { userId } = auth()
  if (!userId) throw new AuthError()
  return { userId }
}
