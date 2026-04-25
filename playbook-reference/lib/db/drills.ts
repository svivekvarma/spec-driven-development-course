import { prisma } from '@/lib/prisma'
import { DrillStatus, DrillType } from '@prisma/client'

export interface DrillFilters {
  status?: DrillStatus
  assigneeId?: string
}

export async function dbGetDrillsBySeason(seasonId: string, filters?: DrillFilters) {
  return prisma.drill.findMany({
    where: {
      seasonId,
      deletedAt: null,
      ...filters,
    },
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function dbGetDrillById(drillId: string) {
  return prisma.drill.findUnique({
    where: { id: drillId },
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
        },
      },
      season: {
        select: {
          id: true,
          teamId: true,
        },
      },
    },
  })
}

export async function dbCreateDrill(data: {
  seasonId: string
  title: string
  type: DrillType
  description?: string
  durationMin?: number
  assigneeId?: string
  createdById: string
}) {
  return prisma.drill.create({
    data: {
      seasonId: data.seasonId,
      title: data.title,
      type: data.type,
      description: data.description,
      durationMin: data.durationMin,
      assigneeId: data.assigneeId,
      createdById: data.createdById,
    },
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })
}

export async function dbPatchDrill(
  drillId: string,
  data: {
    title?: string
    type?: DrillType
    description?: string | null
    durationMin?: number | null
    assigneeId?: string | null
    status?: DrillStatus
  }
) {
  return prisma.drill.update({
    where: { id: drillId },
    data: {
      title: data.title,
      type: data.type,
      description: data.description,
      durationMin: data.durationMin,
      assigneeId: data.assigneeId,
      status: data.status,
    },
    include: {
      assignee: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })
}

export async function dbSoftDeleteDrill(drillId: string) {
  return prisma.drill.update({
    where: { id: drillId },
    data: { deletedAt: new Date() },
  })
}
