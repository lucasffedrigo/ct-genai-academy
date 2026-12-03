import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";

test("autentica, registra uma conclusão e encerra a sessão", async ({ page, request }) => {
  const email = `estudante-${randomBytes(6).toString("hex")}@example.test`;
  const password = randomBytes(24).toString("hex");
  const signup = await request.post(`${process.env.ACADEMY_AUTH_TEST_URL}/auth/v1/signup`, {
    data: { email, password },
  });
  expect(signup.ok()).toBe(true);

  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("senha-incorreta");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Não foi possível entrar" })).toBeVisible();

  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Sair" })).toBeVisible();

  await page.goto("/aulas/genai-1-1-1");
  await page.getByRole("button", { name: "Marcar como concluída" }).click();
  await expect(page.getByText("Aula concluída", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Aula concluída", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page.getByLabel("Senha")).toBeVisible();

  await page.goto("/aulas/genai-1-1-1");
  await expect(page.getByRole("link", { name: "Entre na sua conta" })).toBeVisible();
  await expect(page.getByText("Aula concluída", { exact: true })).toHaveCount(0);
});
