import type { Metadata } from "next";
import Link from "next/link";
import { FlashcardReveal } from "@/components/flashcard-reveal";
import { cards, findCard } from "@/lib/curriculum/study-guides";
import { studyState } from "@/lib/study/state";

export const metadata: Metadata = { title: "Flashcards" };

const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function FlashcardsPage({ searchParams }: PageProps<"/flashcards">) {
  const [{ cartao, revisado, erro }, { queue, reviews }] = await Promise.all([searchParams, studyState()]);
  const reviewId = typeof revisado === "string" ? revisado : "";
  const saved = reviews.get(reviewId);
  const requested = typeof cartao === "string" ? findCard(cartao) : undefined;
  const nextId = queue.due[0]?.id ?? queue.unseen[0];
  const active = requested ?? (nextId ? findCard(nextId) : undefined);
  const canReview = active ? queue.unseen.includes(active.id) || queue.due.some(({ id }) => id === active.id) : false;
  const scheduled = active ? reviews.get(active.id) : undefined;

  return (
    <>
      <div className="page-heading">
        <h1>Flashcards</h1>
        <p>Recupere a resposta de memória antes de conferir. A revisão usa intervalos de 1, 3, 7 e 14 dias.</p>
      </div>
      <p className="panel study-note">
        {queue.due.length ? `${queue.due.length} para revisar` : "Nenhuma revisão vencida"} · {queue.unseen.length} novos · {cards.length} cartões
      </p>
      {saved && <p role="status" className="study-feedback">Revisão salva. Próxima revisão em {date.format(saved.dueAt)}.</p>}
      {erro === "salvar" && <p className="quiz-error" role="alert">Não foi possível salvar a revisão. Abra a resposta e tente novamente.</p>}
      {active ? (
        <section className="panel flashcard" aria-labelledby="pergunta-cartao">
          <p className="lesson-code">{active.lesson.id} · {active.lesson.level} · {active.lesson.title}</p>
          <h2 id="pergunta-cartao">{active.question}</h2>
          <FlashcardReveal key={active.id} id={active.id} answer={active.answer} canReview={canReview} />
          {!canReview && scheduled && <p className="quiz-muted">Próxima revisão em {date.format(scheduled.dueAt)}.</p>}
          <Link href={`/aulas/${active.id}`} className="inline-link">Consultar aula</Link>
          {requested && nextId !== active.id && <Link href="/flashcards" className="inline-link">Voltar à fila</Link>}
        </section>
      ) : (
        <section className="panel study-note">
          <h2 className="section-heading">Você está em dia</h2>
          {queue.nextDue !== null && <p>A próxima revisão está marcada para {date.format(queue.nextDue)}.</p>}
          <Link href="/aulas" className="inline-link">Explorar aulas</Link>
        </section>
      )}
    </>
  );
}
