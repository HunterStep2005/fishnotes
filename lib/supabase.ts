import { createClient } from '@supabase/supabase-js'

// These env vars are inlined at build time for client-side code.
// Set valid placeholder values in .env.local so the URL format check passes.
// Replace with real Supabase credentials before deploying.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

export const isSupabaseConfigured =
  supabaseUrl !== 'https://placeholder.supabase.co' &&
  !supabaseUrl.includes('placeholder')
