import { GatewayError, transcribeAudio } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getLanguage, isDesignifyLanguage, translate, type DesignifyLanguage } from "@/lib/designify-i18n";

const voiceInputSchema = z.object({
  audioBase64: z.string().min(1400).max(7_000_000).regex(/^[A-Za-z0-9+/]*={0,2}$/),
  mimeType: z.string().regex(/^audio\/(webm|ogg|mp4|mpeg|wav|aac)(;.*)?$/i),
  language: z.custom<DesignifyLanguage>(isDesignifyLanguage),
});

export const transcribeVoiceInstruction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => voiceInputSchema.parse(input))
  .handler(async ({ data }) => {
    try {
      const encoded = atob(data.audioBase64);
      if (encoded.length < 1024) throw new Error("too_short");
      const bytes = new Uint8Array(encoded.length);
      for (let index = 0; index < encoded.length; index += 1) {
        bytes[index] = encoded.charCodeAt(index);
      }

      const audio = new Blob([bytes], { type: data.mimeType });
      const selectedLanguage = getLanguage(data.language).name;
      const result = await transcribeAudio({
        model: "openai/gpt-transcribe",
        file: audio,
        prompt: `Transcribe the spoken words verbatim. The selected app language is ${selectedLanguage}; use its correct script when it matches the speech. Preserve the spoken language, names, and design terms. Do not summarize or translate.`,
      });
      const text = typeof result === "string" ? result : result.text;
      if (!text.trim()) throw new Error("empty_transcript");
      return { text: text.trim() };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("[Designify voice] Transcription request failed", {
          code: error.code,
          httpStatus: error.httpStatus,
          outcome: error.outcome,
          ids: error.ids,
        });
        if (error.code === "payment_required") {
          throw new Error(translate(data.language, "voiceErrorCredits"));
        }
        if (error.code === "rate_limited") {
          throw new Error(translate(data.language, "voiceErrorBusy"));
        }
      }
      if (error instanceof Error && error.message === "too_short") {
        throw new Error(translate(data.language, "voiceErrorShort"));
      }
      if (error instanceof Error && error.message === "empty_transcript") {
        throw new Error(translate(data.language, "voiceErrorNoWords"));
      }
      if (!(error instanceof GatewayError)) console.error("[Designify voice] Transcription failed.");
      throw new Error(translate(data.language, "voiceErrorGeneric"));
    }
  });