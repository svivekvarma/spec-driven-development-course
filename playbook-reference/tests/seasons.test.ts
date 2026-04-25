import { describe, it, expect, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/v1/seasons/route'
import { GET as getSeasonById, PATCH } from '@/app/api/v1/seasons/[seasonId]/route'
import { cleanDatabase, createTestTeam, createTestSeason, addTestRosterMember } from './helpers/db'
import { mockAuthAs, mockAuthAsUnauthenticated, testCoachId, testPlayerId } from './setup'

describe('Seasons API', () => {
  beforeEach(async () => {
    await cleanDatabase()
    mockAuthAs(testCoachId)
  })

  describe('GET /api/v1/seasons?teamId=', () => {
    it('returns seasons for the team', async () => {
      const { team } = await createTestTeam(testCoachId)
      await createTestSeason(team.id, testCoachId)
      await createTestSeason(team.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/seasons?teamId=${team.id}`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(2)
    })

    it('returns 400 when teamId is missing', async () => {
      const request = new NextRequest('http://localhost/api/v1/seasons')
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 403 when not a team member', async () => {
      const { team } = await createTestTeam('other_user_id')

      const request = new NextRequest(`http://localhost/api/v1/seasons?teamId=${team.id}`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(403)
      expect(body.code).toBe('FORBIDDEN')
    })

    it('returns 401 when unauthenticated', async () => {
      mockAuthAsUnauthenticated()
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/seasons?teamId=${team.id}`)
      const response = await GET(request)
      expect(response.status).toBe(401)
    })
  })

  describe('POST /api/v1/seasons', () => {
    it('creates a season with 201', async () => {
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest('http://localhost/api/v1/seasons', {
        method: 'POST',
        body: JSON.stringify({
          teamId: team.id,
          name: 'Spring 2025',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(201)
      expect(body.data.name).toBe('Spring 2025')
      expect(body.data.teamId).toBe(team.id)
      expect(body.data.status).toBe('UPCOMING')
    })

    it('rejects if endDate before startDate', async () => {
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest('http://localhost/api/v1/seasons', {
        method: 'POST',
        body: JSON.stringify({
          teamId: team.id,
          name: 'Bad Dates Season',
          startDate: '2025-12-01T00:00:00.000Z',
          endDate: '2025-01-01T00:00:00.000Z',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 403 if player tries to create season', async () => {
      const { team } = await createTestTeam(testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')
      mockAuthAs(testPlayerId)

      const request = new NextRequest('http://localhost/api/v1/seasons', {
        method: 'POST',
        body: JSON.stringify({ teamId: team.id, name: 'Player Season' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(403)
      expect(body.code).toBe('FORBIDDEN')
    })
  })

  describe('GET /api/v1/seasons/:seasonId', () => {
    it('returns season details for member', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/seasons/${season.id}`)
      const response = await getSeasonById(request, { params: { seasonId: season.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.id).toBe(season.id)
    })

    it('returns 404 for non-existent season', async () => {
      const request = new NextRequest('http://localhost/api/v1/seasons/nonexistent')
      const response = await getSeasonById(request, { params: { seasonId: 'nonexistent' } })
      const body = await response.json()

      expect(response.status).toBe(404)
      expect(body.code).toBe('NOT_FOUND')
    })
  })

  describe('PATCH /api/v1/seasons/:seasonId (status transitions)', () => {
    it('allows forward status transition UPCOMING → ACTIVE', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/seasons/${season.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'ACTIVE' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PATCH(request, { params: { seasonId: season.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.status).toBe('ACTIVE')
    })

    it('rejects backward status transition ACTIVE → UPCOMING', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      // First advance to ACTIVE
      const { prisma } = await import('@/lib/prisma')
      await prisma.season.update({
        where: { id: season.id },
        data: { status: 'ACTIVE' },
      })

      const request = new NextRequest(`http://localhost/api/v1/seasons/${season.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'UPCOMING' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PATCH(request, { params: { seasonId: season.id } })
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
      expect(body.error).toContain('Invalid status transition')
    })

    it('rejects skipping status levels', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/seasons/${season.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'COMPLETED' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PATCH(request, { params: { seasonId: season.id } })
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('allows patching name without status change', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/seasons/${season.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: 'Updated Season Name' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PATCH(request, { params: { seasonId: season.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.name).toBe('Updated Season Name')
    })
  })
})
