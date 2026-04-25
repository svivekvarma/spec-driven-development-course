import { describe, it, expect, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/v1/drills/route'
import { GET as getDrillById, PATCH, DELETE } from '@/app/api/v1/drills/[drillId]/route'
import {
  cleanDatabase,
  createTestTeam,
  createTestSeason,
  createTestDrill,
  addTestRosterMember,
} from './helpers/db'
import { mockAuthAs, testCoachId, testPlayerId } from './setup'

describe('Drills API', () => {
  beforeEach(async () => {
    await cleanDatabase()
    mockAuthAs(testCoachId)
  })

  describe('GET /api/v1/drills?seasonId=', () => {
    it('returns drills for a season', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      await createTestDrill(season.id, testCoachId)
      await createTestDrill(season.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/drills?seasonId=${season.id}`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(2)
    })

    it('excludes soft-deleted drills', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill1 = await createTestDrill(season.id, testCoachId)
      await createTestDrill(season.id, testCoachId)

      // Soft-delete drill1
      const { prisma } = await import('@/lib/prisma')
      await prisma.drill.update({
        where: { id: drill1.id },
        data: { deletedAt: new Date() },
      })

      const request = new NextRequest(`http://localhost/api/v1/drills?seasonId=${season.id}`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(1)
    })

    it('filters by status', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      await createTestDrill(season.id, testCoachId, { status: 'PLANNED' })
      await createTestDrill(season.id, testCoachId, { status: 'ACTIVE' })
      await createTestDrill(season.id, testCoachId, { status: 'DONE' })

      const request = new NextRequest(`http://localhost/api/v1/drills?seasonId=${season.id}&status=PLANNED`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(1)
      expect(body.data[0].status).toBe('PLANNED')
    })

    it('filters by assigneeId', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const player = await addTestRosterMember(team.id, testPlayerId, 'PLAYER')
      await createTestDrill(season.id, testCoachId, { assigneeId: player.id })
      await createTestDrill(season.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/drills?seasonId=${season.id}&assigneeId=${player.id}`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data).toHaveLength(1)
      expect(body.data[0].assigneeId).toBe(player.id)
    })

    it('returns 400 when seasonId is missing', async () => {
      const request = new NextRequest('http://localhost/api/v1/drills')
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 403 when not a team member', async () => {
      const { team } = await createTestTeam('other_user_id')
      const season = await createTestSeason(team.id, 'other_user_id')

      const request = new NextRequest(`http://localhost/api/v1/drills?seasonId=${season.id}`)
      const response = await GET(request)
      const body = await response.json()

      expect(response.status).toBe(403)
    })
  })

  describe('POST /api/v1/drills', () => {
    it('creates a drill with 201', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest('http://localhost/api/v1/drills', {
        method: 'POST',
        body: JSON.stringify({
          seasonId: season.id,
          title: 'Passing Routes',
          type: 'SKILL',
          durationMin: 30,
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(201)
      expect(body.data.title).toBe('Passing Routes')
      expect(body.data.status).toBe('PLANNED')
      expect(body.data.durationMin).toBe(30)
    })

    it('returns 400 when title is too short', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest('http://localhost/api/v1/drills', {
        method: 'POST',
        body: JSON.stringify({ seasonId: season.id, title: 'AB', type: 'SKILL' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })

    it('returns 400 when type is invalid', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest('http://localhost/api/v1/drills', {
        method: 'POST',
        body: JSON.stringify({ seasonId: season.id, title: 'Valid Title', type: 'INVALID' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
    })

    it('returns 400 when durationMin exceeds 180', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest('http://localhost/api/v1/drills', {
        method: 'POST',
        body: JSON.stringify({ seasonId: season.id, title: 'Long Drill', type: 'CONDITIONING', durationMin: 200 }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
    })

    it('returns 400 when assigneeId does not belong to the team', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)

      const request = new NextRequest('http://localhost/api/v1/drills', {
        method: 'POST',
        body: JSON.stringify({
          seasonId: season.id,
          title: 'Assigned Drill',
          type: 'SKILL',
          assigneeId: 'nonexistent_member_id',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(400)
    })

    it('returns 403 when player tries to create drill', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')
      mockAuthAs(testPlayerId)

      const request = new NextRequest('http://localhost/api/v1/drills', {
        method: 'POST',
        body: JSON.stringify({ seasonId: season.id, title: 'Player Drill', type: 'SKILL' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request)
      const body = await response.json()

      expect(response.status).toBe(403)
    })
  })

  describe('GET /api/v1/drills/:drillId', () => {
    it('returns drill details', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`)
      const response = await getDrillById(request, { params: { drillId: drill.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.id).toBe(drill.id)
    })

    it('returns 404 for non-existent drill', async () => {
      const request = new NextRequest('http://localhost/api/v1/drills/nonexistent')
      const response = await getDrillById(request, { params: { drillId: 'nonexistent' } })
      const body = await response.json()

      expect(response.status).toBe(404)
    })

    it('returns 404 for soft-deleted drill', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)

      const { prisma } = await import('@/lib/prisma')
      await prisma.drill.update({
        where: { id: drill.id },
        data: { deletedAt: new Date() },
      })

      const request = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`)
      const response = await getDrillById(request, { params: { drillId: drill.id } })
      const body = await response.json()

      expect(response.status).toBe(404)
    })
  })

  describe('PATCH /api/v1/drills/:drillId', () => {
    it('partially updates a drill', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: 'Updated Drill Title', durationMin: 45 }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PATCH(request, { params: { drillId: drill.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.title).toBe('Updated Drill Title')
      expect(body.data.durationMin).toBe(45)
    })

    it('returns 403 when player tries to patch', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')
      mockAuthAs(testPlayerId)

      const request = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: 'Player Edit' }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await PATCH(request, { params: { drillId: drill.id } })
      expect(response.status).toBe(403)
    })
  })

  describe('DELETE /api/v1/drills/:drillId', () => {
    it('soft-deletes a drill', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`, {
        method: 'DELETE',
      })

      const response = await DELETE(request, { params: { drillId: drill.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      expect(body.data.id).toBe(drill.id)
      expect(body.data.deletedAt).not.toBeNull()
    })

    it('returns 404 for GET after soft-delete', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)

      // Delete it
      const deleteRequest = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`, {
        method: 'DELETE',
      })
      await DELETE(deleteRequest, { params: { drillId: drill.id } })

      // Now GET should return 404
      const getRequest = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`)
      const getResponse = await getDrillById(getRequest, { params: { drillId: drill.id } })
      expect(getResponse.status).toBe(404)
    })

    it('returns 403 when player tries to delete', async () => {
      const { team } = await createTestTeam(testCoachId)
      const season = await createTestSeason(team.id, testCoachId)
      const drill = await createTestDrill(season.id, testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')
      mockAuthAs(testPlayerId)

      const request = new NextRequest(`http://localhost/api/v1/drills/${drill.id}`, {
        method: 'DELETE',
      })

      const response = await DELETE(request, { params: { drillId: drill.id } })
      expect(response.status).toBe(403)
    })
  })
})
