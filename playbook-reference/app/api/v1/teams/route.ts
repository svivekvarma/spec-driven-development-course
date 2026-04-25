import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { success, handleApiError } from '@/lib/api'
import { createTeamSchema } from '@/lib/validations'
import { dbGetTeamsByUser, dbCreateTeam } from '@/lib/db/teams'

export async function GET() {
  try {
    const { userId } = await requireAuth()
    const teams = await dbGetTeamsByUser(userId)
    return success(teams)
  } catch (err) {
    return handleApiError(err)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth()
    const body = await request.json()
    const parsed = createTeamSchema.parse(body)
    const team = await dbCreateTeam(parsed, userId)
    return success(team, 201)
  } catch (err) {
    return handleApiError(err)
  }
}
