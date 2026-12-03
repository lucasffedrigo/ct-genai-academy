import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { availableBank } from "@/lib/quiz/available-bank";
import { blueprintUrl, quizSizes } from "@/lib/quiz/bank";
import { grade } from "@/lib/quiz/engine";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";
import { startQuiz } from "./actions";

export const metadata: Metadata = { title: "Simulados" };

export default async function QuizzesPage({ searchParams }: PageProps<"/simulados">) {
  const { erro } = await searchParams;
  const owner = await quizOwner();
  const history = owner ? withQuizStore((store) => store.list(owner)) : [];
  const bankSize = availableBank().length;

  return (
    <>
      <div className="page-heading">
        <h1>Simulados</h1>
        <p>Pratique com questões autorais e revise as explicações após encerrar.</p>
      </div>
      <section aria-labelledby="pratica">
        <h2 className="section-heading" id="pratica">Treino cronometrado</h2>
        <p className="quiz-muted">Banco CT-GenAI v1.1 com {bankSize} questões. K1 e K2 valem 1 ponto. K3 vale 2 pontos.</p>
        <p className="quiz-muted">Formato de estudo. <a className="inline-link" href={blueprintUrl}>Consultar a tabela oficial do ISTQB</a>.</p>
        {erro && <p className="quiz-error" role="alert">Não foi possível iniciar o treino. Confira os tamanhos disponíveis e tente novamente.</p>}
        <div className="indicator-grid quiz-options">
          {quizSizes.map((count) => (
            <form key={count} action={startQuiz} className="panel study-note">
              <h3>{count} questões</h3>
              <p><Clock3 className="inline" size={15} aria-hidden="true" /> {count * 1.5} minutos</p>
              {count <= bankSize ? (
                <button className="primary-button" name="count" value={count} aria-label={`Iniciar treino de ${count} questões`}>Iniciar treino</button>
              ) : (
                <p>Banco insuficiente para este tamanho.</p>
              )}
            </form>
          ))}
        </div>
      </section>
      <section aria-labelledby="historico">
        <h2 className="section-heading" id="historico">Histórico</h2>
        <p className="quiz-muted">Até 50 tentativas recentes. {owner?.startsWith("account:") ? "Histórico da sua conta neste servidor." : "Histórico deste navegador neste servidor."}</p>
        {history.length === 0 ? (
          <p className="panel study-note">Nenhuma tentativa registrada.</p>
        ) : (
          <ul className="panel lesson-list">
            {history.map(({ id, startedAt, finishedAt, questions, answers }) => {
              const score = finishedAt === null ? null : grade(questions, answers).total;
              return (
                <li key={id}>
                  <Link className="lesson-link" href={`/simulados/${id}`}>
                    <span>
                      <strong>Treino de {questions.length} questões</strong>
                      <small><time dateTime={new Date(startedAt).toISOString()}>
                        {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(startedAt)}
                      </time> · {score ? `${score.earned} de ${score.possible} pontos` : "Em andamento"}</small>
                    </span>
                    <span>{score ? "Ver correção" : "Retomar"} <ArrowRight className="inline" size={16} aria-hidden="true" /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
