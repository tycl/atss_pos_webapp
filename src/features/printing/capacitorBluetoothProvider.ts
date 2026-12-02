import { registerPlugin } from '@capacitor/core'
import { buildReceiptBytes } from './escpos'
import type { PrintingProvider, ReceiptData } from './types'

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
 * Android implementation of PrintingProvider (CLAUDE.md section 2) for the
 * receipt/drawer printer, over Bluetooth Classic SPP. Kitchen ticket
 * printing on Android is out of scope for now — see
 * src/features/printing/getPrintingProvider.ts.
 */
export function createCapacitorBluetoothProvider(address: string): PrintingProvider {
  return {
    async printReceipt(data: ReceiptData, options) {
      const bytes = buildReceiptBytes(data, options)
      await BluetoothPrinter.print({ address, data: bytesToBase64(bytes) })
    },
    async printKitchenTicket() {
      throw new Error('Kitchen ticket printing is not supported on Android yet')
    },
  }
}
