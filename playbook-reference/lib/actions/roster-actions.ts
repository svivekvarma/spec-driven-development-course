'use server'

import { requireAuth } from '@/lib/auth'
import { createRosterMemberSchema } from '@/lib/validations'
import { dbAddToRoster, dbRemoveFromRoster, dbGetRosterByTeam, dbCheckRosterDuplicate, dbGetRosterMemberById } from '@/lib/db/roster'
import { dbGetUserRoleInTeam, dbIsTeamMember } from '@/lib/db/teams'

export async function actionAddToRoster(
  teamId: string,
  formData: {
    clerkId: string
    role: string
    name: string
    email?: string
  }
) {
  try {
    const { userId } = await requireAuth()

    const member = await dbGetUserRoleInTeam(teamId, userId)
    if (!member || member.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can add roster members' }
    }

    const parsed = createRosterMemberSchema.safeParse(formData)
    if (!parsed.success) {
      const firstError = parsed.error.errors[0]
      return { success: false as const, error: firstError?.message ?? 'Validation failed' }
    }

    const isDuplicate = await dbCheckRosterDuplicate(teamId, parsed.data.clerkId)
    if (isDuplicate) {
      return { success: false as const, error: 'This user is already a member of this team', code: 'CONFLICT' as const }
    }

    const newMember = await dbAddToRoster({
      teamId,
      clerkId: parsed.data.clerkId,
      role: parsed.data.role,
      name: parsed.data.name,
      email: parsed.data.email,
    })
    return { success: true as const, data: newMember }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to add roster member'
    return { success: false as const, error: message }
  }
}

export async function actionRemoveFromRoster(memberId: string) {
  try {
    const { userId } = await requireAuth()

    const memberToRemove = await dbGetRosterMemberById(memberId)
    if (!memberToRemove) {
      return { success: false as const, error: 'Member not found' }
    }

    // Check if the requesting user is a coach on this team
    const requestingMember = await dbGetUserRoleInTeam(memberToRemove.teamId, userId)
    if (!requestingMember || requestingMember.role === 'PLAYER') {
      return { success: false as const, error: 'Only coaches can remove roster members' }
    }

    // Cannot remove the head coach
    if (memberToRemove.role === 'HEAD_COACH') {
      return { success: false as const, error: 'Cannot remove the head coach' }
    }

    await dbRemoveFromRoster(memberId)
    return { success: true as const, data: { id: memberId } }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to remove roster member'
    return { success: false as const, error: message }
  }
}

export async function actionGetRoster(teamId: string) {
  try {
    const { userId } = await requireAuth()

    const isMember = await dbIsTeamMember(teamId, userId)
    if (!isMember) {
      return { success: false as const, error: 'You are not a member of this team' }
    }

    const members = await dbGetRosterByTeam(teamId)
    return { success: true as const, data: members }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch roster'
    return { success: false as const, error: message }
  }
}
