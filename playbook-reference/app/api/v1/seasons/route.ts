import { NextRequest } from 'next/server'
import { requireAuth, ForbiddenError, NotFoundError } from '@/lib/auth'
import { success, handleApiError, apiError } from '@/lib/api'
import { createSeasonSchema } from '@/lib/validations'
import { dbGetSeasonsByTeam, dbCreateSeason } from '@/lib/db/seasons'
import { dbGetUserRoleInTeam, dbIsTeamMember, dbGetTeamById } from '@/lib/db/teams'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await requireAuth()
    const { searchParams } = new URL(request.url)
    const teamId = searchParams.get('teamId')

    if (!teamId) {
      return apiError('teamId query parameter is required', 'VALIDATION_ERROR', 400)
    }

    const team = await dbGetTeamById(teamId)
    if (!team) throw new NotFoundError('Team not found')

    const isMember = await dbIsTeamMember(teamId, userId)
    if (!isMember) throw new ForbiddenError()

    const seasons = await dbGetSeasonsByTeam(teamId)
    return success(seasons)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth()
    const body = await request.json()
    const parsed = createSeasonSchema.parse(body)

    const team = await dbGetTeamById(parsed.teamId)
    if (!team) throw new NotFoundError('Team not found')

    const member = await dbGetUserRoleInTeam(parsed.teamId, userId)
    if (!member || member.role === 'PLAYER') throw new ForbiddenError()

    const season = await dbCreateSeason({ ...parsed, createdById: userId })
    return success(season, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
