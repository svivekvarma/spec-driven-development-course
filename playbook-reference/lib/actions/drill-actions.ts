'use server'

import { requireAuth } from '@/lib/auth'
import { createDrillSchema, patchDrillSchema } from '@/lib/validations'
import { dbCreateDrill, dbPatchDrill, dbSoftDeleteDrill, dbGetDrillById } from '@/lib/db/drills'
import { dbGetSeasonById } from '@/lib/db/seasons'
import { dbGetUserRoleInTeam } from '@/lib/db/teams'
import { prisma } from '@/lib/prisma'

export async function actionCreateDrill(formData: {
  seasonId: string
  title: string
  type: string
  description?: string
  durationMin?: number
  assigneeId?: string
}) {
  try {
    const { userId } = await requireAuth()

    const parsed = createDrillSchema.safeParse(formData)
    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return { success: false as const, error: firstError?.message ?? 'Validation failed' }
    }

    const season = await dbGetSeasonById(parsed.data.seasonId)
    if (!season) {
      return { success: false as const, error: 'Season not found' }
    }

    const member = await dbGetUserRoleInTeam(season.teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can create drills' }
    }

    // Verify assigneeId belongs to this team if provided
    if (parsed.data.assigneeId) {
      const assignee = await prisma.teamMember.findFirst({
        where: { id: parsed.data.assigneeId, teamId: season.teamId },
        select: { id: true },
      })
      if (!assignee) {
        return { success: false as const, error: 'Assignee is not a member of this team' }
      }
    }

    const drill = await dbCreateDrill({ ...parsed.data, createdById: userId })
    return { success: true as const, data: drill }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create drill'
    return { success: false as const, error: message }
  }
}

export async function actionPatchDrill(
  drillId: string,
  formData: {
    title?: string
    type?: string
    description?: string | null
    durationMin?: number | null
    assigneeId?: string | null
    status?: string
  }
) {
  try {
    const { userId } = await requireAuth()

    const parsed = patchDrillSchema.safeParse(formData)
    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return { success: false as const, error: firstError?.message ?? 'Validation failed' }
    }

    const drill = await dbGetDrillById(drillId)
    if (!drill || drill.deletedAt) {
      return { success: false as const, error: 'Drill not found' }
    }

    const member = await dbGetUserRoleInTeam(drill.season.teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can update drills' }
    }

    // Verify new assigneeId belongs to this team if provided
    if (parsed.data.assigneeId) {
      const assignee = await prisma.teamMember.findFirst({
        where: { id: parsed.data.assigneeId, teamId: drill.season.teamId },
        select: { id: true },
      })
      if (!assignee) {
        return { success: false as const, error: 'Assignee is not a member of this team' }
      }
    }

    const updated = await dbPatchDrill(drillId, parsed.data)
    return { success: true as const, data: updated }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update drill'
    return { success: false as const, error: message }
  }
}

export async function actionUpdateDrillStatus(drillId: string, status: string) {
  try {
    const { userId } = await requireAuth()

    const drill = await dbGetDrillById(drillId)
    if (!drill || drill.deletedAt) {
      return { success: false as const, error: 'Drill not found' }
    }

    const member = await dbGetUserRoleInTeam(drill.season.teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can update drill status' }
    }

    const parsed = patchDrillSchema.safeParse({ status })
    if (!parsed.success) {
      return { success: false as const, error: 'Invalid status' }
    }

    const updated = await dbPatchDrill(drillId, { status: parsed.data.status })
    return { success: true as const, data: updated }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update drill status'
    return { success: false as const, error: message }
  }
}

export async function actionSoftDeleteDrill(drillId: string) {
  try {
    const { userId } = await requireAuth()

    const drill = await dbGetDrillById(drillId)
    if (!drill || drill.deletedAt) {
      return { success: false as const, error: 'Drill not found' }
    }

    const member = await dbGetUserRoleInTeam(drill.season.teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can delete drills' }
    }

    const deleted = await dbSoftDeleteDrill(drillId)
    return { success: true as const, data: { id: deleted.id, deletedAt: deleted.deletedAt } }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete drill'
    return { success: false as const, error: message }
  }
}
