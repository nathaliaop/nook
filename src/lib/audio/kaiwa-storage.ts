import type { SupabaseClient } from "@supabase/supabase-js";

export const MNN_AUDIO_BUCKET = "mnn-audio";

/**
 * Canonical storage object path for an MNN lesson Kaiwa audio track in private Supabase Storage.
 * Lesson numbers are zero-padded to match scripts/seed/upload-mnn-audio.ts.
 * Example: `mnn-33` -> `kaiwa/mnn-33.mp3`, `mnn-1` -> `kaiwa/mnn-01.mp3`
 */
export function getMnnKaiwaObjectPath(unitId: string): string | null {
  const match = /^mnn-(\d+)$/.exec(unitId);
  if (!match) return null;
  return `kaiwa/mnn-${String(Number(match[1])).padStart(2, "0")}.mp3`;
}

/**
 * Request a short-lived signed URL for a private MNN lesson Kaiwa MP3.
 * Returns null gracefully if the track hasn't been uploaded yet.
 */
export async function getSignedMnnKaiwaUrl(
  supabase: SupabaseClient | null,
  unitId: string
): Promise<string | null> {
  if (!supabase) return null;
  const path = getMnnKaiwaObjectPath(unitId);
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from(MNN_AUDIO_BUCKET)
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
