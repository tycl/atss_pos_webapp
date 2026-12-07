import { Capacitor } from '@capacitor/core'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  getBluetoothPrinterAddress,
  getKitchenBluetoothPrinterAddress,
  isKitchenPrinterEnabled,
  isReceiptPrinterEnabled,
  setBluetoothPrinterAddress,
  setKitchenBluetoothPrinterAddress,
  setKitchenPrinterEnabled,
  setReceiptPrinterEnabled,
} from '../../../lib/localSession'
import { useStaffSession } from '../../auth/useStaffSession'
import {
  listPairedBluetoothPrinters,
  type BluetoothPrinterDevice,
} from '../capacitorBluetoothProvider'

interface PrinterPickerProps {
  title: string
  devices: BluetoothPrinterDevice[] | null
  selected: string | null
  onSelect: (address: string) => void
  onSave: () => void
  saved: boolean
  enabled: boolean
  onToggleEnabled: (enabled: boolean) => void
  radioGroupName: string
}

function PrinterPicker({
  title,
  devices,
  selected,
  onSelect,
  onSave,
  saved,
  enabled,
  onToggleEnabled,
  radioGroupName,
}: PrinterPickerProps) {
  return (
    <div className="space-y-3 rounded-lg bg-white p-4 shadow">
      <div className="flex items-center justify-between">
        <h2 className="font-medium text-slate-800">{title}</h2>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Enabled
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => onToggleEnabled(event.target.checked)}
            className="h-4 w-4"
          />
        </label>
      </div>

      {devices && devices.length === 0 && (
        <p className="text-sm text-slate-500">
          No paired Bluetooth devices found — pair the printer in Android settings first.
        </p>
      )}

      {devices && devices.length > 0 && (
        <ul className="space-y-1">
          {devices.map((device) => (
            <li key={device.address}>
              <label className="flex items-center gap-2 rounded border border-slate-200 px-3 py-2 text-sm">
                <input
                  type="radio"
                  name={radioGroupName}
                  checked={selected === device.address}
                  onChange={() => onSelect(device.address)}
                />
                <span>{device.name ?? device.address}</span>
                <span className="text-xs text-slate-400">{device.address}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {saved && <p className="text-sm text-green-700">Saved.</p>}

      <button
        type="button"
        onClick={onSave}
        disabled={!selected}
        className="w-full rounded bg-slate-800 py-2 text-white disabled:opacity-50"
      >
        Save
      </button>
    </div>
  )
}

export function BluetoothPrinterSettingsPage() {
  const { staff } = useStaffSession()
  const [devices, setDevices] = useState<BluetoothPrinterDevice[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [receiptSelected, setReceiptSelected] = useState(getBluetoothPrinterAddress())
  const [savedReceipt, setSavedReceipt] = useState(false)
  const [receiptEnabled, setReceiptEnabled] = useState(isReceiptPrinterEnabled())

  const [kitchenSelected, setKitchenSelected] = useState(getKitchenBluetoothPrinterAddress())
  const [savedKitchen, setSavedKitchen] = useState(false)
  const [kitchenEnabled, setKitchenEnabled] = useState(isKitchenPrinterEnabled())

  if (!staff) return <Navigate to="/login" replace />
  if (staff.role !== 'owner') return <Navigate to="/pos" replace />

  async function handleScan() {
    setError(null)
    setLoading(true)
    try {
      setDevices(await listPairedBluetoothPrinters())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not list paired devices')
    } finally {
      setLoading(false)
    }
  }

  function handleSaveReceipt() {
    if (!receiptSelected) return
    setBluetoothPrinterAddress(receiptSelected)
    setSavedReceipt(true)
    setTimeout(() => setSavedReceipt(false), 2000)
  }

  function handleSaveKitchen() {
    if (!kitchenSelected) return
    setKitchenBluetoothPrinterAddress(kitchenSelected)
    setSavedKitchen(true)
    setTimeout(() => setSavedKitchen(false), 2000)
  }

  function handleToggleReceiptEnabled(enabled: boolean) {
    setReceiptPrinterEnabled(enabled)
    setReceiptEnabled(enabled)
  }

  function handleToggleKitchenEnabled(enabled: boolean) {
    setKitchenPrinterEnabled(enabled)
    setKitchenEnabled(enabled)
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-800">Bluetooth printers</h1>
          <Link to="/backoffice" className="text-sm text-slate-600 underline">
            Back
          </Link>
        </div>

        {!Capacitor.isNativePlatform() ? (
          <p className="rounded-lg bg-white p-4 text-sm text-slate-600 shadow">
            This is only available on the Android app — the web POS prints via the print-bridge
            agent instead (see Outlet settings).
          </p>
        ) : (
          <>
            <div className="space-y-2 rounded-lg bg-white p-4 shadow">
              <p className="text-sm text-slate-600">
                First, pair each printer in Android's own Bluetooth settings. Then pick it below.
              </p>
              <button
                type="button"
                onClick={() => void handleScan()}
                disabled={loading}
                className="w-full rounded border border-slate-300 py-2 text-sm text-slate-700 disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'List paired devices'}
              </button>
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>

            <PrinterPicker
              title="Receipt printer"
              devices={devices}
              selected={receiptSelected}
              onSelect={setReceiptSelected}
              onSave={handleSaveReceipt}
              saved={savedReceipt}
              enabled={receiptEnabled}
              onToggleEnabled={handleToggleReceiptEnabled}
              radioGroupName="receipt-bluetooth-printer"
            />

            <PrinterPicker
              title="Kitchen printer"
              devices={devices}
              selected={kitchenSelected}
              onSelect={setKitchenSelected}
              onSave={handleSaveKitchen}
              saved={savedKitchen}
              enabled={kitchenEnabled}
              onToggleEnabled={handleToggleKitchenEnabled}
              radioGroupName="kitchen-bluetooth-printer"
            />
          </>
        )}
      </div>
    </div>
  )
}
