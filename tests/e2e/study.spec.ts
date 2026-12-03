import { expect, test } from "@playwright/test";
import seed from "../../content/practice-questions.json" with { type: "json" };

test("revela o cartão, salva a revisão e preserva o agendamento após recarregar", async ({ page }) => {
  await page.goto("/aulas/genai-1-1-1");
  await page.getByRole("link", { name: "Revisar com flashcard" }).click();
  await expect(page).toHaveURL(/\/flashcards\?cartao=genai-1-1-1$/);
  await expect(page.getByText(/O simbólico aplica regras explícitas/)).toHaveCount(0);
  await page.getByRole("button", { name: "Mostrar resposta" }).click();
  await expect(page.getByText(/O simbólico aplica regras explícitas/)).toBeVisible();
  await page.getByRole("button", { name: "Lembrei", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "Revisão salva." })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Por que contar palavras/ })).toBeFocused();
  await page.goto("/flashcards?cartao=genai-1-1-1");
  await expect(page.getByText(/Próxima revisão em/)).toBeVisible();
  await page.getByRole("button", { name: "Mostrar resposta" }).click();
  await expect(page.getByRole("button", { name: "Lembrei", exact: true })).toHaveCount(0);
});

test("mostra ausência de dados e recomenda revisar uma resposta incorreta após o treino", async ({ page }) => {
  await page.goto("/desempenho");
  const byLevel = page.getByRole("table", { name: "Por nível cognitivo" });
  await expect(byLevel.getByText("Sem respostas", { exact: true })).toHaveCount(6);
  await expect(page.getByText(/37 objetivos sem resposta/)).toBeVisible();

  await page.goto("/simulados");
  await page.getByRole("button", { name: "Iniciar treino de 10 questões" }).click();
  const radio = page.getByRole("radio");
  const id = await radio.first().getAttribute("name");
  const question = seed.questions.find((item) => item.id === id)!;
  await radio.nth(question.correct === "a" ? 1 : 0).click();
  await expect(page.getByText("Resposta salva.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Encerrar e corrigir" }).click();
  await expect(page.getByRole("heading", { name: "Correção do treino" })).toBeVisible();

  await page.goto("/desempenho");
  await expect(byLevel.getByText("0 acertos em 1 resposta", { exact: true })).toBeVisible();
  await expect(byLevel.getByText("Sem respostas", { exact: true })).toHaveCount(5);
  await expect(page.getByText(/36 objetivos sem resposta/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver correção", exact: true })).toBeVisible();
});
