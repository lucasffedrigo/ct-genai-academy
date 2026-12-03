import { expect, test } from "@playwright/test";

test("exibe o modo demonstrativo com progresso local inicial", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Modo demonstrativo", { exact: true })).toBeVisible();
  await expect(page.getByText("0 de 37 aulas concluídas")).toBeVisible();
  await expect(page.getByText("0 de 5 capítulos concluídos")).toBeVisible();
  await expect(page.getByText("Sem treinos encerrados")).toBeVisible();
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
    ["aulas", "Aulas", "1. Fundamentos de IA generativa"],
    ["simulados", "Simulados", "Treino cronometrado"],
    ["flashcards", "Flashcards", "O que distingue um sistema simbólico de um classificador treinado com exemplos?"],
    ["desempenho", "Desempenho", "Progresso nas aulas"],
    ["biblioteca", "Biblioteca", "Referências oficiais"],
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

  await expect(page.getByRole("link", { name: /Certificação internacional/ })).toHaveAttribute(
    "href", "https://istqb.org/certifications/gen-ai/",
  );
});

test("permite acessar a Biblioteca em uma janela baixa", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "A navegação lateral é usada no desktop.");
  await page.setViewportSize({ width: 1024, height: 300 });
  await page.goto("/aulas");

  const navigation = page.getByRole("navigation", { name: "Navegação principal" });
  const library = navigation.getByRole("link", { name: "Biblioteca" });
  await navigation.hover();
  await page.mouse.wheel(0, 500);
  await expect(library).toBeInViewport({ ratio: 1 });
  await library.click();
  await expect(page).toHaveURL("/biblioteca");
});

test("move o foco para o conteúdo ao navegar com o teclado no celular", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "celular", "O menu recolhível é usado no celular.");
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menu" }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Aulas" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/aulas");
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page.getByRole("button", { name: "Abrir menu" })).toHaveAttribute("aria-expanded", "false");
});

test("abre uma aula referenciada e persiste a conclusão no navegador", async ({ page }) => {
  await page.goto("/aulas");
  const lessonLinks = page.locator(".lesson-list a");
  await expect(lessonLinks).toHaveCount(37);
  await lessonLinks.first().click();

  await expect(page.getByRole("heading", { name: "O espectro da inteligência artificial" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "O que você precisa dominar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Exemplo comentado" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Introdução à IA generativa e aos LLMs" })).toHaveAttribute(
    "href", "https://github.com/microsoft/generative-ai-for-beginners/tree/main/01-introduction-to-genai",
  );
  await page.getByText("O que distingue um sistema simbólico de um classificador treinado com exemplos?").click();
  await expect(page.getByText("O simbólico aplica regras explícitas.", { exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: /seção 1.1.1/ })).toHaveAttribute(
    "href", "https://istqb.org/?sdm_process_download=1&download_id=6295#page=14",
  );
  if (await page.getByRole("button", { name: "Abrir menu" }).isVisible()) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
  }
  const lessonsLink = page.getByRole("navigation").getByRole("link", { name: "Aulas" });
  await expect(lessonsLink).toHaveAttribute("aria-current", "location");
  await expect(lessonsLink).toHaveCSS("background-color", "rgb(239, 233, 252)");
  await page.getByRole("button", { name: "Marcar como concluída" }).click();
  await expect(page.getByText("Aula concluída", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Aula concluída", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Próxima aula/ }).click();
  await expect(page).toHaveURL("/aulas/genai-1-1-2");
  await page.getByRole("link", { name: "Voltar para a trilha" }).click();
  await expect(page).toHaveURL(/\/aulas#capitulo-1$/);
  await expect(page.getByRole("link", { name: /O espectro da inteligência artificial.*Concluída/ })).toBeVisible();
  await page.goto("/desempenho");
  await expect(page.getByText("1 de 37 aulas concluídas neste navegador")).toBeVisible();
  await expect(page.getByText("1 de 6 concluídas", { exact: true })).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("1 de 37 aulas concluídas")).toBeVisible();
});
