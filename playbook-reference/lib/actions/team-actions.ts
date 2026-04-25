'use server'

import { requireAuth } from '@/lib/auth'
import { createTeamSchema } from '@/lib/validations'
import { dbCreateTeam, dbGetTeamsByUser } from '@/lib/db/teams'

export async function actionCreateTeam(formData: {
  name: string
  sportType: string
  description?: string
}) {
  try {
    const { userId } = await requireAuth()

    const parsed = createTeamSchema.safeParse(formData)
    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return { success: false as const, error: firstError?.message ?? 'Validation failed' }
    }

    const team = await dbCreateTeam(parsed.data, userId)
    return { success: true as const, data: team }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create team'
    return { success: false as const, error: message }
  }
}

export async function actionGetMyTeams() {
  try {
    const { userId } = await requireAuth()
    const teams = await dbGetTeamsByUser(userId)
    return { success: true as const, data: teams }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch teams'
    return { success: false as const, error: message }
  }
}
