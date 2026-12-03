import Link from "next/link";
import { findCard } from "@/lib/curriculum/study-guides";
import type { studyState } from "@/lib/study/state";

type StudyState = Extract<Awaited<ReturnType<typeof studyState>>, { status: "ready" }>;
type Row = StudyState["evidence"]["byChapter" | "byLevel"][number];

function Outcome({ answered, correct }: Row["counts"]["fresh"]) {
  if (answered === 0) return <>Sem respostas</>;
  return <>{correct} {correct === 1 ? "acerto" : "acertos"} em {answered} {answered === 1 ? "resposta" : "respostas"}</>;
}

function Breakdown({ caption, rows }: { caption: string; rows: Row[] }) {
  return (
    <div className="study-table-wrap">
      <table className="study-table">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Grupo</th><th scope="col">Inéditas</th><th scope="col">Repetidas</th></tr></thead>
        <tbody>{rows.map(({ title, counts }) => (
          <tr key={title}>
            <th scope="row">{title}</th>
            <td><Outcome {...counts.fresh} /></td>
            <td><Outcome {...counts.repeat} /></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export function StudyInsights({ evidence, queue }: Pick<StudyState, "evidence" | "queue">) {
  return (
    <>
      <section className="panel study-note" aria-labelledby="recomendacoes">
        <h2 id="recomendacoes" className="section-heading">O que estudar agora</h2>
        <div className="study-recommendations">
          <div>
            <h3>Revisões vencidas</h3>
            {queue.due.length ? (
              <ul>{queue.due.slice(0, 3).map(({ id }) => {
                const card = findCard(id);
                return card && (
                  <li key={id}><Link className="inline-link" href={`/flashcards?cartao=${id}`}>{card.lesson.title}</Link>
                    <p>O intervalo deste cartão terminou.</p></li>
                );
              })}</ul>
            ) : <p>Nenhuma revisão vencida.</p>}
            <Link href="/flashcards" className="inline-link">Abrir fila de flashcards</Link>
          </div>
          <div>
            <h3>Objetivos ainda não avaliados</h3>
            {evidence.gaps.length ? (
              <>
                <p>{evidence.gaps.length} objetivos sem resposta registrada nos treinos analisados.</p>
                <ul>{evidence.gaps.slice(0, 3).map(({ slug, title }) => (
                  <li key={slug}><Link className="inline-link" href={`/aulas/${slug}`}>{title}</Link></li>
                ))}</ul>
              </>
            ) : <p>Há respostas registradas para todos os objetivos.</p>}
          </div>
          <div>
            <h3>Erros recentes</h3>
            {evidence.errors.length ? (
              <ul>{evidence.errors.slice(0, 3).map(({ lesson, attemptId }) => (
                <li key={lesson.id}>
                  <Link className="inline-link" href={`/aulas/${lesson.slug}`}>{lesson.title}</Link>
                  <p>A resposta mais recente a uma das questões deste objetivo foi incorreta.</p>
                  <div className="study-error-links">
                    <Link className="inline-link" href={`/flashcards?cartao=${lesson.slug}`}>Revisar cartão</Link>
                    <Link className="inline-link" href={`/simulados/${attemptId}`}>Ver correção</Link>
                  </div>
                </li>
              ))}</ul>
            ) : <p>Nenhum erro recente registrado nos treinos analisados.</p>}
          </div>
        </div>
      </section>
      <section className="panel study-note" aria-labelledby="progresso-simulados">
        <h2 id="progresso-simulados" className="section-heading">Desempenho nos treinos</h2>
        <p>Até 50 tentativas encerradas. As questões em branco não entram na contagem de acertos.</p>
        <Breakdown caption="Por capítulo" rows={evidence.byChapter} />
        <Breakdown caption="Por nível cognitivo" rows={evidence.byLevel} />
        <Link href="/simulados" className="inline-link">Abrir simulados</Link>
      </section>
    </>
  );
}
