import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const authTestUrl = process.env.ACADEMY_AUTH_TEST_URL;
const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "tests/e2e",
  ...(authTestUrl ? { testMatch: "**/auth.spec.ts" } : { testIgnore: "**/auth.spec.ts" }),
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "celular", use: { ...devices["Pixel 7"], defaultBrowserType: "chromium" } },
  ],
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: authTestUrl ?? "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: authTestUrl ? "sb_publishable_academy_test" : "",
      ACADEMY_QUIZ_DATA_DIR: join(tmpdir(), `ct-genai-e2e-${process.pid}`),
    },
    timeout: 120_000,
  },
});
