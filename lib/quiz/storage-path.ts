import { resolve } from "node:path";

export function quizDataDir() {
  return resolve(/* turbopackIgnore: true */ process.env.ACADEMY_QUIZ_DATA_DIR || ".academy-data");
}
