"use client";
import { Loader2, Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { User } from "firebase/auth";
import { speechMetrics } from "@/lib/speech-metrics";

const MAX_SECONDS = 120;
const LEVEL_BARS = 14;
const fmt = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function VoiceInput({
  user,
  onTranscript,
  disabled,
}: {
  user: User;
  onTranscript: (text: string, duration: number) => void;
  disabled: boolean;
}) {
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);
  const raf = useRef(0);
  const levelBars = useRef<(HTMLElement | null)[]>([]);
  const started = useRef(0);
  const [recording, setRecording] = useState(false);
  const [working, setWorking] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [message, setMessage] = useState("");
  const [metrics, setMetrics] = useState<ReturnType<
    typeof speechMetrics
  > | null>(null);

  function stopMeter() {
    cancelAnimationFrame(raf.current);
    if (ticker.current) clearInterval(ticker.current);
    ticker.current = null;
    audioCtx.current?.close().catch(() => {});
    audioCtx.current = null;
    levelBars.current.forEach((b) => b && (b.style.transform = ""));
  }
  function startMeter(media: MediaStream) {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctx();
      audioCtx.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      ctx.createMediaStreamSource(media).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const draw = () => {
        analyser.getByteFrequencyData(data);
        levelBars.current.forEach((bar, i) => {
          if (!bar) return;
          const v = data[Math.min(data.length - 1, 1 + i)] / 255;
          bar.style.transform = `scaleY(${Math.max(0.12, Math.min(1, v * 1.4))})`;
        });
        raf.current = requestAnimationFrame(draw);
      };
      draw();
    } catch {
      /* the meter is decoration; recording still works without it */
    }
  }

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      stopMeter();
      if (recorder.current && recorder.current.state !== "inactive") {
        recorder.current.onstop = null;
        recorder.current.stop();
      }
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  async function start() {
    setMessage("");
    setMetrics(null);
    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      )
        throw new Error(
          "Recording is unavailable in this browser. Use text instead.",
        );
      const type = ["audio/webm", "audio/ogg"].find((x) =>
        MediaRecorder.isTypeSupported(x),
      );
      if (!type)
        throw new Error(
          "This browser does not support a compatible recording format. Use text instead.",
        );
      stream.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      const rec = new MediaRecorder(stream.current, { mimeType: type });
      recorder.current = rec;
      const chunks: Blob[] = [];
      started.current = Date.now();
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onerror = () =>
        setMessage("Recording failed. Please use text instead.");
      rec.onstop = async () => {
        if (timer.current) clearTimeout(timer.current);
        stopMeter();
        stream.current?.getTracks().forEach((t) => t.stop());
        setRecording(false);
        setWorking(true);
        const duration = Math.max(1, (Date.now() - started.current) / 1000);
        try {
          const blob = new Blob(chunks, { type });
          if (blob.size > 5 * 1024 * 1024)
            throw new Error("Recording is too large. Please use text.");
          const token = await user.getIdToken();
          const response = await fetch("/api/transcribe", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": type },
            body: blob,
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          if (!result.text?.trim())
            throw new Error(
              "No speech was detected. Please try again or use text.",
            );
          onTranscript(result.text, duration);
          setMetrics(speechMetrics(result.text, duration));
          setMessage(
            "Transcript added to your answer. You can review and edit it.",
          );
        } catch (err) {
          setMessage(
            err instanceof Error
              ? err.message
              : "Transcription failed. Please use text.",
          );
        } finally {
          setWorking(false);
        }
      };
      rec.start();
      setElapsed(0);
      setRecording(true);
      startMeter(stream.current);
      ticker.current = setInterval(
        () => setElapsed(Math.floor((Date.now() - started.current) / 1000)),
        250,
      );
      timer.current = setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, MAX_SECONDS * 1000);
    } catch (err) {
      stopMeter();
      stream.current?.getTracks().forEach((t) => t.stop());
      setMessage(
        err instanceof Error
          ? err.message
          : "Microphone unavailable. Please use text.",
      );
    }
  }
  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }
  return (
    <div className="voice-wrap">
      <div className={`voice ${recording ? "rec" : ""}`}>
        <button
          type="button"
          className="orb"
          aria-label={recording ? "Stop recording" : "Record voice answer"}
          disabled={disabled || working}
          onClick={() => (recording ? stop() : void start())}
        >
          {working ? (
            <Loader2 size={22} className="spin" />
          ) : recording ? (
            <Square size={19} fill="currentColor" />
          ) : (
            <Mic size={22} />
          )}
        </button>
        <div className="voice-copy">
          <strong>
            {working
              ? "Transcribing…"
              : recording
                ? "Listening. Tap to stop"
                : "Answer by voice"}
          </strong>
          {recording ? (
            <span className="rec-time">
              {fmt(elapsed)} / {fmt(MAX_SECONDS)}
            </span>
          ) : (
            <span>Optional, up to 2 minutes. Text always works.</span>
          )}
        </div>
        {recording && (
          <span className="level" aria-hidden="true">
            {Array.from({ length: LEVEL_BARS }).map((_, i) => (
              <i
                key={i}
                ref={(el) => {
                  levelBars.current[i] = el;
                }}
              />
            ))}
          </span>
        )}
      </div>
      {message && (
        <p role="status" className="voice-msg">
          {message}
        </p>
      )}
      {metrics && (
        <>
          <div className="metrics">
            <span className="metric">
              <b>{metrics.wordsPerMinute ?? "—"}</b>words / min
            </span>
            <span className="metric">
              <b>{metrics.fillers}</b>filler words
            </span>
            <span className="metric">
              <b>{metrics.avgWordsPerSentence}</b>words / sentence
            </span>
          </div>
          <p className="voice-msg">{metrics.disclaimer}</p>
        </>
      )}
    </div>
  );
}
