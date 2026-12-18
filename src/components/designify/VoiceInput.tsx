import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Mic, Pause, Play, Square, X } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { transcribeVoiceInstruction } from "@/lib/designify-voice.functions";

type VoiceInputProps = {
  label: string;
  onApply: (text: string) => void;
};

type RecordingState = "idle" | "recording" | "paused" | "processing" | "ready";

function blobToBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The recording could not be read."));
        return;
      }
      const encoded = reader.result.split(",")[1];
      if (!encoded) {
        reject(new Error("The recording could not be read."));
        return;
      }
      resolve(encoded);
    };
    reader.onerror = () => reject(new Error("The recording could not be read."));
    reader.readAsDataURL(blob);
  });
}

function formatDuration(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function VoiceInput({ label, onApply }: VoiceInputProps) {
  const transcribe = useServerFn(transcribeVoiceInstruction);
  const [isOpen, setIsOpen] = useState(false);
  const [recordingState, setRecordingState] = useState<RecordingState>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordedBlobRef = useRef<Blob | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrlRef = useRef<string | null>(null);
  const [audioUrl, setAudioUrl] = useState("");

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
  }, []);

  useEffect(() => {
    if (recordingState !== "recording") return;
    const timer = window.setInterval(() => setDuration((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recordingState]);

  async function transcribeRecording(blob: Blob) {
    if (blob.size < 1024) {
      setRecordingState("ready");
      setError("That recording was too short. Please record a little longer and try again.");
      return;
    }
    if (blob.size > 5 * 1024 * 1024) {
      setRecordingState("ready");
      setError("That recording is too large. Please record a shorter voice note and try again.");
      return;
    }
    const nextUrl = URL.createObjectURL(blob);
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = nextUrl;
    setAudioUrl(nextUrl);
    setRecordingState("processing");
    setError("");
    try {
      const audioBase64 = await blobToBase64(blob);
      const result = await transcribe({ data: { audioBase64, mimeType: blob.type || "audio/webm" } });
      setTranscript(result.text);
      setRecordingState("ready");
    } catch (cause) {
      setRecordingState("ready");
      setError(cause instanceof Error ? cause.message : "We couldn't transcribe that recording. Please try again.");
    }
  }

  async function startRecording() {
    setError("");
    setTranscript("");
    setDuration(0);
    recordedBlobRef.current = null;
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
    setAudioUrl("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice recording is not supported in this browser. Try the latest Chrome, Edge, or Safari.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const supportedType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]
        .find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = supportedType ? new MediaRecorder(stream, { mimeType: supportedType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        const recording = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        recordedBlobRef.current = recording;
        void transcribeRecording(recording);
      };
      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setRecordingState("ready");
        setError("The recording stopped unexpectedly. Please try again.");
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecordingState("recording");
    } catch {
      setError("Microphone access was blocked. Allow microphone access in your browser settings, then try again.");
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    setRecordingState("processing");
  }

  function handleOpenChange(open: boolean) {
    if (!open && (recordingState === "recording" || recordingState === "paused")) stopRecording();
    setIsOpen(open);
  }

  async function replayRecording() {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch {
      setError("We couldn't play the recording in this browser.");
    }
  }

  function transcribeAgain() {
    const recording = recordedBlobRef.current;
    if (recording) void transcribeRecording(recording);
  }

  function applyTranscript() {
    const cleanText = transcript.trim();
    if (!cleanText) return;
    onApply(cleanText);
    setIsOpen(false);
  }

  return (
    <div className="voice-input">
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <button
            type="button"
            className={`voice-input-trigger${isOpen ? " voice-input-trigger-active" : ""}`}
            aria-expanded={isOpen}
            aria-label={`${isOpen ? "Close" : "Open"} voice input for ${label}`}
            disabled={recordingState === "recording" || recordingState === "paused" || recordingState === "processing"}
          >
            {isOpen ? <X size={14} /> : <Mic size={14} />}
            <span>{isOpen ? "Close voice" : "Speak"}</span>
          </button>
        </DialogTrigger>
        <DialogContent className="voice-input-panel">
          <DialogHeader className="voice-input-panel-heading">
            <span><Mic size={15} /> VOICE INPUT</span>
            <DialogTitle className="voice-input-dialog-title">Speak for {label.toLocaleLowerCase()}</DialogTitle>
            <DialogDescription className="voice-input-dialog-description">
              {recordingState === "recording" ? `Recording ${formatDuration(duration)}` : "Speak naturally, then edit your words before applying them."}
            </DialogDescription>
          </DialogHeader>
          <div className="voice-input-actions">
            {(recordingState === "idle" || recordingState === "ready") && <button type="button" className="voice-action voice-action-start" onClick={() => void startRecording()}><Mic size={14} /> {audioUrl ? "Record again" : "Start recording"}</button>}
            {recordingState === "recording" && <button type="button" className="voice-action" onClick={() => { recorderRef.current?.pause(); setRecordingState("paused"); }}><Pause size={14} /> Pause</button>}
            {recordingState === "paused" && <button type="button" className="voice-action voice-action-start" onClick={() => { recorderRef.current?.resume(); setRecordingState("recording"); }}><Mic size={14} /> Resume</button>}
            {(recordingState === "recording" || recordingState === "paused") && <button type="button" className="voice-action voice-action-stop" onClick={stopRecording}><Square size={13} /> Stop</button>}
            {audioUrl && <button type="button" className="voice-action" onClick={() => void replayRecording()}><Play size={14} /> {isPlaying ? "Replay again" : "Replay"}</button>}
            {audioUrl && error && recordedBlobRef.current && <button type="button" className="voice-action" onClick={transcribeAgain}><Mic size={14} /> Transcribe again</button>}
            {recordingState === "processing" && <span className="voice-transcribing"><LoaderCircle size={14} className="spin" /> Transcribing…</span>}
          </div>
          {audioUrl && <audio ref={audioRef} src={audioUrl} className="visually-hidden" onEnded={() => setIsPlaying(false)} />}
          {transcript && <label className="voice-transcript-field"><span>Edit your transcript</span><textarea rows={3} value={transcript} onChange={(event) => setTranscript(event.target.value)} /></label>}
          {error && <p className="voice-input-error" role="alert">{error}</p>}
          {transcript && <button type="button" className="button button-primary voice-apply-button" onClick={applyTranscript}>Use this text</button>}
          {recordingState === "processing" && <p className="voice-input-status" role="status">Converting your recording into editable text…</p>}
          {recordingState !== "recording" && recordingState !== "paused" && recordingState !== "processing" && !error && !transcript && <p className="voice-input-hint">Your recording stays here for replay and is not saved to your designs.</p>}
        </DialogContent>
      </Dialog>
    </div>
  );
}