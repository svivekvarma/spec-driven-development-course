import { prisma } from '@/lib/prisma'
import { TeamRole } from '@prisma/client'

export async function dbGetRosterByTeam(teamId: string) {
  return prisma.teamMember.findMany({
    where: { teamId },
    orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
  })
}

export async function dbAddToRoster(data: {
  teamId: string
  clerkId: string
  role: TeamRole
  name: string
  email?: string
}) {
  return prisma.teamMember.create({
    data: {
      teamId: data.teamId,
      clerkId: data.clerkId,
      role: data.role,
      name: data.name,
      email: data.email,
    },
  })
}

export async function dbRemoveFromRoster(memberId: string) {
  return prisma.teamMember.delete({
    where: { id: memberId },
  })
}

export async function dbGetRosterMemberById(memberId: string) {
  return prisma.teamMember.findUnique({
    where: { id: memberId },
  })
}

export async function dbCheckRosterDuplicate(teamId: string, clerkId: string): Promise<boolean> {
  const existing = await prisma.teamMember.findUnique({
    where: { teamId_clerkId: { teamId, clerkId } },
    select: { id: true },
  })
  return existing !== null
}
