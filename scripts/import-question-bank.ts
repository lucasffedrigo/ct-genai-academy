import { randomUUID } from "node:crypto";
import { readFile, mkdir, rename, rm, writeFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { parseBank } from "../lib/quiz/bank.ts";
import { quizDataDir } from "../lib/quiz/storage-path.ts";

async function main() {
  const [source, ...extra] = process.argv.slice(2);
  if (!source || extra.length) throw new Error("Uso: npm run questions:import -- caminho/do/banco.json");
  if ((await stat(source)).size > 10_000_000) throw new Error("O arquivo deve ter até 10 MB.");

  const json = JSON.parse(await readFile(source, "utf8"));
  const questions = parseBank(json);
  const directory = quizDataDir();
  const temporary = join(directory, `question-bank-${randomUUID()}.tmp`);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  try {
    await writeFile(temporary, JSON.stringify(json), { flag: "wx", mode: 0o600 });
    await rename(temporary, join(directory, "question-bank.json"));
  } finally {
    await rm(temporary, { force: true });
  }

  console.log(`Banco validado e salvo com ${questions.length} questões.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Falha ao importar o banco.");
  process.exitCode = 1;
});
