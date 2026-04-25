import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { AuthError, ForbiddenError, NotFoundError } from './auth'

export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT'
  | 'INTERNAL_ERROR'

export function success<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status })
}

export function apiError(message: string, code: ApiErrorCode, status: number) {
  return NextResponse.json({ error: message, code }, { status })
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AuthError) return apiError(error.message, 'UNAUTHORIZED', 401)
  if (error instanceof ForbiddenError) return apiError(error.message, 'FORBIDDEN', 403)
  if (error instanceof NotFoundError) return apiError(error.message, 'NOT_FOUND', 404)
  if (error instanceof ZodError) {
    const fields = Object.fromEntries(error.errors.map((e) => [e.path.join('.'), e.message]))
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', fields },
      { status: 400 }
    )
  }
  console.error('[API Error]', error)
  return apiError('Internal server error', 'INTERNAL_ERROR', 500)
}
