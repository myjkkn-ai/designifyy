import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { designAdviceSchema } from "./designify-ai";

export const getDesignAdvice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ brief: z.string().trim().min(8).max(1000) }).parse(input))
  .handler(async ({ data }) => {
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You are Designify’s helpful academic design assistant. Give practical, student-friendly advice for creating posters, presentations, resumes, and assignment covers. Return the requested JSON only. Include 3–6 palette entries, each formatted as a short color name followed by a six-digit hex value (for example, Forest green #145A32). Keep the layout easy to build and the guidance concise.",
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
