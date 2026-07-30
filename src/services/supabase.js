import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fallback to a dummy valid URL if the user hasn't replaced the placeholder
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

const finalUrl = isValidUrl(supabaseUrl) && supabaseUrl !== 'YOUR_SUPABASE_URL_HERE' 
  ? supabaseUrl 
  : 'https://placeholder.supabase.co';

export const supabase = createClient(finalUrl, supabaseAnonKey || 'placeholder');
