import { NextRequest } from 'next/server'
import { requireAuth, ForbiddenError, NotFoundError } from '@/lib/auth'
import { success, handleApiError } from '@/lib/api'
import { dbGetTeamById, dbIsTeamMember } from '@/lib/db/teams'

export async function GET(
  _request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const { userId } = await requireAuth()
    const team = await dbGetTeamById(params.teamId)
    if (!team) throw new NotFoundError('Team not found')

    const isMember = await dbIsTeamMember(params.teamId, userId)
    if (!isMember) throw new ForbiddenError()

    return success(team)
  } catch (err) {
    return handleApiError(err)
  }
}
