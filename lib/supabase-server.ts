import { createClient } from '@supabase/supabase-js'

// IMPORTANT : Ce client utilise le service role — ne jamais exposer côté client
export function createSupabaseServer() {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Variables Supabase manquantes : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis')
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }),
    },
  })
}
