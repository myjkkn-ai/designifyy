import { describe, expect, it } from "vitest";

import { getPreferredLanguage, getFavoriteTemplateKeys, withPreferredLanguage } from "@/lib/designify";
import { DESIGNIFY_LANGUAGES, getAssistantLanguageName, isDesignifyLanguage, translate } from "@/lib/designify-i18n";
import type { Json } from "@/integrations/supabase/types";

describe("Designify language preferences", () => {
  it("offers all 15 requested language choices with a localized language prompt", () => {
    expect(DESIGNIFY_LANGUAGES).toHaveLength(15);
    for (const language of DESIGNIFY_LANGUAGES) {
      expect(isDesignifyLanguage(language.code)).toBe(true);
      if (language.code !== "en") {
        expect(translate(language.code, "chooseLanguage")).not.toBe(translate("en", "chooseLanguage"));
        expect(translate(language.code, "authHeadline")).not.toBe(translate("en", "authHeadline"));
      }
      expect(getAssistantLanguageName(language.code)).toBe(language.name);
    }
  });

  it("stores the preferred language without replacing other saved profile preferences", () => {
    const existing: Json = { favorite_template_keys: ["spring-campus"], compact_mode: true };
    const updated = withPreferredLanguage(existing, "ta");
    expect(getPreferredLanguage(updated)).toBe("ta");
    expect(getFavoriteTemplateKeys(updated)).toEqual(["spring-campus"]);
    expect(updated).toMatchObject({ compact_mode: true, language: "ta" });
  });

  it("rejects unsupported locale values and falls back to English for unknown messages", () => {
    expect(isDesignifyLanguage("xx")).toBe(false);
    expect(translate("ta", "continueEmail")).toBe(translate("en", "continueEmail"));
    expect(getPreferredLanguage({ language: "xx" })).toBeNull();
  });
});