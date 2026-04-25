import { describe, it, expect, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/v1/teams/[teamId]/roster/route'
import { cleanDatabase, createTestTeam, addTestRosterMember } from './helpers/db'
import { mockAuthAs, testCoachId, testPlayerId } from './setup'

describe('Roster API', () => {
  beforeEach(async () => {
    await cleanDatabase()
    mockAuthAs(testCoachId)
  })

  describe('GET /api/v1/teams/:teamId/roster', () => {
    it('returns all roster members', async () => {
      const { team } = await createTestTeam(testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`)
      const response = await GET(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(200)
      // The HEAD_COACH was added in createTestTeam, plus our player
      expect(body.data).toHaveLength(2)
    })

    it('returns 403 when not a member', async () => {
      const { team } = await createTestTeam('other_user_id')

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`)
      const response = await GET(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(403)
      expect(body.code).toBe('FORBIDDEN')
    })

    it('returns 404 for non-existent team', async () => {
      const request = new NextRequest('http://localhost/api/v1/teams/nonexistent/roster')
      const response = await GET(request, { params: { teamId: 'nonexistent' } })
      const body = await response.json()

      expect(response.status).toBe(404)
      expect(body.code).toBe('NOT_FOUND')
    })
  })

  describe('POST /api/v1/teams/:teamId/roster', () => {
    it('adds a player and returns 201', async () => {
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`, {
        method: 'POST',
        body: JSON.stringify({
          clerkId: 'user_new_player_123',
          role: 'PLAYER',
          name: 'New Player',
          email: 'player@example.com',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(201)
      expect(body.data.role).toBe('PLAYER')
      expect(body.data.name).toBe('New Player')
      expect(body.data.clerkId).toBe('user_new_player_123')
    })

    it('adds an assistant coach', async () => {
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`, {
        method: 'POST',
        body: JSON.stringify({
          clerkId: 'user_asst_coach_456',
          role: 'ASSISTANT_COACH',
          name: 'Asst Coach',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(201)
      expect(body.data.role).toBe('ASSISTANT_COACH')
    })

    it('returns 409 on duplicate member', async () => {
      const { team } = await createTestTeam(testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`, {
        method: 'POST',
        body: JSON.stringify({
          clerkId: testPlayerId,
          role: 'PLAYER',
          name: 'Duplicate Player',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(409)
      expect(body.code).toBe('CONFLICT')
    })

    it('returns 403 when a PLAYER tries to add member', async () => {
      const { team } = await createTestTeam(testCoachId)
      await addTestRosterMember(team.id, testPlayerId, 'PLAYER')
      mockAuthAs(testPlayerId)

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`, {
        method: 'POST',
        body: JSON.stringify({
          clerkId: 'user_another_player',
          role: 'PLAYER',
          name: 'Another Player',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(403)
      expect(body.code).toBe('FORBIDDEN')
    })

    it('returns 400 if HEAD_COACH role is requested', async () => {
      const { team } = await createTestTeam(testCoachId)

      const request = new NextRequest(`http://localhost/api/v1/teams/${team.id}/roster`, {
        method: 'POST',
        body: JSON.stringify({
          clerkId: 'user_new_head_coach',
          role: 'HEAD_COACH',
          name: 'Attempted Head Coach',
        }),
        headers: { 'Content-Type': 'application/json' },
      })

      const response = await POST(request, { params: { teamId: team.id } })
      const body = await response.json()

      expect(response.status).toBe(400)
      expect(body.code).toBe('VALIDATION_ERROR')
    })
  })
})
