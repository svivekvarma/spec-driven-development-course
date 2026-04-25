import { prisma } from '@/lib/prisma'
import { SeasonStatus } from '@prisma/client'

export async function dbGetSeasonsByTeam(teamId: string) {
  return prisma.season.findMany({
    where: { teamId },
    include: {
      _count: {
        select: { drills: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function dbGetSeasonById(seasonId: string) {
  return prisma.season.findUnique({
    where: { id: seasonId },
    include: {
      team: {
        include: {
          members: {
            orderBy: { joinedAt: 'asc' },
          },
        },
      },
      _count: {
        select: { drills: true },
      },
    },
  })
}

export async function dbCreateSeason(data: {
  teamId: string
  name: string
  startDate?: string
  endDate?: string
  createdById: string
}) {
  return prisma.season.create({
    data: {
      teamId: data.teamId,
      name: data.name,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
      createdById: data.createdById,
    },
  })
}

export async function dbPatchSeason(
  seasonId: string,
  data: {
    name?: string
    status?: SeasonStatus
    startDate?: string | null
    endDate?: string | null
  }
) {
  return prisma.season.update({
    where: { id: seasonId },
    data: {
      name: data.name,
      status: data.status,
      startDate: data.startDate === null ? null : data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate === null ? null : data.endDate ? new Date(data.endDate) : undefined,
    },
  })
}
