"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findLesson } from "@/lib/curriculum/lessons";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function completeLesson(slug: string) {
  if (!findLesson(slug)) redirect("/aulas");

  const path = `/aulas/${slug}`;
  const client = await createSupabaseClient();
  if (!client) redirect(path);

  const { data, error: sessionError } = await client.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    if (sessionError && sessionError.name !== "AuthSessionMissingError") redirect(`${path}?erro=conclusao`);
    redirect("/entrar");
  }

  const { error } = await client.from("lesson_progress").upsert(
    { user_id: userId, lesson_slug: slug },
    { onConflict: "user_id,lesson_slug", ignoreDuplicates: true },
  );

  if (error) redirect(`${path}?erro=conclusao`);

  for (const route of [path, "/aulas", "/", "/desempenho"]) revalidatePath(route);
  redirect(path);
}
