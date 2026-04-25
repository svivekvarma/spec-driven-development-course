import { prisma } from '@/lib/prisma'

export async function dbGetDashboardStats(clerkId: string) {
  // Get all teams the user is a member of
  const memberships = await prisma.teamMember.findMany({
    where: { clerkId },
    select: { teamId: true },
  })
  const teamIds = memberships.map((m) => m.teamId)

  if (teamIds.length === 0) {
    return { teamCount: 0, activeSeasonCount: 0, plannedDrillCount: 0 }
  }

  // Count active seasons across user's teams
  const activeSeasons = await prisma.season.findMany({
    where: {
      teamId: { in: teamIds },
      status: 'ACTIVE',
    },
    select: { id: true },
  })
  const activeSeasonIds = activeSeasons.map((s) => s.id)

  // Count PLANNED drills across active seasons
  const plannedDrillCount =
    activeSeasonIds.length > 0
      ? await prisma.drill.count({
          where: {
            seasonId: { in: activeSeasonIds },
            status: 'PLANNED',
            deletedAt: null,
          },
        })
      : 0

  return {
    teamCount: teamIds.length,
    activeSeasonCount: activeSeasons.length,
    plannedDrillCount,
  }
}
