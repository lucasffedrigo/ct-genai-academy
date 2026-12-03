import { chapters, lessons } from "../curriculum/lessons";
import type { Answers } from "../quiz/engine";
import type { Question } from "../quiz/bank";

type AttemptEvidence = {
  id: string;
  finishedAt: number;
  questions: Question[];
  newQuestions: string[];
  answers: Answers;
};

type Count = { answered: number; correct: number };
type Breakdown = { fresh: Count; repeat: Count };

const breakdown = (): Breakdown => ({
  fresh: { answered: 0, correct: 0 },
  repeat: { answered: 0, correct: 0 },
});

export function studyEvidence(attempts: readonly AttemptEvidence[]) {
  const byChapter = new Map(chapters.map(({ number, title }) => [number, { title, counts: breakdown() }]));
  const byLevel = new Map((["K1", "K2", "K3"] as const).map((level) => [level, breakdown()]));
  const assessed = new Set<string>();
  const latestByQuestion = new Map<string, { objective: string; id: string; correct: boolean; at: number }>();

  for (const attempt of [...attempts].sort((a, b) => b.finishedAt - a.finishedAt || a.id.localeCompare(b.id))) {
    const fresh = new Set(attempt.newQuestions);
    for (const question of attempt.questions) {
      const choice = attempt.answers[question.id];
      if (choice === undefined) continue;

      const correct = choice === question.correct;
      const category = fresh.has(question.id) ? "fresh" : "repeat";
      const chapter = byChapter.get(question.chapter);
      const level = byLevel.get(question.level);
      if (chapter && level) {
        for (const counts of [chapter.counts[category], level[category]]) {
          counts.answered++;
          if (correct) counts.correct++;
        }
      }
      assessed.add(question.objective);
      if (!latestByQuestion.has(question.id)) {
        latestByQuestion.set(question.id, { objective: question.objective, id: attempt.id, correct, at: attempt.finishedAt });
      }
    }
  }

  const errors = new Map<string, { attemptId: string; at: number }>();
  for (const observation of latestByQuestion.values()) {
    if (!observation.correct && !errors.has(observation.objective)) {
      errors.set(observation.objective, { attemptId: observation.id, at: observation.at });
    }
  }

  return {
    byChapter: [...byChapter.values()],
    byLevel: [...byLevel.entries()].map(([title, counts]) => ({ title, counts })),
    gaps: lessons.filter(({ id }) => !assessed.has(id)),
    errors: [...errors.entries()].flatMap(([objective, error]) => {
      const lesson = lessons.find(({ id }) => id === objective);
      return lesson ? [{ lesson, ...error }] : [];
    }),
  };
}
