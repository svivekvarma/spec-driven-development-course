import { NextRequest } from 'next/server'
import { requireAuth, ForbiddenError, NotFoundError } from '@/lib/auth'
import { success, handleApiError, apiError } from '@/lib/api'
import { patchDrillSchema } from '@/lib/validations'
import { dbGetDrillById, dbPatchDrill, dbSoftDeleteDrill } from '@/lib/db/drills'
import { dbGetUserRoleInTeam, dbIsTeamMember } from '@/lib/db/teams'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: NextRequest,
  { params }: { params: { drillId: string } }
) {
  try {
    const { userId } = await requireAuth()
    const drill = await dbGetDrillById(params.drillId)

    if (!drill || drill.deletedAt) throw new NotFoundError('Drill not found')

    const isMember = await dbIsTeamMember(drill.season.teamId, userId)
    if (!isMember) throw new ForbiddenError()

    return success(drill)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { drillId: string } }
) {
  try {
    const { userId } = await requireAuth()
    const drill = await dbGetDrillById(params.drillId)

    if (!drill || drill.deletedAt) throw new NotFoundError('Drill not found')

    const member = await dbGetUserRoleInTeam(drill.season.teamId, userId)
    if (!member || member.role === 'PLAYER') throw new ForbiddenError()

    const body = await request.json()
    const parsed = patchDrillSchema.parse(body)

    // Verify new assigneeId belongs to this team if provided
    if (parsed.assigneeId) {
      const assignee = await prisma.teamMember.findFirst({
        where: { id: parsed.assigneeId, teamId: drill.season.teamId },
        select: { id: true },
      })
      if (!assignee) {
        return apiError('Assignee is not a member of this team', 'VALIDATION_ERROR', 400)
      }
    }

    const updated = await dbPatchDrill(params.drillId, parsed)
    return success(updated)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { drillId: string } }
) {
  try {
    const { userId } = await requireAuth()
    const drill = await dbGetDrillById(params.drillId)

    if (!drill || drill.deletedAt) throw new NotFoundError('Drill not found')

    const member = await dbGetUserRoleInTeam(drill.season.teamId, userId)
    if (!member || member.role === 'PLAYER') throw new ForbiddenError()

    const deleted = await dbSoftDeleteDrill(params.drillId)
    return success({ id: deleted.id, deletedAt: deleted.deletedAt })
  } catch (err) {
    return handleApiError(err)
  }
}
