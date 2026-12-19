import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const { mockTranscribe } = vi.hoisted(() => ({ mockTranscribe: vi.fn() }));

vi.mock("@tanstack/react-start", () => ({ useServerFn: (serverFn: unknown) => serverFn }));
vi.mock("@/lib/designify-voice.functions", () => ({ transcribeVoiceInstruction: mockTranscribe }));

import { VoiceInput } from "@/components/designify/VoiceInput";
import { LanguageProvider } from "@/components/designify/LanguageProvider";

class FakeMediaRecorder {
  static isTypeSupported() { return false; }
  state: RecordingState = "inactive";
  mimeType = "audio/webm";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  onerror: (() => void) | null = null;
  start() { this.state = "recording"; }
  pause() { this.state = "paused"; }
  resume() { this.state = "recording"; }
  stop() {
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob([new Uint8Array(2048)], { type: this.mimeType }) });
    this.onstop?.();
  }
}

describe("voice input", () => {
  beforeEach(() => {
    mockTranscribe.mockReset().mockResolvedValue({ text: "Make a welcoming college poster" });
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: vi.fn(() => "blob:voice-note"),
      revokeObjectURL: vi.fn(),
    });
    vi.stubGlobal("navigator", {
      ...navigator,
      mediaDevices: {
        getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: vi.fn() }] }),
      },
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("records, pauses, resumes, transcribes, replays, edits, and applies the transcript", async () => {
    const onApply = vi.fn();
    render(<LanguageProvider><VoiceInput label="Poster headline" onApply={onApply} /></LanguageProvider>);

    fireEvent.click(screen.getByRole("button", { name: "Speak — Poster headline" }));
    expect(screen.getByRole("button", { name: "Close voice" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Start recording" }));
    await screen.findByRole("button", { name: "Pause" });
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    await screen.findByRole("button", { name: "Resume" });
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    await screen.findByRole("button", { name: "Stop" });
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));

    const transcript = await screen.findByLabelText("Edit your transcript");
    await waitFor(() => expect(transcript).toHaveValue("Make a welcoming college poster"));
    expect(mockTranscribe).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Replay" }));
    await screen.findByRole("button", { name: "Replay again" });
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    fireEvent.change(transcript, { target: { value: "Make a violet college poster" } });
    fireEvent.click(screen.getByRole("button", { name: "Use this text" }));
    expect(onApply).toHaveBeenCalledWith("Make a violet college poster");
  });
});