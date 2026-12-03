import { describe, expect, it } from "vitest";
import { getSupabaseConfig } from "../../lib/supabase/config";

describe("configuração do Supabase", () => {
  it.each([["", ""], ["https://example.test", ""], [" ", "public-key"]])(
    "mantém o modo demonstrativo com configuração ausente ou incompleta",
    (url, key) => expect(getSupabaseConfig(url, key)).toBeNull(),
  );

  it("aceita a configuração completa e remove espaços", () => {
    expect(getSupabaseConfig(" https://example.test ", " public-key ")).toEqual({
      url: "https://example.test",
      key: "public-key",
    });
  });
});
