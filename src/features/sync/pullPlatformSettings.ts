import { db } from '../../lib/db'
import { supabase } from '../../lib/supabase'

/**
 * Pulls the single global platform_settings row (support phone/WhatsApp,
 * shown on the login screen) down from Supabase into Dexie. An admin can
 * change this at any time, and pullMerchantData only runs once per
 * sign-in/attach, so the login screen pulls this independently whenever
 * it's online instead of relying on that one-time pull.
 */
export async function pullPlatformSettings(): Promise<void> {
  const { data, error } = await supabase
    .from('platform_settings')
    .select()
    .eq('id', 'global')
    .maybeSingle()
  if (error) throw error
  if (data) await db.platform_settings.put(data)
}
