import { expect, test } from "@playwright/test";

test("salva uma resposta, isola a tentativa e libera a correção após encerrar", async ({ page, browser }) => {
  await page.goto("/simulados");
  await expect(page.getByText("Banco insuficiente para este tamanho.")).toBeVisible();
  await page.getByRole("button", { name: "Iniciar treino de 10 questões" }).click();
  await expect(page.getByRole("heading", { name: "Treino de 10 questões" })).toBeVisible();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.getByText("Gabarito:", { exact: true })).toHaveCount(0);

  const firstOption = page.getByRole("radio").first();
  await firstOption.focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("Resposta salva.", { exact: true })).toBeVisible();
  await expect(firstOption).toBeFocused();
  await page.reload();
  await expect(page.getByRole("radio").first()).toBeChecked();
  await expect(page.getByText("1 de 10 respondidas", { exact: true })).toBeVisible();

  const isolated = await browser.newContext();
  try {
    const stranger = await isolated.newPage();
    const response = await stranger.goto(page.url());
    expect(response?.status()).toBe(404);
    await stranger.goto("/simulados");
    await expect(stranger.getByText("Nenhuma tentativa registrada.")).toBeVisible();
  } finally {
    await isolated.close();
  }

  await page.getByRole("button", { name: "Encerrar e corrigir" }).click();
  await expect(page.getByRole("heading", { name: "Correção do treino" })).toBeVisible();
  await expect(page.getByText("Gabarito:", { exact: true })).toHaveCount(10);
  await expect(page.getByText("Por capítulo", { exact: true })).toBeVisible();
  await expect(page.getByText("Por nível cognitivo", { exact: true })).toBeVisible();
  await expect(page.getByText("Repetidas: sem questões")).toBeVisible();
  await page.getByRole("link", { name: "Voltar a Simulados" }).click();
  await expect(page.getByRole("link", { name: /Ver correção/ })).toBeVisible();
});
