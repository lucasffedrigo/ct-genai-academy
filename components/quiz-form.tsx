"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveQuizAnswer, finishQuiz } from "@/app/(academy)/simulados/actions";
import type { OptionId } from "@/lib/quiz/bank";
import type { Answers, PublicQuestion } from "@/lib/quiz/engine";

export function QuizForm({ id, questions, initialAnswers, remainingMs }: {
  id: string;
  questions: PublicQuestion[];
  initialAnswers: Answers;
  remainingMs: number;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers);
  const [seconds, setSeconds] = useState(Math.ceil(remainingMs / 1000));
  const [message, setMessage] = useState("");
  const [pending, run] = useTransition();
  const question = questions[index];
  const answered = Object.keys(answers).length;

  useEffect(() => {
    const end = performance.now() + remainingMs;
    const interval = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      setSeconds(left);
      if (left === 0) {
        window.clearInterval(interval);
        router.refresh();
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [remainingMs, router]);

  function save(choice: OptionId) {
    if (pending || seconds === 0) return;
    setMessage("");
    run(async () => {
      try {
        if (await saveQuizAnswer(id, question.id, choice)) {
          setAnswers((current) => ({ ...current, [question.id]: choice }));
          setMessage("Resposta salva.");
        } else {
          setMessage("Não foi possível salvar a resposta. Confira se o treino ainda está aberto.");
          router.refresh();
        }
      } catch {
        setMessage("Não foi possível salvar a resposta. Tente novamente.");
      }
    });
  }

  function navigate(next: number) {
    setIndex(next);
    setMessage("");
  }

  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, "0");

  return (
    <>
      <div className="panel quiz-status">
        <span>{answered} de {questions.length} respondidas</span>
        <span role="timer" aria-label="Tempo restante">{minutes}:{remainder}</span>
      </div>
      <nav className="quiz-pagination" aria-label="Questões">
        {questions.map(({ id }, position) => (
          <button key={id} type="button" className="account-button"
            aria-current={index === position ? "step" : undefined}
            aria-label={`Questão ${position + 1}${answers[id] ? ", respondida" : ""}`}
            disabled={pending} onClick={() => navigate(position)}>
            {position + 1}{answers[id] ? " ✓" : ""}
          </button>
        ))}
      </nav>
      <fieldset className="panel quiz-question" disabled={seconds === 0} aria-busy={pending}>
        <legend className="quiz-legend">Questão {index + 1} de {questions.length} · {question.points} {question.points === 1 ? "ponto" : "pontos"}</legend>
        <p>{question.prompt}</p>
        <div className="quiz-answers">
          {question.options.map(({ id, text }) => (
            <label key={id}>
              <input type="radio" name={question.id} checked={answers[question.id] === id} onChange={() => save(id)} />
              <span><strong>{id.toUpperCase()}.</strong> {text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="quiz-message" role="status">{seconds === 0 ? "Tempo encerrado. Carregando a correção." : pending ? "Salvando resposta…" : message}</p>
      <div className="quiz-controls">
        <button type="button" className="account-button" disabled={index === 0 || pending} onClick={() => navigate(index - 1)}>Anterior</button>
        <button type="button" className="account-button" disabled={index === questions.length - 1 || pending} onClick={() => navigate(index + 1)}>Próxima</button>
      </div>
      {seconds === 0 ? (
        <button className="primary-button quiz-finish" type="button" onClick={() => router.refresh()}>
          Atualizar correção
        </button>
      ) : (
        <form action={finishQuiz.bind(null, id)} className="quiz-finish">
          <p className="quiz-muted">Questões sem resposta valem zero. Após encerrar, suas respostas ficam bloqueadas.</p>
          <button className="primary-button" type="submit" disabled={pending}>Encerrar e corrigir</button>
        </form>
      )}
    </>
  );
}
