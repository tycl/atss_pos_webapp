import { supabase } from '../../lib/supabase'
import type {
  Device,
  Merchant,
  MerchantPlan,
  MerchantStatus,
  PlatformSettings,
} from '../../lib/types'

export interface MerchantWithCounts extends Merchant {
  outletCount: number
  deviceCount: number
}

/** Whether the signed-in Supabase Auth user is the platform admin (see the `platform_admins` table/RLS). */
export async function isCurrentUserPlatformAdmin(): Promise<boolean> {
  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) return false

  const { data, error } = await supabase
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', sessionData.session.user.id)
    .maybeSingle()
  if (error) throw error
  return data !== null
}

/**
 * Every merchant plus its outlet/device counts, for the admin dashboard.
 * RLS-gated to `is_platform_admin()` — see
 * supabase/migrations/20261103000000_merchant_plan_and_platform_admin.sql.
 */
export async function listMerchantsWithCounts(): Promise<MerchantWithCounts[]> {
  const { data: merchants, error: merchantsError } = await supabase
    .from('merchants')
    .select('*')
    .order('name')
  if (merchantsError) throw merchantsError

  const { data: outlets, error: outletsError } = await supabase
    .from('outlets')
    .select('merchant_id')
  if (outletsError) throw outletsError

  const { data: devices, error: devicesError } = await supabase
    .from('devices')
    .select('merchant_id, active')
  if (devicesError) throw devicesError

  return merchants.map((merchant) => ({
    ...merchant,
    outletCount: outlets.filter((o) => o.merchant_id === merchant.id).length,
    // Only active devices count — a merchant with a pile of stale rows from
    // testing/incognito/cache-clears (see the active-flag migration) should
    // read as however many devices it actually has in use, not every row
    // ever created.
    deviceCount: devices.filter((d) => d.merchant_id === merchant.id && d.active).length,
  }))
}

/** Every device row for one merchant, for the admin dashboard's expandable device list. */
export async function listDevicesForMerchant(merchantId: string): Promise<Device[]> {
  const { data, error } = await supabase
    .from('devices')
    .select('*')
    .eq('merchant_id', merchantId)
    .order('label')
  if (error) throw error
  return data
}

export async function setDeviceActive(deviceId: string, active: boolean): Promise<Device> {
  const { data, error } = await supabase
    .from('devices')
    .update({ active })
    .eq('id', deviceId)
    .select()
    .single()
  if (error) throw error
  return data
}

export interface UpdateMerchantSubscriptionInput {
  plan: MerchantPlan
  status: MerchantStatus
  subscription_started_at: string | null
  subscription_expires_at: string | null
}

export async function updateMerchantSubscription(
  merchantId: string,
  input: UpdateMerchantSubscriptionInput,
): Promise<Merchant> {
  const { data, error } = await supabase
    .from('merchants')
    .update(input)
    .eq('id', merchantId)
    .select()
    .single()
  if (error) throw error
  return data
}

/** The platform-wide support contact (phone/WhatsApp) shown on every login screen. */
export async function getPlatformSettings(): Promise<PlatformSettings> {
  const { data, error } = await supabase
    .from('platform_settings')
    .select()
    .eq('id', 'global')
    .single()
  if (error) throw error
  return data
}

export interface UpdatePlatformSettingsInput {
  support_phone: string | null
  support_whatsapp: string | null
}

export async function updatePlatformSettings(
  input: UpdatePlatformSettingsInput,
): Promise<PlatformSettings> {
  const { data, error } = await supabase
    .from('platform_settings')
    .update(input)
    .eq('id', 'global')
    .select()
    .single()
  if (error) throw error
  return data
}
