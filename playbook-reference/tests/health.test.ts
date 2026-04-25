import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/v1/health/route'

describe('GET /api/v1/health', () => {
  it('returns 200 with status ok and timestamp', async () => {
    const request = new NextRequest('http://localhost/api/v1/health')
    const response = await GET()
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.data.status).toBe('ok')
    expect(typeof body.data.timestamp).toBe('string')
    // Verify it's a valid ISO timestamp
    expect(() => new Date(body.data.timestamp)).not.toThrow()
    expect(new Date(body.data.timestamp).toISOString()).toBe(body.data.timestamp)
  })
})
