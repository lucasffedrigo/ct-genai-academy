import { cache } from "react";
import { createSupabaseClient } from "@/lib/supabase/server";
import { lessons } from "./lessons";

export const readLessonProgress = cache(async () => {
  const client = await createSupabaseClient();
  if (!client) return { status: "demo" } as const;

  const { data: session, error: sessionError } = await client.auth.getClaims();
  const userId = session?.claims?.sub;
  if (!userId) {
    return { status: sessionError && sessionError.name !== "AuthSessionMissingError" ? "unavailable" : "signed-out" } as const;
  }

  const { data, error } = await client.from("lesson_progress")
    .select("lesson_slug")
    .eq("user_id", userId)
    .in("lesson_slug", lessons.map(({ slug }) => slug));

  if (error) return { status: "unavailable" } as const;

  const completed = new Set(data.map(({ lesson_slug }) => lesson_slug as string));
  return { status: "ready", completed } as const;
});
