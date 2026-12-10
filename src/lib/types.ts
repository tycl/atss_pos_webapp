// Shared entity types for the Dexie (local) and Supabase (cloud) schemas.
// Both stores use the same shapes — see CLAUDE.md section 6.

export type UUID = string
export type ISODateTime = string

export type StaffRole = 'owner' | 'manager' | 'cashier'
export type OrderType = 'dine_in' | 'takeaway'
export type OrderStatus = 'open' | 'paid' | 'void'
export type OrderLineStatus = 'active' | 'void'
export type PaymentMethod = 'cash' | 'duitnow_qr'
// 'basic' = device-only, never syncs to Supabase. 'standard' = syncs as
// normal (see src/features/sync/queue.ts's enqueue() gate).
export type MerchantPlan = 'basic' | 'standard'
export type MerchantStatus = 'active' | 'suspended'

export interface Merchant {
  id: UUID
  name: string
  ssm_no: string | null
  sst_no: string | null
  address: string | null
  phone: string | null
  logo_url: string | null
  plan: MerchantPlan
  status: MerchantStatus
  // Null = no subscription period set yet. Not enforced against — the
  // platform-admin dashboard just flags an expired merchant for manual review.
  subscription_started_at: ISODateTime | null
  subscription_expires_at: ISODateTime | null
}

// Platform-wide support contact (phone/WhatsApp), shown on the staff login
// screen. A single global row, not merchant/outlet-scoped.
export interface PlatformSettings {
  id: 'global'
  support_phone: string | null
  support_whatsapp: string | null
  updated_at: ISODateTime
}

export interface Outlet {
  id: UUID
  merchant_id: UUID
  name: string
  address: string | null
  receipt_footer: string | null
}

export interface Device {
  id: UUID
  merchant_id: UUID
  outlet_id: UUID
  label: string
  receipt_prefix: string
  // Platform-admin-only cleanup flag — see
  // supabase/migrations/20261106000000_devices_active_flag.sql. Not read or
  // enforced by the device itself; a device never deactivates its own row.
  active: boolean
  // Presence telemetry written by features/device/heartbeat.ts while this
  // till's browser tab is open — see
  // supabase/migrations/20261108000000_devices_heartbeat.sql. Optional/null
  // until the first heartbeat, including for every Device object literal
  // written before this field existed (device creation itself doesn't set
  // these — only the heartbeat does).
  last_seen_at?: ISODateTime | null
  session_id?: string | null
  user_agent?: string | null
  // Owner-initiated "force re-claim" (Back office Tills page, a later
  // phase) — the till's own next heartbeat notices this is set, clears its
  // local binding so the claim picker reappears, and clears this flag.
  force_reclaim_requested_at?: ISODateTime | null
}

export interface Staff {
  id: UUID
  merchant_id: UUID
  name: string
  role: StaffRole
  pin_hash: string
  active: boolean
}

export interface Settings {
  outlet_id: UUID
  merchant_id: UUID
  sst_enabled: boolean
  sst_rate_bp: number
  service_charge_enabled: boolean
  service_charge_rate_bp: number
  cash_rounding_enabled: boolean
  // Not in CLAUDE.md section 6's schema listing — added for section 9's
  // "show the merchant's own DuitNow QR image on screen". A URL rather than
  // an upload flow since no file storage is set up yet.
  duitnow_qr_url: string | null
  // Not in section 6 either — where this device finds its local print-bridge
  // agent (section 2's "local print-bridge agent ... over LAN HTTP").
  // Defaults to http://localhost:7777 (the common case: agent and browser
  // on the same counter PC) but is overridable per outlet. This is the
  // receipt printer's bridge URL specifically — see kitchen_print_bridge_url
  // for the second, independent printer.
  print_bridge_url: string | null
  // A second print-bridge agent instance (its own port/printer) for kitchen
  // tickets, independent from the receipt printer above.
  kitchen_print_bridge_url: string | null
  // On/off switches independent of the URLs above, so an owner can disable
  // a printer temporarily (e.g. it's being serviced) without losing its
  // saved address. Default true: a configured URL already implied printing
  // before these existed, so this preserves that for existing outlets.
  receipt_printer_enabled: boolean
  kitchen_printer_enabled: boolean
  // Off by default so existing outlets' POS grids look the same until an
  // owner opts in after adding photos to their items.
  show_item_photos: boolean
  // Defaults true: preserves current behavior for every existing outlet
  // already using tables. Takeaway itself has no toggle — always
  // available. Turning this off never deletes existing Table rows; it
  // only hides/skips dine-in UI.
  dine_in_enabled: boolean
}

export interface Category {
  id: UUID
  merchant_id: UUID
  name: string
  sort_order: number
}

export interface Item {
  id: UUID
  merchant_id: UUID
  category_id: UUID
  name: string
  price_sen: number
  active: boolean
  sort_order: number
  // Optional, unlike Settings' url fields: Item literals are hand-built
  // across many test fixtures, and this is a cosmetic field only — undefined
  // and null both mean "no photo."
  image_url?: string | null
}

export interface ModifierGroup {
  id: UUID
  merchant_id: UUID
  name: string
  required: boolean
  max_select: number
}

export interface Modifier {
  id: UUID
  merchant_id: UUID
  group_id: UUID
  name: string
  price_sen: number
}

export interface ItemModifierGroup {
  merchant_id: UUID
  item_id: UUID
  group_id: UUID
}

export interface Table {
  id: UUID
  merchant_id: UUID
  outlet_id: UUID
  name: string
  sort_order: number
}

export interface Order {
  id: UUID
  merchant_id: UUID
  outlet_id: UUID
  device_id: UUID
  order_no: string
  type: OrderType
  table_id: UUID | null
  status: OrderStatus
  subtotal_sen: number
  discount_sen: number
  discount_reason: string | null
  service_charge_sen: number
  sst_sen: number
  rounding_sen: number
  total_sen: number
  created_by: UUID
  created_at: ISODateTime
  paid_at: ISODateTime | null
  synced_at: ISODateTime | null
}

export interface ModifierSnapshot {
  modifier_id: UUID
  name: string
  price_sen: number
}

export interface OrderLine {
  id: UUID
  merchant_id: UUID
  order_id: UUID
  item_id: UUID
  name_snapshot: string
  unit_price_sen: number
  qty: number
  modifiers_snapshot: ModifierSnapshot[]
  line_total_sen: number
  note: string | null
  status: OrderLineStatus
  void_reason: string | null
}

export interface Payment {
  id: UUID
  merchant_id: UUID
  order_id: UUID
  method: PaymentMethod
  amount_sen: number
  cash_received_sen: number | null
  change_sen: number | null
  reference: string | null
  created_at: ISODateTime
}

export interface Shift {
  id: UUID
  merchant_id: UUID
  outlet_id: UUID
  device_id: UUID
  opened_by: UUID
  opened_at: ISODateTime
  opening_float_sen: number
  closed_by: UUID | null
  closed_at: ISODateTime | null
  counted_cash_sen: number | null
  expected_cash_sen: number | null
  variance_sen: number | null
}

export interface AuditLog {
  id: UUID
  merchant_id: UUID
  staff_id: UUID
  action: string
  details: Record<string, unknown>
  created_at: ISODateTime
}

// Cloud-only: links a Supabase Auth user (the device's or owner's login) to the
// merchant(s) they belong to. RLS policies key off this table. Not synced to
// Dexie — the device already knows which merchant it is once signed in.
export interface UserMerchant {
  user_id: UUID
  merchant_id: UUID
}

// Local-only: a pending push to Supabase (CLAUDE.md section 8). `upsert`
// carries the full row; `delete` carries just enough columns to identify it
// (usually `{ id }`, but e.g. `{ outlet_id }` for settings or
// `{ item_id, group_id }` for item_modifier_groups).
export type SyncOp = 'upsert' | 'delete'

export interface SyncQueueItem {
  id: UUID
  table: string
  op: SyncOp
  payload: Record<string, unknown>
  created_at: ISODateTime
  // Monotonically increasing — the authoritative processing order. Two
  // items enqueued in the same millisecond have identical `created_at`, so
  // drain order must key off this instead (see lib/sequence.ts).
  seq: number
  attempts: number
  last_error: string | null
  // Set alongside last_error from queue.ts's classifyError(): 'permanent'
  // means this exact write can never succeed as-is (e.g. a foreign key
  // violation) and must never block newer, unrelated items behind it in the
  // queue; 'transient' means it still might (most likely just offline).
  // Optional/undefined for items written before this field existed.
  last_error_type?: 'permanent' | 'transient' | null
  last_error_code?: string | null
}

// Local-only: which device (till) this browser is bound to for a given
// outlet. Keyed by outlet rather than a single global value so one browser
// could correctly remember a different till per outlet if it's ever used
// for more than one. See features/device/api.ts's readDeviceBinding et al.
export interface DeviceBinding {
  outlet_id: UUID
  device_id: UUID
}
