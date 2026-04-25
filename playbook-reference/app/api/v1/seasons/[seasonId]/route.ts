import { NextRequest } from 'next/server'
import { requireAuth, ForbiddenError, NotFoundError } from '@/lib/auth'
import { success, handleApiError, apiError } from '@/lib/api'
import { patchSeasonSchema } from '@/lib/validations'
import { dbGetSeasonById, dbPatchSeason } from '@/lib/db/seasons'
import { dbGetUserRoleInTeam, dbIsTeamMember } from '@/lib/db/teams'
import { SEASON_STATUS_ORDER } from '@/lib/constants'

export async function GET(
  _request: NextRequest,
  { params }: { params: { seasonId: string } }
) {
  try {
    const { userId } = await requireAuth()
    const season = await dbGetSeasonById(params.seasonId)
    if (!season) throw new NotFoundError('Season not found')

    const isMember = await dbIsTeamMember(season.teamId, userId)
    if (!isMember) throw new ForbiddenError()

    return success(season)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { seasonId: string } }
) {
  try {
    const { userId } = await requireAuth()
    const body = await request.json()
    const parsed = patchSeasonSchema.parse(body)

    const season = await dbGetSeasonById(params.seasonId)
    if (!season) throw new NotFoundError('Season not found')

    const member = await dbGetUserRoleInTeam(season.teamId, userId)
    if (!member || member.role === 'PLAYER') throw new ForbiddenError()

    // Validate status transition if status is being changed
    if (parsed.status && parsed.status !== season.status) {
      const currentIdx = SEASON_STATUS_ORDER.indexOf(season.status)
      const newIdx = SEASON_STATUS_ORDER.indexOf(parsed.status)
      if (newIdx !== currentIdx + 1) {
        return apiError('Invalid status transition', 'VALIDATION_ERROR', 400)
      }
    }

    const updated = await dbPatchSeason(params.seasonId, parsed)
    return success(updated)
  } catch (err) {
    return handleApiError(err)
  }
}
