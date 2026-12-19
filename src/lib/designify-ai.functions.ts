import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { designAdviceSchema } from "./designify-ai";
import { getAssistantLanguageName, isDesignifyLanguage } from "./designify-i18n";

export const getDesignAdvice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    brief: z.string().trim().min(8).max(1000),
    category: z.string().trim().min(1).max(80),
    language: z.custom<import("./designify-i18n").DesignifyLanguage>(isDesignifyLanguage),
  }).parse(input))
  .handler(async ({ data }) => {
    try {
      const responseLanguage = getAssistantLanguageName(data.language);
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: "You are Designify’s student creative assistant. Give practical, student-friendly advice tailored to the selected design category.",
        input: [{
          role: "user",
          content: `Selected category: ${data.category}\nDesign brief: ${data.brief}\nRespond in ${responseLanguage}. Return a structured design direction with a memorable concept, ready-to-use title and caption, one font chosen from DM Sans, Manrope, Georgia, Arial, or Trebuchet MS, 3–6 short palette names each followed by a six-digit hex code, a suitable template, a clear layout, and concise next steps. Write every user-facing text value in ${responseLanguage}; keep font family names and hexadecimal codes unchanged.`,
        }],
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
                title: { type: "string" },
                caption: { type: "string" },
                font: { type: "string" },
                palette: { type: "array", items: { type: "string" } },
                template: { type: "string" },
                layout: { type: "string" },
                guidance: { type: "array", items: { type: "string" } },
              },
              required: ["concept", "title", "caption", "font", "palette", "template", "layout", "guidance"],
              additionalProperties: false,
            },
          },
        },
      });

      let output = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") output += event.delta;
      }

      return designAdviceSchema.parse(JSON.parse(output));
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("[Designify AI] Gateway request failed", {
          code: error.code,
          httpStatus: error.httpStatus,
          outcome: error.outcome,
          ids: error.ids,
          remote: error.remote,
        });
        if (error.code === "payment_required") {
          throw new Error("AI suggestions are temporarily unavailable while workspace credits are checked. Please try again later.");
        }
        if (error.code === "rate_limited") {
          throw new Error("The assistant is receiving a lot of requests. Wait a moment and try again.");
        }
      } else {
        console.error("[Designify AI] Advice generation failed.");
      }
      throw new Error("We couldn't create ideas just now. Your brief is still here—please try again shortly.");
    }
  });
