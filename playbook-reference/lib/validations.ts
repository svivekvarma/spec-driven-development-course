import { z } from 'zod'
import { DrillStatus, DrillType, SeasonStatus, SportType, TeamRole } from '@prisma/client'

export const createTeamSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80, 'Name must be at most 80 characters'),
  sportType: z.nativeEnum(SportType, { errorMap: () => ({ message: 'Invalid sport type' }) }),
  description: z.string().max(200, 'Description must be at most 200 characters').optional(),
})

export const createSeasonSchema = z
  .object({
    teamId: z.string().min(1, 'Team ID is required'),
    name: z.string().min(2, 'Name must be at least 2 characters').max(80, 'Name must be at most 80 characters'),
    startDate: z.string().datetime({ offset: true }).optional().or(z.literal('').transform(() => undefined)).optional(),
    endDate: z.string().datetime({ offset: true }).optional().or(z.literal('').transform(() => undefined)).optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate) > new Date(data.startDate)
      }
      return true
    },
    { message: 'End date must be after start date', path: ['endDate'] }
  )

export const patchSeasonSchema = z
  .object({
    name: z.string().min(2).max(80).optional(),
    status: z.nativeEnum(SeasonStatus).optional(),
    startDate: z.string().datetime({ offset: true }).optional().nullable(),
    endDate: z.string().datetime({ offset: true }).optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate) > new Date(data.startDate)
      }
      return true
    },
    { message: 'End date must be after start date', path: ['endDate'] }
  )

export const createDrillSchema = z.object({
  seasonId: z.string().min(1, 'Season ID is required'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(80, 'Title must be at most 80 characters'),
  type: z.nativeEnum(DrillType, { errorMap: () => ({ message: 'Invalid drill type' }) }),
  description: z.string().max(500, 'Description must be at most 500 characters').optional(),
  durationMin: z.number().int().min(1, 'Duration must be at least 1 minute').max(180, 'Duration must be at most 180 minutes').optional(),
  assigneeId: z.string().optional(),
})

export const patchDrillSchema = z.object({
  title: z.string().min(3).max(80).optional(),
  type: z.nativeEnum(DrillType).optional(),
  description: z.string().max(500).optional().nullable(),
  durationMin: z.number().int().min(1).max(180).optional().nullable(),
  assigneeId: z.string().optional().nullable(),
  status: z.nativeEnum(DrillStatus).optional(),
})

export const createRosterMemberSchema = z.object({
  clerkId: z.string().min(1, 'Clerk User ID is required'),
  role: z.enum(['ASSISTANT_COACH', 'PLAYER'] as const, {
    errorMap: () => ({ message: 'Role must be ASSISTANT_COACH or PLAYER' }),
  }),
  name: z.string().min(1, 'Name is required').max(80, 'Name must be at most 80 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('').transform(() => undefined)).optional(),
})

export type CreateTeamInput = z.infer<typeof createTeamSchema>
export type CreateSeasonInput = z.infer<typeof createSeasonSchema>
export type PatchSeasonInput = z.infer<typeof patchSeasonSchema>
export type CreateDrillInput = z.infer<typeof createDrillSchema>
export type PatchDrillInput = z.infer<typeof patchDrillSchema>
export type CreateRosterMemberInput = z.infer<typeof createRosterMemberSchema>
