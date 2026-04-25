import { describe, it, expect, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/v1/teams/route'
import { GET as getTeamById } from '@/app/api/v1/teams/[teamId]/route'
import { cleanDatabase, createTestTeam } from './helpers/db'
import { mockAuthAs, mockAuthAsUnauthenticated, testCoachId } from './setup'

describe('Teams API', () => {
  beforeEach(async () => {
    await cleanDatabase()
    mockAuthAs(testCoachId)
  })

  describe('GET /api/v1/teams', () => {
    it('returns empty array when user has no teams', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams')
      const response = await GET()
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toEqual([])
    })

    it("returns user's teams", async () => {
      await createTestTeam(testCoachId)
      await createTestTeam(testCoachId)

      const response = await GET()
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(2)
      expect(body.data[0]).toHaveProperty('name')
      expect(body.data[0]._count).toHaveProperty('members')
      expect(body.data[0]._count).toHaveProperty('seasons')
    })

    it('returns 401 when unauthenticated', async () => {
      mockAuthAsUnauthenticated()
      const response = await GET()
      const body = await response.json()

      expect(response.status).toBe(401)
      expect(body.code).toBe('UNAUTHORIZED')
    })

    it('does not return teams from other users', async () => {
      await createTestTeam('other_user_id')

      const response = await GET()
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(0)
    })
  })

  describe('POST /api/v1/teams', () => {
    it('creates a team and returns 201', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Thunder Hawks',
          sportType: 'FOOTBALL',
          description: 'A great team',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(201)
      expect(body.data.name).toBe('Thunder Hawks')
      expect(body.data.sportType).toBe('FOOTBALL')
      expect(body.data.createdById).toBe(testCoachId)
    })

    it('auto-adds creator as HEAD_COACH member', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({ name: 'Auto Coach Team', sportType: 'SOCCER' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(201)
      const teamId = body.data.id

      // Verify the coach is a HEAD_COACH member
      const { prisma } = await import('@/lib/prisma')
      const member = await prisma.teamMember.findFirst({
        where: { teamId, clerkId: testCoachId },
      })
      expect(member).not.toBeNull()
      expect(member?.role).toBe('HEAD_COACH')
    })

    it('returns 400 when name is missing', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({ sportType: 'FOOTBALL' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 400 when name is too short', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({ name: 'A', sportType: 'FOOTBALL' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 400 when sportType is invalid', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({ name: 'Valid Name', sportType: 'INVALID_SPORT' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 401 when unauthenticated', async () => {
      mockAuthAsUnauthenticated()
      const request = new NextRequest('http://localhost/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({ name: 'Team', sportType: 'FOOTBALL' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      expect(response.status).toBe(401)
    })
  })

  describe('GET /api/v1/teams/:teamId', () => {
    it('returns team details for member', async () => {
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}`)
      const response = await getTeamById(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.id).toBe(team.id)
      expect(body.data.name).toBe(team.name)
    })

    it('returns 403 when not a member', async () => {
      const { team } = await createTestTeam('other_user_id')

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}`)
      const response = await getTeamById(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(403)
      expect(body.code).toBe('FORBIDDEN')
    })

    it('returns 404 for non-existent team', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams/nonexistentid')
      const response = await getTeamById(request, { params: { teamId: 'nonexistentid' } })
      const body = await response.json()

      expect(response.status).toBe(404)
      expect(body.code).toBe('NOT_FOUND')
    })

    it('returns 401 when unauthenticated', async () => {
      mockAuthAsUnauthenticated()
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}`)
      const response = await getTeamById(request, { params: { teamId: team.id } })
      expect(response.status).toBe(401)
    })
  })
})
