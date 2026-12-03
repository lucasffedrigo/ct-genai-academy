import { describe, expect, it } from "vitest";
import seed from "../../content/practice-questions.json";
import { lessons } from "../../lib/curriculum/lessons";
import { cards, studyGuides } from "../../lib/curriculum/study-guides";
import { findLesson } from "../../lib/curriculum/lessons";
import { parseBank } from "../../lib/quiz/bank";
import { QuizStore } from "../../lib/quiz/store";
import { studyEvidence } from "../../lib/study/evidence";
import { nextReview, reviewQueue } from "../../lib/study/review";

const day = 86_400_000;
const bank = parseBank(seed);

describe("aulas e flashcards", () => {
  it("cobre os 37 objetivos com domínio, exemplo e verificação", () => {
    expect(Object.keys(studyGuides)).toHaveLength(lessons.length);
    expect(new Set(cards.map(({ id }) => id)).size).toBe(37);
    for (const card of cards) {
      expect(findLesson(card.id)).toBe(card.lesson);
      expect(card.focus).toHaveLength(2);
      expect(card.example).not.toBe("");
      expect(card.question).not.toBe("");
      expect(card.answer).not.toBe("");
    }
  });

  it("avança em 1, 3, 7 e 14 dias e reinicia o ciclo no erro", () => {
    let now = 10_000;
    let previous;
    for (const interval of [1, 3, 7, 14, 14]) {
      previous = nextReview(previous, "remembered", now);
      expect(previous.dueAt).toBe(now + interval * day);
      now = previous.dueAt;
    }
    const missed = nextReview(previous, "forgot", now);
    expect(missed).toEqual({ dueAt: now + day, reviewedAt: now, streak: 0 });
    expect(nextReview(missed, "remembered", missed.dueAt).dueAt).toBe(now + 2 * day);
  });

  it("prioriza vencidos, ignora futuros e preserva a data da próxima revisão", () => {
    const queue = reviewQueue(["future", "recent", "new", "overdue"], new Map([
      ["recent", { dueAt: 100, streak: 1, reviewedAt: 0 }],
      ["overdue", { dueAt: 50, streak: 1, reviewedAt: 0 }],
      ["future", { dueAt: 101, streak: 2, reviewedAt: 0 }],
    ]), 100);

    expect(queue.due.map(({ id }) => id)).toEqual(["overdue", "recent"]);
    expect(queue.unseen).toEqual(["new"]);
    expect(queue.nextDue).toBe(101);
  });

  it("persiste revisões por perfil e não reaplica um envio antes do prazo", () => {
    const store = new QuizStore(":memory:");
    try {
      const id = cards[0].id;
      const first = store.review("a", id, "remembered", 100);
      expect(store.reviews("a").get(id)).toEqual(first);
      expect(store.reviews("b").size).toBe(0);
      expect(store.review("a", id, "forgot", 101)).toEqual(first);
      expect(store.review("a", id, "remembered", first.dueAt).streak).toBe(2);
      const running = store.start("a", bank, 10, 10_000);
      expect(store.finishedAttempts("a", 10_001)).toEqual([]);
      store.finish("a", running, 10_002);
      expect(store.finishedAttempts("a", 10_003).map(({ id }) => id)).toEqual([running]);
      expect(store.finishedAttempts("b", 10_003)).toEqual([]);
    } finally {
      store.close();
    }
  });
});

describe("evidência dos treinos", () => {
  it("distingue erros de falta de resposta e separa inéditas de repetidas", () => {
    const question = bank[0];
    const skipped = bank[1];
    const wrong = question.options.find(({ id }) => id !== question.correct)!.id;
    const first = { id: "first", finishedAt: 100, questions: [question, skipped],
      newQuestions: [question.id, skipped.id], answers: { [question.id]: wrong } };
    const initial = studyEvidence([first]);
    expect(initial.byLevel.find(({ title }) => title === question.level)?.counts.fresh).toEqual({ answered: 1, correct: 0 });
    expect(initial.byChapter[1].counts.fresh).toEqual({ answered: 0, correct: 0 });
    expect(initial.gaps.some(({ id }) => id === skipped.objective)).toBe(true);
    expect(initial.errors.map(({ lesson }) => lesson.id)).toEqual([question.objective]);

    const afterRetry = studyEvidence([first, { id: "retry", finishedAt: 101, questions: [question],
      newQuestions: [], answers: { [question.id]: question.correct } }]);
    expect(afterRetry.byChapter[0].counts).toEqual({
      fresh: { answered: 1, correct: 0 }, repeat: { answered: 1, correct: 1 },
    });
    expect(afterRetry.errors).toEqual([]);
  });
});
