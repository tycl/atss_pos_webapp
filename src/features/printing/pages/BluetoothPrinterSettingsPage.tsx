import { Capacitor } from '@capacitor/core'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getBluetoothPrinterAddress, setBluetoothPrinterAddress } from '../../../lib/localSession'
import { useStaffSession } from '../../auth/useStaffSession'
import {
  listPairedBluetoothPrinters,
  type BluetoothPrinterDevice,
} from '../capacitorBluetoothProvider'

export function BluetoothPrinterSettingsPage() {
  const { staff } = useStaffSession()
  const [devices, setDevices] = useState<BluetoothPrinterDevice[] | null>(null)
  const [selected, setSelected] = useState(getBluetoothPrinterAddress())
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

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

  function handleSave() {
    if (!selected) return
    setBluetoothPrinterAddress(selected)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-800">Bluetooth receipt printer</h1>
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
          <div className="space-y-4 rounded-lg bg-white p-4 shadow">
            <p className="text-sm text-slate-600">
              First, pair the printer in Android's own Bluetooth settings. Then pick it below.
            </p>

            <button
              type="button"
              onClick={() => void handleScan()}
              disabled={loading}
              className="w-full rounded border border-slate-300 py-2 text-sm text-slate-700 disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'List paired devices'}
            </button>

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
                        name="bluetooth-printer"
                        checked={selected === device.address}
                        onChange={() => setSelected(device.address)}
                      />
                      <span>{device.name ?? device.address}</span>
                      <span className="text-xs text-slate-400">{device.address}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}
            {saved && <p className="text-sm text-green-700">Saved.</p>}

            <button
              type="button"
              onClick={handleSave}
              disabled={!selected}
              className="w-full rounded bg-slate-800 py-2 text-white disabled:opacity-50"
            >
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
