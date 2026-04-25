import { vi } from 'vitest'

// Mock Clerk auth — default to authenticated as test coach
vi.mock('@clerk/nextjs/server', () => ({
  auth: vi.fn(() => ({ userId: 'user_test_coach_1' })),
  clerkMiddleware: vi.fn(),
  createRouteMatcher: vi.fn(() => () => false),
}))

export const testCoachId = 'user_test_coach_1'
export const testPlayerId = 'user_test_player_1'

export function mockAuthAs(userId: string) {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { auth } = require('@clerk/nextjs/server')
  auth.mockReturnValue({ userId })
}

export function mockAuthAsUnauthenticated() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { auth } = require('@clerk/nextjs/server')
  auth.mockReturnValue({ userId: null })
}
