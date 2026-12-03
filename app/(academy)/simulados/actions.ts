"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { availableBank } from "@/lib/quiz/available-bank";
import { isAttemptId, isOptionId, isQuizSize } from "@/lib/quiz/bank";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";

export async function startQuiz(form: FormData) {
  const count = Number(form.get("count"));
  if (!isQuizSize(count)) redirect("/simulados?erro=tamanho");

  let id: string;
  try {
    const bank = availableBank();
    const owner = await quizOwner(true);
    if (!owner) throw new Error("Sessão indisponível.");
    id = withQuizStore((store) => store.start(owner, bank, count));
  } catch {
    redirect("/simulados?erro=inicio");
  }

  revalidatePath("/simulados");
  redirect(`/simulados/${id}`);
}

export async function saveQuizAnswer(id: string, questionId: string, choice: unknown) {
  if (!isAttemptId(id) || typeof questionId !== "string" || !isOptionId(choice)) return false;

  try {
    const owner = await quizOwner();
    return owner !== null && withQuizStore((store) => store.answer(owner, id, questionId, choice));
  } catch {
    return false;
  }
}

export async function finishQuiz(id: string) {
  if (!isAttemptId(id)) redirect("/simulados");

  try {
    const owner = await quizOwner();
    if (owner) withQuizStore((store) => store.finish(owner, id));
  } catch {
    redirect(`/simulados/${id}?erro=encerramento`);
  }

  revalidatePath("/simulados");
  revalidatePath("/");
  redirect(`/simulados/${id}`);
}
