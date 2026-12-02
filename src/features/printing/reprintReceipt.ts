import { buildReceiptData } from './buildPrintData'
import type { PrintingProvider } from './types'

/** Reprints a paid order's receipt. Never kicks the drawer — that only happens on the original sale. */
export async function reprintReceipt(orderId: string, provider: PrintingProvider): Promise<void> {
  const data = await buildReceiptData(orderId)
  await provider.printReceipt(data, { kickDrawer: false })
}
