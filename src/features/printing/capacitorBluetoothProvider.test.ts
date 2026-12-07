import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createCapacitorBluetoothProvider,
  listPairedBluetoothPrinters,
} from './capacitorBluetoothProvider'
import type { KitchenTicketData, ReceiptData } from './types'

const { listPairedDevicesMock, printMock } = vi.hoisted(() => ({
  listPairedDevicesMock: vi.fn(),
  printMock: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  registerPlugin: () => ({
    listPairedDevices: listPairedDevicesMock,
    print: printMock,
  }),
}))

const receipt: ReceiptData = {
  shopName: 'Kopitiam ABC',
  ssmNo: null,
  sstNo: null,
  address: null,
  receiptFooter: null,
  receiptNo: 'D1-20260101-1',
  dateTimeIso: '2026-01-01T06:00:00.000Z',
  cashierName: 'Alice',
  lines: [],
  subtotalSen: 0,
  discountSen: 0,
  discountReason: null,
  serviceChargeSen: 0,
  sstSen: 0,
  roundingSen: 0,
  totalSen: 0,
  paymentMethod: 'cash',
  cashReceivedSen: 0,
  changeSen: 0,
}

const kitchenTicket: KitchenTicketData = {
  receiptNo: 'D1-20260101-1',
  orderType: 'takeaway',
  tableName: null,
  dateTimeIso: '2026-01-01T06:00:00.000Z',
  lines: [],
}

beforeEach(() => {
  listPairedDevicesMock.mockReset()
  printMock.mockReset().mockResolvedValue(undefined)
})

describe('listPairedBluetoothPrinters', () => {
  it('returns the devices reported by the native plugin', async () => {
    listPairedDevicesMock.mockResolvedValue({
      devices: [{ name: 'POS80', address: '00:11:22:33:44:55' }],
    })
    await expect(listPairedBluetoothPrinters()).resolves.toEqual([
      { name: 'POS80', address: '00:11:22:33:44:55' },
    ])
  })
})

describe('createCapacitorBluetoothProvider', () => {
  it('sends base64-encoded ESC/POS bytes to the configured address', async () => {
    const provider = createCapacitorBluetoothProvider('00:11:22:33:44:55')
    await provider.printReceipt(receipt)

    expect(printMock).toHaveBeenCalledTimes(1)
    const call = printMock.mock.calls[0][0] as { address: string; data: string }
    expect(call.address).toBe('00:11:22:33:44:55')
    expect(atob(call.data)).toContain('D1-20260101-1')
  })

  it('sends base64-encoded ESC/POS bytes for a kitchen ticket to the configured address', async () => {
    const provider = createCapacitorBluetoothProvider('00:11:22:33:44:55')
    await provider.printKitchenTicket(kitchenTicket)

    expect(printMock).toHaveBeenCalledTimes(1)
    const call = printMock.mock.calls[0][0] as { address: string; data: string }
    expect(call.address).toBe('00:11:22:33:44:55')
    expect(atob(call.data)).toContain('D1-20260101-1')
  })
})
