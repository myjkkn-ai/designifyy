import { GatewayError, transcribeAudio } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const voiceInputSchema = z.object({
  audioBase64: z.string().min(1400).max(7_000_000).regex(/^[A-Za-z0-9+/]*={0,2}$/),
  mimeType: z.string().regex(/^audio\/(webm|ogg|mp4|mpeg|wav|aac)(;.*)?$/i),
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
      const result = await transcribeAudio({
        model: "openai/gpt-transcribe",
        file: audio,
        prompt: "Transcribe the spoken words verbatim. Preserve the language, names, and design terms; do not summarize or translate.",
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
          throw new Error("Voice transcription is temporarily unavailable while workspace credits are checked.");
        }
        if (error.code === "rate_limited") {
          throw new Error("Voice transcription is busy right now. Please wait a moment and try again.");
        }
      }
      if (error instanceof Error && error.message === "too_short") {
        throw new Error("That recording was too short. Please record a little longer and try again.");
      }
      if (error instanceof Error && error.message === "empty_transcript") {
        throw new Error("We couldn't hear any words. Try recording again in a quieter place.");
      }
      if (!(error instanceof GatewayError)) console.error("[Designify voice] Transcription failed.");
      throw new Error("We couldn't transcribe that recording. Your audio is still available to replay—please try again.");
    }
  });