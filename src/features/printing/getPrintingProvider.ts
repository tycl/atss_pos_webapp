import { Capacitor } from '@capacitor/core'
import {
  getBluetoothPrinterAddress,
  getKitchenBluetoothPrinterAddress,
  isKitchenPrinterEnabled,
  isReceiptPrinterEnabled,
} from '../../lib/localSession'
import type { Settings } from '../../lib/types'
import { createCapacitorBluetoothProvider } from './capacitorBluetoothProvider'
import { createNetworkBridgeProvider } from './networkBridgeProvider'
import type { PrintingProvider } from './types'

/**
 * Picks the receipt-printer transport for the current platform: Bluetooth
 * on Android (capacitorBluetoothProvider.ts), the LAN print-bridge agent on
 * web (networkBridgeProvider.ts). Returns null when nothing is configured,
 * or the printer is switched off, so callers can show a clear "not set up"
 * message instead of failing.
 */
export function getReceiptPrintingProvider(settings: Settings): PrintingProvider | null {
  if (Capacitor.isNativePlatform()) {
    if (!isReceiptPrinterEnabled()) return null
    const address = getBluetoothPrinterAddress()
    return address ? createCapacitorBluetoothProvider(address) : null
  }
  if (!settings.receipt_printer_enabled) return null
  return settings.print_bridge_url ? createNetworkBridgeProvider(settings.print_bridge_url) : null
}

/** Same resolution as getReceiptPrintingProvider, for the independent kitchen/order printer. */
export function getKitchenPrintingProvider(settings: Settings): PrintingProvider | null {
  if (Capacitor.isNativePlatform()) {
    if (!isKitchenPrinterEnabled()) return null
    const address = getKitchenBluetoothPrinterAddress()
    return address ? createCapacitorBluetoothProvider(address) : null
  }
  if (!settings.kitchen_printer_enabled) return null
  return settings.kitchen_print_bridge_url
    ? createNetworkBridgeProvider(settings.kitchen_print_bridge_url)
    : null
}
