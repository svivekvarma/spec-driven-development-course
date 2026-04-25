import { NextRequest } from 'next/server'
import { requireAuth, ForbiddenError, NotFoundError } from '@/lib/auth'
import { success, handleApiError, apiError } from '@/lib/api'
import { createRosterMemberSchema } from '@/lib/validations'
import { dbGetRosterByTeam, dbAddToRoster, dbCheckRosterDuplicate } from '@/lib/db/roster'
import { dbGetUserRoleInTeam, dbIsTeamMember, dbGetTeamById } from '@/lib/db/teams'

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

    const members = await dbGetRosterByTeam(params.teamId)
    return success(members)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const { userId } = await requireAuth()

    const team = await dbGetTeamById(params.teamId)
    if (!team) throw new NotFoundError('Team not found')

    const member = await dbGetUserRoleInTeam(params.teamId, userId)
    if (!member || member.role === 'PLAYER') throw new ForbiddenError()

    const body = await request.json()
    const parsed = createRosterMemberSchema.parse(body)

    const isDuplicate = await dbCheckRosterDuplicate(params.teamId, parsed.clerkId)
    if (isDuplicate) {
      return apiError('User is already a member of this team', 'CONFLICT', 409)
    }

    const newMember = await dbAddToRoster({
      teamId: params.teamId,
      clerkId: parsed.clerkId,
      role: parsed.role,
      name: parsed.name,
      email: parsed.email,
    })
    return success(newMember, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
