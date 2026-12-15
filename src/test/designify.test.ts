import { describe, expect, it } from "vitest";

import { createInitialContent, getTemplate, parseDesignContent } from "@/lib/designify";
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
});

describe("Designify AI palette output", () => {
  it("turns named hex colors into usable labeled swatches", () => {
    const advice = designAdviceSchema.parse({
      concept: "Small actions, lasting impact",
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
  });
});