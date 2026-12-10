import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '../../lib/db'
import { pullPlatformSettings } from './pullPlatformSettings'

const { fromMock } = vi.hoisted(() => ({ fromMock: vi.fn() }))

vi.mock('../../lib/supabase', () => ({
  supabase: { from: fromMock },
}))

const SETTINGS = {
  id: 'global',
  support_phone: '012-3456789',
  support_whatsapp: '012-3456789',
  updated_at: '2026-12-11T00:00:00.000Z',
}

beforeEach(async () => {
  await db.platform_settings.clear()
  fromMock.mockReset()
})

describe('pullPlatformSettings', () => {
  it('pulls the global row into Dexie', async () => {
    fromMock.mockImplementation(() => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: SETTINGS, error: null }) }),
      }),
    }))

    await pullPlatformSettings()

    expect(await db.platform_settings.get('global')).toEqual(SETTINGS)
  })

  it('does nothing when the row does not exist yet', async () => {
    fromMock.mockImplementation(() => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
    }))

    await pullPlatformSettings()

    expect(await db.platform_settings.count()).toBe(0)
  })

  it('propagates a Supabase read error', async () => {
    const readError = new Error('network error')
    fromMock.mockImplementation(() => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: readError }) }),
      }),
    }))

    await expect(pullPlatformSettings()).rejects.toBe(readError)
  })
})
