import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("verifica acessibilidade e largura das áreas principais", async ({ page }) => {
  for (const route of ["/", "/aulas/genai-1-1-1", "/simulados", "/flashcards", "/desempenho", "/biblioteca", "/entrar"]) {
    await test.step(route, async () => {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    });
  }
});
