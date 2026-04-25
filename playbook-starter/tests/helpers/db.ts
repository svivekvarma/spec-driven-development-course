import { prisma } from '@/lib/prisma'
import { TeamRole, DrillType, DrillStatus } from '@prisma/client'

export async function createTestTeam(coachClerkId: string) {
  const team = await prisma.team.create({
    data: {
      name: `Test Team ${Date.now()}`,
      sportType: 'FOOTBALL',
      createdById: coachClerkId,
    },
  })

  const member = await prisma.teamMember.create({
    data: {
      teamId: team.id,
      clerkId: coachClerkId,
      role: 'HEAD_COACH',
      name: 'Test Coach',
    },
  })

  return { team, member }
}

export async function createTestSeason(teamId: string, coachClerkId: string) {
  return prisma.season.create({
    data: {
      teamId,
      name: `Test Season ${Date.now()}`,
      status: 'UPCOMING',
      createdById: coachClerkId,
    },
  })
}

export async function addTestRosterMember(
  teamId: string,
  clerkId: string,
  role: TeamRole
) {
  return prisma.teamMember.create({
    data: {
      teamId,
      clerkId,
      role,
      name: `Test Member ${role} ${Date.now()}`,
    },
  })
}

export interface DrillCreateInput {
  title?: string
  type?: DrillType
  status?: DrillStatus
  description?: string
  durationMin?: number
  assigneeId?: string
}

export async function createTestDrill(
  seasonId: string,
  coachClerkId: string,
  overrides: Partial<DrillCreateInput> = {}
) {
  return prisma.drill.create({
    data: {
      seasonId,
      title: overrides.title ?? `Test Drill ${Date.now()}`,
      type: overrides.type ?? 'SKILL',
      status: overrides.status ?? 'PLANNED',
      description: overrides.description,
      durationMin: overrides.durationMin,
      assigneeId: overrides.assigneeId,
      createdById: coachClerkId,
    },
  })
}

export async function cleanDatabase() {
  await prisma.drill.deleteMany()
  await prisma.season.deleteMany()
  await prisma.teamMember.deleteMany()
  await prisma.team.deleteMany()
}
