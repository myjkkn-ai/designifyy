import { streamResponse } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const adviceSchema = z.object({
  concept: z.string(),
  palette: z.array(z.string()),
  template: z.string(),
  layout: z.string(),
  guidance: z.array(z.string()),
});

export const getDesignAdvice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ brief: z.string().trim().min(8).max(1000) }).parse(input))
  .handler(async ({ data }) => {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are Designify’s helpful academic design assistant. Give practical, student-friendly advice for creating posters, presentations, resumes, and assignment covers. Return the requested JSON only. Keep the palette specific, the layout easy to build, and the guidance concise.",
      input: [{ role: "user", content: `Design brief: ${data.brief}` }],
      reasoning: { effort: "low" },
      text: {
        format: {
          type: "json_schema",
          name: "designify_design_advice",
          strict: true,
          schema: {
            type: "object",
            properties: {
              concept: { type: "string" },
              palette: { type: "array", items: { type: "string" } },
              template: { type: "string" },
              layout: { type: "string" },
              guidance: { type: "array", items: { type: "string" } },
            },
            required: ["concept", "palette", "template", "layout", "guidance"],
            additionalProperties: false,
          },
        },
      },
    });

    let output = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") output += event.delta;
    }

    return adviceSchema.parse(JSON.parse(output));
  });
