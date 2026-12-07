// Which merchant/outlet/device THIS browser belongs to, cached locally so
// staff PIN login and order creation work fully offline (CLAUDE.md section
// 8). Merchant/outlet are set once when the owner finishes onboarding on
// this device. Not synced — every device decides this for itself.

const MERCHANT_ID_KEY = 'atss-pos:active-merchant-id'
const OUTLET_ID_KEY = 'atss-pos:active-outlet-id'
// Legacy single global key — superseded by the per-outlet keys below so a
// device binding can't be confused across outlets. Kept only as a one-time
// migration read source (features/device/api.ts's readDeviceBinding);
// nothing writes to it anymore.
const DEVICE_ID_KEY = 'atss-pos:active-device-id'
const DEVICE_ID_PREFIX = 'atss-pos:device-id:'
const TAB_SESSION_ID_KEY = 'atss-pos:tab-session-id'
// A Bluetooth pairing is physically tied to this one tablet + printer, so
// (unlike Settings.print_bridge_url) it's never synced to other devices.
// This key is the receipt printer; KITCHEN_BLUETOOTH_PRINTER_ADDRESS_KEY is
// the second, independent kitchen printer.
const BLUETOOTH_PRINTER_ADDRESS_KEY = 'atss-pos:bluetooth-printer-address'
const KITCHEN_BLUETOOTH_PRINTER_ADDRESS_KEY = 'atss-pos:kitchen-bluetooth-printer-address'
// On/off switches independent of the addresses above, so a printer can be
// disabled without losing its pairing. Same device-local reasoning as the
// addresses themselves.
const RECEIPT_PRINTER_ENABLED_KEY = 'atss-pos:receipt-printer-enabled'
const KITCHEN_PRINTER_ENABLED_KEY = 'atss-pos:kitchen-printer-enabled'

export function getActiveMerchantId(): string | null {
  return localStorage.getItem(MERCHANT_ID_KEY)
}

export function setActiveMerchantId(merchantId: string): void {
  localStorage.setItem(MERCHANT_ID_KEY, merchantId)
}

export function getActiveOutletId(): string | null {
  return localStorage.getItem(OUTLET_ID_KEY)
}

export function setActiveOutletId(outletId: string): void {
  localStorage.setItem(OUTLET_ID_KEY, outletId)
}

export function getBluetoothPrinterAddress(): string | null {
  return localStorage.getItem(BLUETOOTH_PRINTER_ADDRESS_KEY)
}

export function setBluetoothPrinterAddress(address: string): void {
  localStorage.setItem(BLUETOOTH_PRINTER_ADDRESS_KEY, address)
}

export function getKitchenBluetoothPrinterAddress(): string | null {
  return localStorage.getItem(KITCHEN_BLUETOOTH_PRINTER_ADDRESS_KEY)
}

export function setKitchenBluetoothPrinterAddress(address: string): void {
  localStorage.setItem(KITCHEN_BLUETOOTH_PRINTER_ADDRESS_KEY, address)
}

export function isReceiptPrinterEnabled(): boolean {
  return localStorage.getItem(RECEIPT_PRINTER_ENABLED_KEY) !== 'false'
}

export function setReceiptPrinterEnabled(enabled: boolean): void {
  localStorage.setItem(RECEIPT_PRINTER_ENABLED_KEY, enabled ? 'true' : 'false')
}

export function isKitchenPrinterEnabled(): boolean {
  return localStorage.getItem(KITCHEN_PRINTER_ENABLED_KEY) !== 'false'
}

export function setKitchenPrinterEnabled(enabled: boolean): void {
  localStorage.setItem(KITCHEN_PRINTER_ENABLED_KEY, enabled ? 'true' : 'false')
}

/** @deprecated Legacy global device-id key — see DEVICE_ID_KEY's own comment. */
export function getActiveDeviceId(): string | null {
  return localStorage.getItem(DEVICE_ID_KEY)
}

/** @deprecated Legacy global device-id key — see DEVICE_ID_KEY's own comment. */
export function setActiveDeviceId(deviceId: string): void {
  localStorage.setItem(DEVICE_ID_KEY, deviceId)
}

export function getDeviceIdForOutlet(outletId: string): string | null {
  return localStorage.getItem(DEVICE_ID_PREFIX + outletId)
}

export function setDeviceIdForOutlet(outletId: string, deviceId: string): void {
  localStorage.setItem(DEVICE_ID_PREFIX + outletId, deviceId)
}

export function clearDeviceIdForOutlet(outletId: string): void {
  localStorage.removeItem(DEVICE_ID_PREFIX + outletId)
}

/**
 * Stable per-tab identity for till claims (features/device/heartbeat.ts).
 * Persisted in sessionStorage — not localStorage — so it's isolated per tab
 * (two tabs in the same browser still get distinct ids, preserving
 * CLAUDE.md section 12a's "per-window session isolation") while surviving
 * a reload of THIS tab. That survival is what matters: without it, a tab
 * that reloads after a crash, battery loss, or network blip generates a
 * brand-new id and the claim_pos_till RPC reads it as a different browser
 * holding the till, blocking the till for up to COLLISION_WINDOW_MS even
 * though it's the same device reconnecting to itself.
 */
export function getTabSessionId(): string {
  let id = sessionStorage.getItem(TAB_SESSION_ID_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(TAB_SESSION_ID_KEY, id)
  }
  return id
}

export function clearActiveMerchant(): void {
  const outletId = getActiveOutletId()
  localStorage.removeItem(MERCHANT_ID_KEY)
  localStorage.removeItem(OUTLET_ID_KEY)
  localStorage.removeItem(DEVICE_ID_KEY)
  if (outletId) clearDeviceIdForOutlet(outletId)
}
