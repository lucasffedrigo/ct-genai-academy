import { expect, test } from "@playwright/test";

test("exibe o modo demonstrativo e os estados sem progresso", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Modo demonstrativo", { exact: true })).toBeVisible();
  await expect(page.getByText("Sem conclusões registradas")).toBeVisible();
  await expect(page.getByText("Sem tentativas registradas")).toBeVisible();
  await expect(page.getByText("Sem resultados registrados")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );

  await page.getByRole("link", { name: "Entrar" }).click();
  await expect(page.getByText("Configure o Supabase para habilitar o login.", { exact: false })).toBeVisible();
  await expect(page.getByLabel("Senha")).toHaveCount(0);
});

test("navega pelos módulos e identifica a página atual", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Abrir menu" });
  const isMobile = await toggle.isVisible();
  const nav = page.getByRole("navigation", { name: "Navegação principal" });

  for (const [slug, title, empty] of [
    ["aulas", "Aulas", "Nenhuma aula disponível"],
    ["simulados", "Simulados", "Nenhum simulado disponível"],
    ["flashcards", "Flashcards", "Nenhum flashcard disponível"],
    ["desempenho", "Desempenho", "Sem dados de desempenho"],
    ["biblioteca", "Biblioteca", "Nenhum material adicional disponível"],
  ]) {
    if (isMobile) await toggle.click();
    const link = nav.getByRole("link", { name: title });
    await link.click();
    await expect(page).toHaveURL(`/${slug}`);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: empty })).toBeVisible();
    if (isMobile) {
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
    }
    await expect(link).toHaveAttribute("aria-current", "page");
    if (isMobile) await page.getByRole("button", { name: "Fechar menu" }).click();
  }

  await expect(page.getByRole("link", { name: "ISTQB Certificação e syllabus" })).toHaveAttribute(
    "href", "https://istqb.org/certifications/gen-ai/",
  );
});
