import type { OptionId, Question, QuizSize } from "./bank.ts";

export type Answers = Partial<Record<string, OptionId>>;

function balancedSelection(bank: Question[], size: number, random: () => number) {

  // Shuffle, then interleave chapters so a large chapter cannot dominate a short practice.
  const shuffled = [...bank];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const groups = new Map<number, Question[]>();
  for (const question of shuffled) {
    const group = groups.get(question.chapter) ?? [];
    group.push(question);
    groups.set(question.chapter, group);
  }

  const selected: Question[] = [];
  while (selected.length < size) {
    for (const group of groups.values()) {
      const question = group.pop();
      if (question) selected.push(question);
      if (selected.length === size) break;
    }
  }
  return selected;
}

export function selectQuestions(
  bank: Question[], size: QuizSize, seen: ReadonlySet<string> = new Set(), random = Math.random,
) {
  if (bank.length < size) throw new Error("Banco insuficiente para o tamanho escolhido.");

  const fresh = bank.filter(({ id }) => !seen.has(id));
  const selected = balancedSelection(fresh, Math.min(fresh.length, size), random);
  const remaining = size - selected.length;
  if (remaining > 0) {
    selected.push(...balancedSelection(bank.filter(({ id }) => seen.has(id)), remaining, random));
  }
  return selected;
}

export function publicQuestions(questions: Question[]) {
  return questions.map(({ id, prompt, points, options }) => ({
    id, prompt, points,
    options: options.map(({ id, text }) => ({ id, text })),
  }));
}

export type PublicQuestion = ReturnType<typeof publicQuestions>[number];

type Score = { earned: number; possible: number; answered: number; correct: number };
const emptyScore = (): Score => ({ earned: 0, possible: 0, answered: 0, correct: 0 });

export function grade(questions: Question[], answers: Answers) {
  const total = emptyScore();
  const byChapter = new Map<number, Score>();
  const byLevel = new Map<Question["level"], Score>();

  function add(score: Score, question: Question) {
    score.possible += question.points;
    if (answers[question.id] !== undefined) score.answered++;
    if (answers[question.id] === question.correct) {
      score.correct++;
      score.earned += question.points;
    }
  }

  for (const question of questions) {
    const chapter = byChapter.get(question.chapter) ?? emptyScore();
    const level = byLevel.get(question.level) ?? emptyScore();
    add(total, question);
    add(chapter, question);
    add(level, question);
    byChapter.set(question.chapter, chapter);
    byLevel.set(question.level, level);
  }

  return { total, byChapter, byLevel };
}
