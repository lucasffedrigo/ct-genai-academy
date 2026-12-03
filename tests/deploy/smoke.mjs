import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { closeSync, mkdtempSync, openSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

function compose(project, port, args, stdio = "inherit") {
  execFileSync("docker", ["compose", "-p", project, ...args], {
    env: { ...process.env, ACADEMY_HOST_PORT: port }, stdio,
  });
}

const original = "academy-ci";
const restored = "academy-ci-restored";
const temp = mkdtempSync(join(tmpdir(), "academy-volume-test-"));
const backup = join(temp, "academy.tar.gz");
const browser = await chromium.launch();

try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:3000/simulados");
  await page.getByRole("button", { name: "Iniciar treino de 10 questões" }).click();
  await page.getByRole("radio").first().click();
  await page.getByText("Resposta salva.", { exact: true }).waitFor();
  const attemptPath = new URL(page.url()).pathname;
  const cardPath = "/flashcards?cartao=genai-1-1-1";
  await page.goto("http://127.0.0.1:3000" + cardPath);
  await page.getByRole("button", { name: "Mostrar resposta" }).click();
  await page.getByRole("button", { name: "Lembrei", exact: true }).click();
  await page.getByText("Revisão salva.", { exact: false }).waitFor();

  async function verify(port) {
    const base = "http://127.0.0.1:" + port;
    await page.goto(base + attemptPath);
    const radio = page.getByRole("radio").first();
    await radio.waitFor();
    assert.ok(await radio.isChecked(), "Resposta salva deve permanecer selecionada");
    await page.goto(base + cardPath);
    await page.getByText("Próxima revisão em", { exact: false }).waitFor();
  }

  compose(original, "3000", ["up", "-d", "--force-recreate", "--no-build", "--wait"]);
  await verify("3000");

  compose(original, "3000", ["stop", "academy"]);
  const output = openSync(backup, "w", 0o600);
  try {
    compose(original, "3000", ["run", "--rm", "--no-deps", "-T", "--entrypoint", "tar", "academy", "-czf", "-", "-C", "/data", "."], ["ignore", output, "inherit"]);
  } finally {
    closeSync(output);
  }

  const input = openSync(backup, "r");
  try {
    compose(restored, "3101", ["run", "--rm", "--no-deps", "-T", "--entrypoint", "tar", "academy", "-xzf", "-", "-C", "/data"], [input, "inherit", "inherit"]);
  } finally {
    closeSync(input);
  }
  compose(restored, "3101", ["up", "-d", "--no-build", "--wait"]);
  await verify("3101");
  console.log("Tentativa e revisão preservadas após recriar o contêiner e restaurar em um novo volume.");
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
