"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findCard } from "@/lib/curriculum/study-guides";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";

export async function reviewFlashcard(id: string, form: FormData) {
  const grade = form.get("review");
  if (!findCard(id) || (grade !== "forgot" && grade !== "remembered")) redirect("/flashcards");

  try {
    const owner = await quizOwner(true);
    if (!owner) throw new Error("Perfil de estudo indisponível.");
    withQuizStore((store) => store.review(owner, id, grade));
  } catch {
    redirect(`/flashcards?cartao=${id}&erro=salvar`);
  }
  revalidatePath("/flashcards");
  revalidatePath("/desempenho");
  redirect(`/flashcards?revisado=${id}`);
}
