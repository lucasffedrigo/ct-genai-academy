import { readFileSync } from "node:fs";
import { join } from "node:path";
import seed from "../../content/practice-questions.json";
import { parseBank } from "./bank";
import { quizDataDir } from "./storage-path";

export function availableBank() {
  try {
    return parseBank(JSON.parse(readFileSync(join(quizDataDir(), "question-bank.json"), "utf8")));
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return parseBank(seed);
    throw error;
  }
}
