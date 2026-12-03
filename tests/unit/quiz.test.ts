import { afterEach, beforeEach, describe, expect, it } from "vitest";
import seed from "../../content/practice-questions.json";
import { parseBank } from "../../lib/quiz/bank";
import { grade, publicQuestions, selectQuestions } from "../../lib/quiz/engine";
import { QuizStore } from "../../lib/quiz/store";

const bank = parseBank(seed);

describe("banco e pontuação", () => {
  it("valida o lote autoral e rejeita objetivos, pesos e opções inconsistentes", () => {
    expect(bank).toHaveLength(20);
    const [question] = seed.questions;
    expect(() => parseBank({ version: 1, questions: [question, question] })).toThrow(/repetido/);
    expect(() => parseBank({ version: 1, questions: [{ ...question, objective: "GenAI-9.9.9" }] })).toThrow(/objetivo/);
    expect(() => parseBank({ version: 1, questions: [{ ...question, points: 99 }] })).toThrow(/ponto/);
    expect(() => parseBank({ version: 1, questions: [{ ...question, correct: "e" }] })).toThrow(/gabarito/);
    expect(() => parseBank({
      version: 1, questions: [{ ...question, options: question.options.map((option) => ({ ...option, explanation: "" })) }],
    })).toThrow(/explicação/);
  });

  it("prioriza questões inéditas, distribui capítulos e não repete na mesma tentativa", () => {
    const seen = new Set(bank.slice(0, 8).map(({ id }) => id));
    const selected = selectQuestions(bank, 10, seen, () => 0.5);
    expect(selected.every(({ id }) => !seen.has(id))).toBe(true);
    expect(new Set(selected.map(({ id }) => id)).size).toBe(10);
    expect(new Set(selected.map(({ chapter }) => chapter))).toEqual(new Set([3, 4, 5]));
    expect(() => selectQuestions(bank, 40)).toThrow(/insuficiente/);
  });

  it("conta pesos, erros e brancos por capítulo e nível, sem expor o gabarito na projeção", () => {
    const basic = bank.find(({ level }) => level === "K1")!;
    const advanced = bank.find(({ level }) => level === "K3")!;
    const blank = bank.find(({ level }) => level === "K2")!;
    const questions = [basic, advanced, blank];
    const score = grade(questions, {
      [basic.id]: basic.options.find(({ id }) => id !== basic.correct)!.id,
      [advanced.id]: advanced.correct,
    });

    expect(score.total).toEqual({ earned: 2, possible: 4, answered: 2, correct: 1 });
    expect(score.byChapter.get(advanced.chapter)?.earned).toBe(2);
    expect(score.byLevel.get("K2")?.answered).toBe(0);
    const [question] = publicQuestions(questions);
    expect(question).not.toHaveProperty("correct");
    expect(question.options[0]).not.toHaveProperty("explanation");
  });
});

describe("persistência de simulados", () => {
  let store: QuizStore;

  beforeEach(() => { store = new QuizStore(":memory:"); });
  afterEach(() => { store.close(); });

  it("isola leitura e escrita, preserva respostas após encerrar e não encerra por outro usuário", () => {
    const id = store.start("a", bank, 10);
    const attempt = store.get("a", id)!;
    const [question] = attempt.questions;
    expect(store.get("b", id)).toBeNull();
    expect(store.list("b")).toEqual([]);
    expect(store.answer("b", id, question.id, question.correct)).toBe(false);
    expect(store.answer("a", id, "inexistente", "a")).toBe(false);
    store.finish("b", id);
    expect(store.get("a", id)?.finishedAt).toBeNull();
    expect(store.answer("a", id, question.id, question.correct)).toBe(true);
    store.finish("a", id);
    expect(store.answer("a", id, question.id, "d")).toBe(false);
    expect(store.get("a", id)?.answers).toEqual({ [question.id]: question.correct });
    expect(store.countFinished("a")).toBe(1);
    expect(store.countFinished("b")).toBe(0);
  });

  it("encerra no prazo do servidor e conserva o horário ao reler", () => {
    const start = 100_000;
    const id = store.start("a", bank, 10, start);
    const deadline = start + 900_000;
    expect(store.get("a", id, deadline - 1)?.finishedAt).toBeNull();
    expect(store.get("a", id, deadline)?.finishedAt).toBe(deadline);
    store.finish("a", id, deadline + 1_000);
    expect(store.get("a", id, deadline + 2_000)?.finishedAt).toBe(deadline);
  });

  it("preserva o registro de exposição, sem misturar navegadores", () => {
    const first = store.start("a", bank, 20);
    const second = store.start("a", bank, 10);
    const other = store.start("b", bank, 10);
    expect(store.get("a", first)?.newQuestions).toHaveLength(20);
    expect(store.get("a", second)?.newQuestions).toHaveLength(0);
    expect(store.get("b", other)?.newQuestions).toHaveLength(10);
  });
});
