import { describe, expect, it } from "vitest";

import { getPreferredLanguage, getFavoriteTemplateKeys, withPreferredLanguage } from "@/lib/designify";
import { DESIGNIFY_LANGUAGES, getAssistantLanguageName, isDesignifyLanguage, translate, type DesignifyMessage } from "@/lib/designify-i18n";
import type { Json } from "@/integrations/supabase/types";

const localizedUiMessages: DesignifyMessage[] = [
  "voiceSpeak", "voiceClose", "voiceInput", "voiceDialogDescription", "voiceStart", "voiceRecordAgain", "voicePause", "voiceResume", "voiceStop", "voiceReplay", "voiceReplayAgain", "voiceTranscribeAgain", "voiceTranscribing", "voiceEditTranscript", "voiceUseText", "voiceConverting", "voicePrivacyHint", "voiceErrorShort", "voiceErrorLarge", "voiceErrorUnsupported", "voiceErrorPermission", "voiceErrorRecord", "voiceErrorPlayback", "voiceErrorGeneric", "voiceErrorNoWords", "voiceErrorCredits", "voiceErrorBusy",
  "fieldProjectName", "fieldUntitledDesign", "fieldHeadline", "fieldShortDescription", "fieldDetails", "fieldBigIdea", "fieldEventDetails", "fieldEventCategory", "fieldPresentationTitle", "fieldSubtitle", "fieldShortTopic", "fieldYourSlides", "fieldAddSlide", "fieldNewSlide", "fieldAudiencePoint", "fieldSlideTitle", "fieldSlideDetails", "fieldRoleHeadline", "fieldExperienceProjects", "fieldSubjectProjectTitle", "fieldSubmissionDate", "fieldProjectType", "fieldCollectionLabel", "fieldCollegeOrganization", "fieldDate", "fieldName", "fieldRoleTitle", "fieldEducation", "fieldSkills",
  "assistantIntro", "assistantCategoryStart", "assistantChooseDirection", "assistantCollectionCount", "assistantGalleryEyebrow", "assistantFreePremium", "assistantNoMatches", "assistantNoFavorites", "assistantFavoriteHint", "assistantSearchAnother", "assistantCustomIdea", "assistantPerkTitleCaption", "assistantPerkPalette", "assistantPerkLayout", "assistantGenerator", "assistantPromptExample", "assistantPromptCount", "assistantError", "assistantDirection", "assistantNewIdea", "assistantTitleCaption", "assistantSuggestedTitle", "assistantCaption", "assistantPalette", "assistantPaletteAdvice", "assistantTemplateDirection", "assistantFont", "assistantTryNext", "assistantReadyCta", "assistantOpenDesign", "archiveDuplicateActivityWarning",
  "editorPosterTitle", "editorPresentationTitle", "editorResumeTitle", "editorCoverTitle", "editorFormatPoster", "editorFormatPresentation", "editorFormatResume", "editorFormatCover", "editorMoodDescription", "editorDepartmentPlaceholder", "editorDownloadActivityWarning", "paletteVioletBloom", "paletteBlueHour", "palettePeachGlow", "paletteFreshMint", "paletteRoseDay", "paletteGoldenHour", "assistantOptionalBrief", "assistantBirthdayCategoryDescription", "assistantResumeCategoryDescription", "assistantPptCategoryDescription", "assistantCollegeCategoryDescription", "assistantMarriageCategoryDescription", "assistantAssignmentCategoryDescription", "assistantSocialCategoryDescription", "assistantFavoriteError",
];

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

  it("provides non-empty editor, assistant, and voice copy in every supported language", () => {
    for (const language of DESIGNIFY_LANGUAGES) {
      for (const message of localizedUiMessages) {
        expect(translate(language.code, message), `${language.code}:${message}`).not.toBe("");
      }
    }
    expect(translate("ta", "voiceStart")).not.toBe(translate("en", "voiceStart"));
    expect(translate("ar", "assistantIntro")).not.toBe(translate("en", "assistantIntro"));
    expect(translate("ja", "fieldProjectName")).not.toBe(translate("en", "fieldProjectName"));
    expect(translate("ta", "archiveDuplicateActivityWarning")).not.toBe(translate("en", "archiveDuplicateActivityWarning"));
    for (const language of DESIGNIFY_LANGUAGES.filter(({ code }) => code !== "en")) {
      for (const message of localizedUiMessages) {
        expect(translate(language.code, message), `${language.code}:${message}`).not.toBe(translate("en", message));
      }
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