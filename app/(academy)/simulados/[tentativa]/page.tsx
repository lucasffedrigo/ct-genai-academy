import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuizForm } from "@/components/quiz-form";
import { isAttemptId } from "@/lib/quiz/bank";
import { grade, publicQuestions } from "@/lib/quiz/engine";
import { quizOwner, withQuizStore } from "@/lib/quiz/session";
import { syllabusPage } from "@/lib/curriculum/sources";

export const metadata: Metadata = { title: "Treino" };

export default async function AttemptPage({ params, searchParams }: PageProps<"/simulados/[tentativa]">) {
  const [{ tentativa }, { erro }, owner] = await Promise.all([params, searchParams, quizOwner()]);
  const attempt = owner && isAttemptId(tentativa) ? withQuizStore((store) => store.get(owner, tentativa)) : null;
  if (!attempt) notFound();

  const { id, questions, answers, remainingMs, finishedAt, newQuestions } = attempt;
  const score = finishedAt === null ? null : grade(questions, answers);

  const fresh = new Set(newQuestions);
  const sections = score ? [
    { label: "Inéditas", questions: questions.filter(({ id }) => fresh.has(id)) },
    { label: "Repetidas", questions: questions.filter(({ id }) => !fresh.has(id)) },
  ].map(({ label, questions }) => ({ label, score: grade(questions, answers).total })) : [];

  return (
    <div className="lesson-page">
      <Link href="/simulados" className="lesson-back inline-link">Voltar a Simulados</Link>
      <div className="page-heading">
        <h1>{score ? "Correção do treino" : `Treino de ${questions.length} questões`}</h1>
        <p>{score ? "Confira sua pontuação e as explicações por questão." : "As respostas são salvas ao selecionar uma alternativa."}</p>
      </div>
      {erro === "encerramento" && <p className="quiz-error" role="alert">Não foi possível encerrar o treino. Tente novamente.</p>}
      {score ? (
        <>
          <section className="panel quiz-summary" aria-label="Pontuação">
            <h2>{score.total.earned} de {score.total.possible} pontos</h2>
            <p>{score.total.correct} acertos · {score.total.answered} de {questions.length} respondidas</p>
            <div className="quiz-breakdown">
              <div><h3>Exposição anterior</h3>
                <ul>{sections.map(({ label, score }) => (
                  <li key={label}>{label}: {score.possible > 0 ? `${score.earned}/${score.possible} pontos` : "sem questões"}</li>
                ))}</ul>
              </div>
              <div><h3>Por capítulo</h3>
                <ul>{Array.from(score.byChapter).sort(([a], [b]) => a - b).map(([chapter, item]) => (
                  <li key={chapter}>Capítulo {chapter}: {item.earned}/{item.possible} pontos</li>
                ))}</ul>
              </div>
              <div><h3>Por nível cognitivo</h3>
                <ul>{Array.from(score.byLevel).sort(([a], [b]) => a.localeCompare(b)).map(([level, item]) => (
                  <li key={level}>{level}: {item.earned}/{item.possible} pontos</li>
                ))}</ul>
              </div>
            </div>
          </section>
          <ol className="quiz-review">
            {questions.map(({ id, prompt, correct, points, options, objective, sourcePage }, index) => (
              <li key={id} className="panel study-note">
                <h2>Questão {index + 1} · {points} {points === 1 ? "ponto" : "pontos"}</h2>
                <p>{prompt}</p>
                <p><strong>Sua resposta:</strong> {answers[id]?.toUpperCase() ?? "Em branco"} · <strong>Gabarito:</strong> {correct.toUpperCase()}</p>
                <ul>
                  {options.map(({ id, text, explanation }) => (
                    <li key={id}><strong>{id.toUpperCase()}. {text}</strong><p>{explanation}</p></li>
                  ))}
                </ul>
                <a className="inline-link" href={syllabusPage(sourcePage)}>Syllabus CT-GenAI v1.1 · {objective}</a>
              </li>
            ))}
          </ol>
        </>
      ) : <QuizForm key={id} id={id} questions={publicQuestions(questions)} initialAnswers={answers} remainingMs={remainingMs} />}
    </div>
  );
}
