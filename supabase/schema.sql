import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://rikmmfwtkxzbpnpsdleq.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_RpLUlcAgJw-R5aSb3igBGg_Oz5TpCtK';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);