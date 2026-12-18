import { describe, expect, it } from "vitest";

import { AI_ASSISTANT_CATEGORIES, AI_ASSISTANT_TEMPLATES, DESIGN_STATUSES, DESIGN_TYPES, TEMPLATES, createInitialContent, getFavoriteTemplateKeys, getTemplate, getTemplateColorFamily, isDesignStatus, parseDesignContent, withFavoriteTemplateKeys } from "@/lib/designify";
import { designAdviceSchema } from "@/lib/designify-ai";
import type { ProfileRow } from "@/lib/designify";

const student: ProfileRow = {
  user_id: "student-1",
  display_name: "Mira K",
  college_name: "North Campus College",
  department: "Design Studies",
  register_number: "STU-2026-14",
  avatar_url: null,
  preferences: {},
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("Designify starter content", () => {
  it("uses the saved student profile on a new assignment cover", () => {
    const content = createInitialContent("cover", getTemplate("cover-indigo"), student);

    expect(content.studentName).toBe("Mira K");
    expect(content.collegeName).toBe("North Campus College");
    expect(content.department).toBe("Design Studies");
    expect(content.registerNumber).toBe("STU-2026-14");
  });

  it("keeps edited slide text when reading a saved presentation", () => {
    const content = parseDesignContent({
      headline: "My research story",
      backgroundColor: "#f2edff",
      accentColor: "#7956dd",
      slides: [{ title: "What I found", body: "Three clear takeaways." }],
    });

    expect(content.headline).toBe("My research story");
    expect(content.slides).toEqual([{ title: "What I found", body: "Three clear takeaways." }]);
  });

  it("keeps all ten additional design categories available with templates", () => {
    const requestedTypes = [
      "logo", "youtube-thumbnail", "instagram", "instagram-story", "event-banner", "invitation-card",
      "certificate", "id-card", "project-report", "business-card", "celebration-poster", "photo-frame",
    ];

    expect(DESIGN_TYPES.map((entry) => entry.type)).toEqual(expect.arrayContaining(requestedTypes));
    for (const type of requestedTypes) {
      expect(TEMPLATES.filter((template) => template.type === type).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("ships at least twenty editable, visually varied templates in every design tool", () => {
    expect(DESIGN_TYPES).toHaveLength(16);
    for (const { type } of DESIGN_TYPES) {
      const templates = TEMPLATES.filter((template) => template.type === type);
      expect(templates.length, `${type} opens with at least 20 templates`).toBeGreaterThanOrEqual(20);
      expect(new Set(templates.map((template) => template.key)).size).toBeGreaterThanOrEqual(20);
      expect(new Set(templates.map((template) => template.name)).size).toBeGreaterThanOrEqual(20);
      expect(new Set(templates.map((template) => template.background)).size).toBeGreaterThanOrEqual(4);
      expect(new Set(templates.map((template) => template.layoutStyle).filter(Boolean)).size).toBeGreaterThanOrEqual(4);
    }
  });

  it("ships the requested student collections with editable free and premium choices", () => {
    const requiredCollections = [
      "Symposium", "Culturals", "Workshops", "Seminars", "Farewell", "Inauguration",
      "Birthday invitation", "Birthday greeting", "Birthday photo frame",
      "Education", "Business", "Technology", "Project presentation", "Seminar",
      "Professional", "Fresher", "Student", "Project cover", "Assignment cover",
      "Marriage · Traditional", "Marriage · Modern", "Marriage · Elegant",
      "Festival wishes", "Participation", "Achievement", "Appreciation",
    ];

    for (const category of requiredCollections) {
      expect(TEMPLATES.some((template) => template.category === category), `${category} has a ready-made template`).toBe(true);
    }
    expect(TEMPLATES.some((template) => template.isPremium === true)).toBe(true);
    expect(TEMPLATES.some((template) => template.isPremium !== true)).toBe(true);
  });

  it("provides at least ten visual, editable defaults in every AI assistant category", () => {
    expect(AI_ASSISTANT_CATEGORIES).toHaveLength(7);
    for (const category of AI_ASSISTANT_CATEGORIES) {
      const designs = AI_ASSISTANT_TEMPLATES.filter((template) => template.assistantCategory === category.id);
      expect(designs, `${category.title} has ten ready-made designs`).toHaveLength(10);
      expect(designs.every((template) => TEMPLATES.some((item) => item.key === template.key))).toBe(true);
      expect(new Set(designs.map((template) => template.key)).size).toBe(10);
      expect(designs.every((template) => template.fontFamily && template.layoutStyle && template.aspectRatio)).toBe(true);
    }
    const alternateFontTemplate = AI_ASSISTANT_TEMPLATES.find((template) => template.key === "assistant-marriage-4");
    expect(alternateFontTemplate).toBeDefined();
    expect(createInitialContent(alternateFontTemplate!.type, alternateFontTemplate!, null).fontFamily).toBe("Arial");
  });

  it("stores template favorites without replacing other profile preferences", () => {
    const saved = withFavoriteTemplateKeys({ theme: "dark", favorite_template_keys: ["old"] }, ["logo-minimal"]);

    expect(getFavoriteTemplateKeys(saved)).toEqual(["logo-minimal"]);
    expect(saved).toMatchObject({ theme: "dark" });
  });

  it("accepts only the requested project statuses", () => {
    expect(DESIGN_STATUSES).toEqual(["Pending", "In Progress", "Completed"]);
    expect(isDesignStatus("In Progress")).toBe(true);
    expect(isDesignStatus("Archived")).toBe(false);
  });

  it("provides a useful colour family for each template background", () => {
    expect(getTemplateColorFamily(getTemplate("logo-minimal"))).toBe("Violet");
    expect(getTemplateColorFamily(getTemplate("thumbnail-study"))).toBe("Blue");
    expect(getTemplateColorFamily(getTemplate("business-card-studio"))).toBe("Neutral");
  });
});

describe("Designify AI palette output", () => {
  it("turns named hex colors into usable labeled swatches", () => {
    const advice = designAdviceSchema.parse({
      concept: "Small actions, lasting impact",
      title: "Make every bottle count",
      caption: "Small choices make a greener campus.",
      font: "Manrope",
      palette: ["Forest green #145A32", "Warm white #FFF7E1", "Sunshine yellow #F4C430"],
      template: "Portrait campus poster",
      layout: "Bold headline with three clear points",
      guidance: ["Keep the headline short."],
    });

    expect(advice.palette).toEqual([
      { label: "Forest green", hex: "#145A32" },
      { label: "Warm white", hex: "#FFF7E1" },
      { label: "Sunshine yellow", hex: "#F4C430" },
    ]);
    expect(advice.title).toBe("Make every bottle count");
    expect(advice.font).toBe("Manrope");
  });
});