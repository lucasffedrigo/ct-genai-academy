"use server";

import { redirect } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const supabase = await createSupabaseClient();
  if (!supabase) redirect("/entrar");

  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    redirect("/entrar?erro=campos");
  }

  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) redirect("/entrar?erro=login");
  redirect("/");
}

export async function signOut() {
  const supabase = await createSupabaseClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) redirect("/entrar?erro=saida");
  }
  redirect("/entrar");
}
