import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setBluetoothPrinterAddress } from '../../lib/localSession'
import type { Settings } from '../../lib/types'
import { getReceiptPrintingProvider } from './getPrintingProvider'
import type { PrintingProvider } from './types'

const {
  isNativePlatformMock,
  createCapacitorBluetoothProviderMock,
  createNetworkBridgeProviderMock,
} = vi.hoisted(() => ({
  isNativePlatformMock: vi.fn(),
  createCapacitorBluetoothProviderMock: vi.fn(),
  createNetworkBridgeProviderMock: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: isNativePlatformMock },
}))
vi.mock('./capacitorBluetoothProvider', () => ({
  createCapacitorBluetoothProvider: createCapacitorBluetoothProviderMock,
}))
vi.mock('./networkBridgeProvider', () => ({
  createNetworkBridgeProvider: createNetworkBridgeProviderMock,
}))

const baseSettings: Settings = {
  outlet_id: 'outlet-1',
  merchant_id: 'merchant-1',
  sst_enabled: false,
  sst_rate_bp: 0,
  service_charge_enabled: false,
  service_charge_rate_bp: 0,
  cash_rounding_enabled: false,
  duitnow_qr_url: null,
  print_bridge_url: null,
  show_item_photos: false,
}

const bluetoothProvider = {} as PrintingProvider
const networkProvider = {} as PrintingProvider

beforeEach(() => {
  localStorage.clear()
  isNativePlatformMock.mockReset()
  createCapacitorBluetoothProviderMock.mockReset().mockReturnValue(bluetoothProvider)
  createNetworkBridgeProviderMock.mockReset().mockReturnValue(networkProvider)
})

describe('getReceiptPrintingProvider', () => {
  it('on Android, returns a Bluetooth provider when a printer is paired', () => {
    isNativePlatformMock.mockReturnValue(true)
    setBluetoothPrinterAddress('00:11:22:33:44:55')

    const provider = getReceiptPrintingProvider(baseSettings)

    expect(createCapacitorBluetoothProviderMock).toHaveBeenCalledWith('00:11:22:33:44:55')
    expect(provider).toBe(bluetoothProvider)
  })

  it('on Android, returns null when no printer is paired yet', () => {
    isNativePlatformMock.mockReturnValue(true)

    expect(getReceiptPrintingProvider(baseSettings)).toBeNull()
    expect(createCapacitorBluetoothProviderMock).not.toHaveBeenCalled()
  })

  it('on web, returns a network-bridge provider when print_bridge_url is set', () => {
    isNativePlatformMock.mockReturnValue(false)

    const provider = getReceiptPrintingProvider({
      ...baseSettings,
      print_bridge_url: 'http://localhost:7777',
    })

    expect(createNetworkBridgeProviderMock).toHaveBeenCalledWith('http://localhost:7777')
    expect(provider).toBe(networkProvider)
  })

  it('on web, returns null when no print-bridge agent is configured', () => {
    isNativePlatformMock.mockReturnValue(false)

    expect(getReceiptPrintingProvider(baseSettings)).toBeNull()
    expect(createNetworkBridgeProviderMock).not.toHaveBeenCalled()
  })
})
