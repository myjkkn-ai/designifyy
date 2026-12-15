import { z } from "zod";

const paletteEntrySchema = z.string().transform((entry, context) => {
  const match = /#[0-9a-f]{6}\b/i.exec(entry);
  if (!match) {
    context.addIssue({ code: "custom", message: "AI palette entries must include a six-digit hex color." });
    return z.NEVER;
  }

  const hex = match[0].toUpperCase();
  const label = entry.slice(0, match.index).replace(/[\s:–—-]+$/, "").trim() || hex;
  return { label, hex };
});

export const designAdviceSchema = z.object({
  concept: z.string(),
  title: z.string(),
  caption: z.string(),
  font: z.string(),
  palette: z.array(paletteEntrySchema).min(3).max(6),
  template: z.string(),
  layout: z.string(),
  guidance: z.array(z.string()),
});