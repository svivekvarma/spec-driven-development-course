import { prisma } from '@/lib/prisma'
import { SportType } from '@prisma/client'

export async function dbGetTeamsByUser(clerkId: string) {
  const memberships = await prisma.teamMember.findMany({
    where: { clerkId },
    select: { teamId: true },
  })
  const teamIds = memberships.map((m) => m.teamId)

  return prisma.team.findMany({
    where: { id: { in: teamIds } },
    include: {
      _count: {
        select: {
          members: true,
          seasons: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function dbGetTeamById(teamId: string) {
  return prisma.team.findUnique({
    where: { id: teamId },
    include: {
      members: {
        orderBy: { joinedAt: 'asc' },
      },
      seasons: {
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: { drills: true },
          },
        },
      },
      _count: {
        select: {
          members: true,
          seasons: true,
        },
      },
    },
  })
}

export async function dbCreateTeam(
  data: { name: string; sportType: SportType; description?: string },
  clerkId: string,
  coachName?: string
) {
  return prisma.$transaction(async (tx) => {
    const team = await tx.team.create({
      data: {
        name: data.name,
        sportType: data.sportType,
        description: data.description,
        createdById: clerkId,
      },
    })

    await tx.teamMember.create({
      data: {
        teamId: team.id,
        clerkId,
        role: 'HEAD_COACH',
        name: coachName ?? 'Head Coach',
      },
    })

    return team
  })
}

export async function dbGetUserRoleInTeam(teamId: string, clerkId: string) {
  const member = await prisma.teamMember.findUnique({
    where: { teamId_clerkId: { teamId, clerkId } },
    select: { role: true, id: true },
  })
  return member
}

export async function dbIsTeamMember(teamId: string, clerkId: string): Promise<boolean> {
  const member = await prisma.teamMember.findUnique({
    where: { teamId_clerkId: { teamId, clerkId } },
    select: { id: true },
  })
  return member !== null
}
