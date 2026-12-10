import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  setBluetoothPrinterAddress,
  setKitchenBluetoothPrinterAddress,
  setKitchenPrinterEnabled,
  setReceiptPrinterEnabled,
} from '../../lib/localSession'
import type { Settings } from '../../lib/types'
import { getKitchenPrintingProvider, getReceiptPrintingProvider } from './getPrintingProvider'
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
  kitchen_print_bridge_url: null,
  receipt_printer_enabled: true,
  kitchen_printer_enabled: true,
  show_item_photos: false,
  dine_in_enabled: true,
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

  it('on Android, returns null when the receipt printer is paired but disabled', () => {
    isNativePlatformMock.mockReturnValue(true)
    setBluetoothPrinterAddress('00:11:22:33:44:55')
    setReceiptPrinterEnabled(false)

    expect(getReceiptPrintingProvider(baseSettings)).toBeNull()
    expect(createCapacitorBluetoothProviderMock).not.toHaveBeenCalled()
  })

  it('on web, returns null when receipt_printer_enabled is false even with a URL set', () => {
    isNativePlatformMock.mockReturnValue(false)

    const provider = getReceiptPrintingProvider({
      ...baseSettings,
      print_bridge_url: 'http://localhost:7777',
      receipt_printer_enabled: false,
    })

    expect(provider).toBeNull()
    expect(createNetworkBridgeProviderMock).not.toHaveBeenCalled()
  })
})

describe('getKitchenPrintingProvider', () => {
  it('on Android, returns a Bluetooth provider when a kitchen printer is paired', () => {
    isNativePlatformMock.mockReturnValue(true)
    setKitchenBluetoothPrinterAddress('AA:BB:CC:DD:EE:FF')

    const provider = getKitchenPrintingProvider(baseSettings)

    expect(createCapacitorBluetoothProviderMock).toHaveBeenCalledWith('AA:BB:CC:DD:EE:FF')
    expect(provider).toBe(bluetoothProvider)
  })

  it('on Android, returns null when no kitchen printer is paired yet', () => {
    isNativePlatformMock.mockReturnValue(true)

    expect(getKitchenPrintingProvider(baseSettings)).toBeNull()
    expect(createCapacitorBluetoothProviderMock).not.toHaveBeenCalled()
  })

  it('on web, returns a network-bridge provider when kitchen_print_bridge_url is set', () => {
    isNativePlatformMock.mockReturnValue(false)

    const provider = getKitchenPrintingProvider({
      ...baseSettings,
      kitchen_print_bridge_url: 'http://localhost:7778',
    })

    expect(createNetworkBridgeProviderMock).toHaveBeenCalledWith('http://localhost:7778')
    expect(provider).toBe(networkProvider)
  })

  it('on web, returns null when no kitchen print-bridge agent is configured', () => {
    isNativePlatformMock.mockReturnValue(false)

    expect(getKitchenPrintingProvider(baseSettings)).toBeNull()
    expect(createNetworkBridgeProviderMock).not.toHaveBeenCalled()
  })

  it('on Android, returns null when the kitchen printer is paired but disabled', () => {
    isNativePlatformMock.mockReturnValue(true)
    setKitchenBluetoothPrinterAddress('AA:BB:CC:DD:EE:FF')
    setKitchenPrinterEnabled(false)

    expect(getKitchenPrintingProvider(baseSettings)).toBeNull()
    expect(createCapacitorBluetoothProviderMock).not.toHaveBeenCalled()
  })

  it('on web, returns null when kitchen_printer_enabled is false even with a URL set', () => {
    isNativePlatformMock.mockReturnValue(false)

    const provider = getKitchenPrintingProvider({
      ...baseSettings,
      kitchen_print_bridge_url: 'http://localhost:7778',
      kitchen_printer_enabled: false,
    })

    expect(provider).toBeNull()
    expect(createNetworkBridgeProviderMock).not.toHaveBeenCalled()
  })
})
