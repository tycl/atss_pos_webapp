import { registerPlugin } from '@capacitor/core'
import { buildKitchenTicketBytes, buildReceiptBytes } from './escpos'
import type { KitchenTicketData, PrintingProvider, ReceiptData } from './types'

export interface BluetoothPrinterDevice {
  name: string | null
  address: string
}

interface BluetoothPrinterPlugin {
  listPairedDevices(): Promise<{ devices: BluetoothPrinterDevice[] }>
  print(options: { address: string; data: string }): Promise<void>
}

const BluetoothPrinter = registerPlugin<BluetoothPrinterPlugin>('BluetoothPrinter')

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

/** Paired Bluetooth devices this tablet already knows about — see MainActivity's registered BluetoothPrinterPlugin (Android). */
export async function listPairedBluetoothPrinters(): Promise<BluetoothPrinterDevice[]> {
  const { devices } = await BluetoothPrinter.listPairedDevices()
  return devices
}

/**
 * Android implementation of PrintingProvider (CLAUDE.md section 2) over
 * Bluetooth Classic SPP. One instance is scoped to one printer's address —
 * getPrintingProvider.ts creates a separate instance per printer (receipt,
 * kitchen) and only calls the matching method on each.
 */
export function createCapacitorBluetoothProvider(address: string): PrintingProvider {
  return {
    async printReceipt(data: ReceiptData, options) {
      const bytes = buildReceiptBytes(data, options)
      await BluetoothPrinter.print({ address, data: bytesToBase64(bytes) })
    },
    async printKitchenTicket(data: KitchenTicketData) {
      const bytes = buildKitchenTicketBytes(data)
      await BluetoothPrinter.print({ address, data: bytesToBase64(bytes) })
    },
  }
}
