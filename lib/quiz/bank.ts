import { lessons } from "../curriculum/lessons.ts";

export const blueprintUrl = "https://istqb.org/?sdm_process_download=1&download_id=3832";
export const quizSizes = [10, 20, 40] as const;
export type QuizSize = typeof quizSizes[number];
export const optionIds = ["a", "b", "c", "d"] as const;
export type OptionId = typeof optionIds[number];

export type Question = {
  id: string;
  objective: string;
  prompt: string;
  chapter: number;
  level: "K1" | "K2" | "K3";
  sourcePage: number;
  points: number;
  options: { id: OptionId; text: string; explanation: string }[];
  correct: OptionId;
};

export function isAttemptId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
}

export function isQuizSize(value: number): value is QuizSize {
  return quizSizes.some((size) => size === value);
}

export function isOptionId(value: unknown): value is OptionId {
  return optionIds.some((id) => id === value);
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmptyText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

export function parseBank(value: unknown): Question[] {
  if (!object(value) || value.version !== 1 || !Array.isArray(value.questions)
    || value.questions.length === 0 || value.questions.length > 5000) {
    throw new Error("Informe um banco v1 com 1 a 5.000 questões.");
  }
  const ids = new Set<string>();
  const prompts = new Set<string>();

  return value.questions.map((raw: unknown, index: number) => {
    const location = `Questão ${index + 1}`;
    if (!object(raw) || typeof raw.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw.id)
      || raw.id.length > 80 || Object.hasOwn(Object.prototype, raw.id) || ids.has(raw.id)) {
      throw new Error(`${location}: identificador inválido ou repetido.`);
    }

    const lesson = lessons.find(({ id }) => id === raw.objective);
    if (!lesson) throw new Error(`${location}: objetivo CT-GenAI v1.1 inválido.`);
    const points = lesson.level === "K3" ? 2 : 1;
    if (raw.points !== points) throw new Error(`${location}: ${lesson.level} requer ${points} ponto(s).`);
    if (!nonEmptyText(raw.prompt, 2500)) throw new Error(`${location}: enunciado inválido.`);
    const normalizedPrompt = raw.prompt.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");
    if (prompts.has(normalizedPrompt)) throw new Error(`${location}: enunciado repetido.`);
    const rawOptions = raw.options;
    if (!Array.isArray(rawOptions) || rawOptions.length !== optionIds.length || !isOptionId(raw.correct)) {
      throw new Error(`${location}: são necessárias quatro alternativas e um gabarito de a a d.`);
    }
    const seen = new Set<string>();
    const options = optionIds.map((id, i) => {
      const option: unknown = rawOptions[i];
      if (!object(option) || !nonEmptyText(option.text, 1800) || !nonEmptyText(option.explanation, 1800)) {
        throw new Error(`${location}: alternativa ${id} sem texto ou explicação válida.`);
      }
      const text = option.text.trim();
      const key = text.replace(/\s+/g, " ").toLocaleLowerCase("pt-BR");
      if (seen.has(key)) throw new Error(`${location}: alternativas repetidas.`);
      seen.add(key);
      return { id, text, explanation: option.explanation.trim() };
    });
    ids.add(raw.id);
    prompts.add(normalizedPrompt);
    return {
      id: raw.id, objective: lesson.id, chapter: lesson.chapter, level: lesson.level,
      sourcePage: lesson.page, prompt: raw.prompt.trim(), points, options, correct: raw.correct,
    };
  });
}
