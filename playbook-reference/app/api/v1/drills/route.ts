import { NextRequest } from 'next/server'
import { requireAuth, ForbiddenError, NotFoundError } from '@/lib/auth'
import { success, handleApiError, apiError } from '@/lib/api'
import { createDrillSchema } from '@/lib/validations'
import { dbGetDrillsBySeason, dbCreateDrill } from '@/lib/db/drills'
import { dbGetSeasonById } from '@/lib/db/seasons'
import { dbGetUserRoleInTeam, dbIsTeamMember } from '@/lib/db/teams'
import { prisma } from '@/lib/prisma'
import { DrillStatus } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await requireAuth()
    const { searchParams } = new URL(request.url)
    const seasonId = searchParams.get('seasonId')

    if (!seasonId) {
      return apiError('seasonId query parameter is required', 'VALIDATION_ERROR', 400)
    }

    const season = await dbGetSeasonById(seasonId)
    if (!season) throw new NotFoundError('Season not found')

    const isMember = await dbIsTeamMember(season.teamId, userId)
    if (!isMember) throw new ForbiddenError()

    const statusParam = searchParams.get('status') as DrillStatus | null
    const assigneeId = searchParams.get('assigneeId')

    const filters: Record<string, unknown> = {}
    if (statusParam) filters['status'] = statusParam
    if (assigneeId) filters['assigneeId'] = assigneeId

    const drills = await dbGetDrillsBySeason(seasonId, filters as { status?: DrillStatus; assigneeId?: string })
    return success(drills)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth()
    const body = await request.json()
    const parsed = createDrillSchema.parse(body)

    const season = await dbGetSeasonById(parsed.seasonId)
    if (!season) throw new NotFoundError('Season not found')

    const member = await dbGetUserRoleInTeam(season.teamId, userId)
    if (!member || member.role === 'PLAYER') throw new ForbiddenError()

    // Verify assigneeId belongs to this team
    if (parsed.assigneeId) {
      const assignee = await prisma.teamMember.findFirst({
        where: { id: parsed.assigneeId, teamId: season.teamId },
        select: { id: true },
      })
      if (!assignee) {
        return apiError('Assignee is not a member of this team', 'VALIDATION_ERROR', 400)
      }
    }

    const drill = await dbCreateDrill({ ...parsed, createdById: userId })
    return success(drill, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
