import { describe, expect, it } from "vitest";
import { chapters, findLesson, lessons } from "../../lib/curriculum/lessons";

describe("trilha CT-GenAI v1.1", () => {
  it("distribui os 37 objetivos da edição oficial pelos cinco capítulos", () => {
    expect(chapters.map(({ lessons }) => lessons.length)).toEqual([6, 10, 9, 5, 7]);
    expect(new Set(lessons.map(({ id }) => id)).size).toBe(37);
    expect(new Set(lessons.map(({ slug }) => slug)).size).toBe(37);
  });

  it("recupera aulas pelo identificador compatível com a migração", () => {
    for (const lesson of lessons) {
      expect(lesson.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(findLesson(lesson.slug)).toBe(lesson);
    }
    expect(findLesson("aula-inexistente")).toBeUndefined();
  });
});
