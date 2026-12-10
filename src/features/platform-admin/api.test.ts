import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getPlatformSettings,
  listDevicesForMerchant,
  listMerchantsWithCounts,
  setDeviceActive,
  updatePlatformSettings,
} from './api'

const { fromMock } = vi.hoisted(() => ({ fromMock: vi.fn() }))

vi.mock('../../lib/supabase', () => ({
  supabase: { from: fromMock },
}))

const MERCHANT_ID = 'merchant-1'

beforeEach(() => {
  fromMock.mockReset()
})

describe('listMerchantsWithCounts', () => {
  it('counts only active devices per merchant', async () => {
    fromMock.mockImplementation((table: string) => {
      if (table === 'merchants') {
        return {
          select: () => ({
            order: async () => ({
              data: [{ id: MERCHANT_ID, name: 'Kopi Corner', plan: 'standard' }],
              error: null,
            }),
          }),
        }
      }
      if (table === 'outlets') {
        return { select: async () => ({ data: [{ merchant_id: MERCHANT_ID }], error: null }) }
      }
      if (table === 'devices') {
        return {
          select: async () => ({
            data: [
              { merchant_id: MERCHANT_ID, active: true },
              { merchant_id: MERCHANT_ID, active: true },
              { merchant_id: MERCHANT_ID, active: false },
            ],
            error: null,
          }),
        }
      }
      throw new Error(`unexpected table in test: ${table}`)
    })

    const result = await listMerchantsWithCounts()

    expect(result).toEqual([
      {
        id: MERCHANT_ID,
        name: 'Kopi Corner',
        plan: 'standard',
        outletCount: 1,
        deviceCount: 2,
      },
    ])
  })
})

describe('listDevicesForMerchant', () => {
  it('returns that merchant’s devices ordered by label', async () => {
    const devices = [{ id: 'device-1', merchant_id: MERCHANT_ID, label: 'Device 1', active: true }]
    fromMock.mockImplementation((table: string) => {
      if (table === 'devices') {
        return {
          select: () => ({ eq: () => ({ order: async () => ({ data: devices, error: null }) }) }),
        }
      }
      throw new Error(`unexpected table in test: ${table}`)
    })

    expect(await listDevicesForMerchant(MERCHANT_ID)).toEqual(devices)
  })

  it('propagates a Supabase read error', async () => {
    const readError = new Error('network error')
    fromMock.mockImplementation(() => ({
      select: () => ({ eq: () => ({ order: async () => ({ data: null, error: readError }) }) }),
    }))

    await expect(listDevicesForMerchant(MERCHANT_ID)).rejects.toBe(readError)
  })
})

describe('setDeviceActive', () => {
  it('updates a device’s active flag and returns the saved row', async () => {
    const saved = { id: 'device-1', merchant_id: MERCHANT_ID, active: false }
    const updateMock = vi.fn(() => ({
      eq: () => ({ select: () => ({ single: async () => ({ data: saved, error: null }) }) }),
    }))
    fromMock.mockImplementation((table: string) => {
      if (table === 'devices') return { update: updateMock }
      throw new Error(`unexpected table in test: ${table}`)
    })

    const result = await setDeviceActive('device-1', false)

    expect(updateMock).toHaveBeenCalledWith({ active: false })
    expect(result).toEqual(saved)
  })

  it('propagates a Supabase write error', async () => {
    const writeError = new Error('network error')
    fromMock.mockImplementation(() => ({
      update: () => ({
        eq: () => ({ select: () => ({ single: async () => ({ data: null, error: writeError }) }) }),
      }),
    }))

    await expect(setDeviceActive('device-1', false)).rejects.toBe(writeError)
  })
})

describe('getPlatformSettings', () => {
  it('returns the global settings row', async () => {
    const settings = { id: 'global', support_phone: '012-3456789', support_whatsapp: null }
    fromMock.mockImplementation((table: string) => {
      if (table === 'platform_settings') {
        return {
          select: () => ({ eq: () => ({ single: async () => ({ data: settings, error: null }) }) }),
        }
      }
      throw new Error(`unexpected table in test: ${table}`)
    })

    expect(await getPlatformSettings()).toEqual(settings)
  })

  it('propagates a Supabase read error', async () => {
    const readError = new Error('network error')
    fromMock.mockImplementation(() => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: null, error: readError }) }) }),
    }))

    await expect(getPlatformSettings()).rejects.toBe(readError)
  })
})

describe('updatePlatformSettings', () => {
  it('updates the global settings row and returns the saved row', async () => {
    const saved = { id: 'global', support_phone: '012-9999999', support_whatsapp: null }
    const updateMock = vi.fn(() => ({
      eq: () => ({ select: () => ({ single: async () => ({ data: saved, error: null }) }) }),
    }))
    fromMock.mockImplementation((table: string) => {
      if (table === 'platform_settings') return { update: updateMock }
      throw new Error(`unexpected table in test: ${table}`)
    })

    const result = await updatePlatformSettings({
      support_phone: '012-9999999',
      support_whatsapp: null,
    })

    expect(updateMock).toHaveBeenCalledWith({
      support_phone: '012-9999999',
      support_whatsapp: null,
    })
    expect(result).toEqual(saved)
  })

  it('propagates a Supabase write error', async () => {
    const writeError = new Error('network error')
    fromMock.mockImplementation(() => ({
      update: () => ({
        eq: () => ({ select: () => ({ single: async () => ({ data: null, error: writeError }) }) }),
      }),
    }))

    await expect(
      updatePlatformSettings({ support_phone: null, support_whatsapp: null }),
    ).rejects.toBe(writeError)
  })
})
