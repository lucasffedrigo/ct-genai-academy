import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase/server";
import { QuizStore } from "./store";
import { quizDataDir } from "./storage-path";

const cookieName = "academy-quiz-v1";

export async function quizOwner(create = false) {
  const supabase = await createSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.auth.getClaims();
    if (data?.claims?.sub) return `account:${data.claims.sub}`;
    if (error && error.name !== "AuthSessionMissingError") throw new Error("Não foi possível verificar a sessão.");
  }

  const jar = await cookies();
  const existing = jar.get(cookieName)?.value;
  if (existing && /^[a-f0-9]{64}$/.test(existing)) return `browser:${existing}`;
  if (!create) return null;

  const id = randomBytes(32).toString("hex");
  jar.set(cookieName, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 31_536_000 });
  return `browser:${id}`;
}

export function withQuizStore<T>(run: (store: QuizStore) => T): T {
  const directory = quizDataDir();
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const store = new QuizStore(join(directory, "quizzes.sqlite"));
  try {
    return run(store);
  } finally {
    store.close();
  }
}
