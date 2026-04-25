'use server'

import { requireAuth, ForbiddenError } from '@/lib/auth'
import { createSeasonSchema, patchSeasonSchema } from '@/lib/validations'
import { dbCreateSeason, dbPatchSeason, dbGetSeasonById } from '@/lib/db/seasons'
import { dbGetUserRoleInTeam } from '@/lib/db/teams'
import { SEASON_STATUS_ORDER } from '@/lib/constants'
import { SeasonStatus } from '@prisma/client'

export async function actionCreateSeason(formData: {
  teamId: string
  name: string
  startDate?: string
  endDate?: string
}) {
  try {
    const { userId } = await requireAuth()

    const parsed = createSeasonSchema.safeParse(formData)
    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return { success: false as const, error: firstError?.message ?? 'Validation failed' }
    }

    const member = await dbGetUserRoleInTeam(parsed.data.teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can create seasons' }
    }

    const season = await dbCreateSeason({ ...parsed.data, createdById: userId })
    return { success: true as const, data: season }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create season'
    return { success: false as const, error: message }
  }
}

export async function actionPatchSeason(
  seasonId: string,
  formData: {
    name?: string
    status?: string
    startDate?: string | null
    endDate?: string | null
  }
) {
  try {
    const { userId } = await requireAuth()

    const parsed = patchSeasonSchema.safeParse(formData)
    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return { success: false as const, error: firstError?.message ?? 'Validation failed' }
    }

    const season = await dbGetSeasonById(seasonId)
    if (!season) {
      return { success: false as const, error: 'Season not found' }
    }

    const member = await dbGetUserRoleInTeam(season.teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can update seasons' }
    }

    // Validate status transition if status is being changed
    if (parsed.data.status && parsed.data.status !== season.status) {
      const currentIdx = SEASON_STATUS_ORDER.indexOf(season.status)
      const newIdx = SEASON_STATUS_ORDER.indexOf(parsed.data.status)
      if (newIdx !== currentIdx + 1) {
        return { success: false as const, error: 'Invalid status transition' }
      }
    }

    const updated = await dbPatchSeason(seasonId, parsed.data)
    return { success: true as const, data: updated }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update season'
    return { success: false as const, error: message }
  }
}
