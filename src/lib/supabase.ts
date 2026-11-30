import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const supabaseConfigured = Boolean(url && key && !url.includes('your-project-ref') && !key.includes('your-anon-key'));
export const supabase = supabaseConfigured ? createClient(url!, key!, {
  auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
}) : null;

export function cloudRevisionKey(userId: string, projectId: string) {
  return `cam-cloud-revision:${userId}:${projectId}`;
}
