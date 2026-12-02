import { Capacitor } from '@capacitor/core'
import { getBluetoothPrinterAddress } from '../../lib/localSession'
import type { Settings } from '../../lib/types'
import { createCapacitorBluetoothProvider } from './capacitorBluetoothProvider'
import { createNetworkBridgeProvider } from './networkBridgeProvider'
import type { PrintingProvider } from './types'

/**
 * Picks the receipt-printer transport for the current platform: Bluetooth
 * on Android (capacitorBluetoothProvider.ts), the LAN print-bridge agent on
 * web (networkBridgeProvider.ts). Returns null when nothing is configured
 * yet, so callers can show a clear "not set up" message instead of failing.
 */
export function getReceiptPrintingProvider(settings: Settings): PrintingProvider | null {
  if (Capacitor.isNativePlatform()) {
    const address = getBluetoothPrinterAddress()
    return address ? createCapacitorBluetoothProvider(address) : null
  }
  return settings.print_bridge_url ? createNetworkBridgeProvider(settings.print_bridge_url) : null
}
