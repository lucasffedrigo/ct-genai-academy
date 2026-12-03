export function getSupabaseConfig(
  url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
) {
  const trimmedUrl = url?.trim();
  const trimmedKey = key?.trim();

  return trimmedUrl && trimmedKey ? { url: trimmedUrl, key: trimmedKey } : null;
}
