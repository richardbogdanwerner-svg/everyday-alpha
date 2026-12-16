"use client";

import * as React from "react";
import {
  Circle,
  Download,
  Eraser,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Undo2,
  Video,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/input";
import { Alert, Spinner } from "@/components/ui/primitives";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/lib/security/uploads";
import { cn } from "@/lib/utils";
import { ErrorAlert, Field, OptionCheckbox } from "./shared";

// ── Signature Maker ───────────────────────────────────────────
interface SignaturePoint {
  x: number;
  y: number;
}

interface SignatureStroke {
  color: string;
  width: number;
  points: SignaturePoint[];
}

const SIGNATURE_COLORS = ["#111827", "#4338ca", "#7c3aed", "#be123c", "#0f766e"];
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 360;

export function SignatureMakerTool() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const drawingRef = React.useRef(false);
  const pointsRef = React.useRef<SignaturePoint[]>([]);
  const styleRef = React.useRef({ color: SIGNATURE_COLORS[0]!, width: 4 });
  const [strokes, setStrokes] = React.useState<SignatureStroke[]>([]);
  const [color, setColor] = React.useState(SIGNATURE_COLORS[0]!);
  const [width, setWidth] = React.useState(4);
  const [error, setError] = React.useState<string | null>(null);

  const drawStroke = React.useCallback((context: CanvasRenderingContext2D, stroke: SignatureStroke) => {
    context.strokeStyle = stroke.color;
    context.fillStyle = stroke.color;
    context.lineWidth = stroke.width;
    context.lineCap = "round";
    context.lineJoin = "round";
    const [first, ...rest] = stroke.points;
    if (!first) return;
    if (rest.length === 0) {
      context.beginPath();
      context.arc(first.x, first.y, stroke.width / 2, 0, Math.PI * 2);
      context.fill();
      return;
    }
    context.beginPath();
    context.moveTo(first.x, first.y);
    for (const point of rest) context.lineTo(point.x, point.y);
    context.stroke();
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    for (const stroke of strokes) drawStroke(context, stroke);
  }, [strokes, drawStroke]);

  function pointFromEvent(event: React.PointerEvent<HTMLCanvasElement>): SignaturePoint {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const canvas = event.currentTarget;
    const context = canvas.getContext("2d");
    if (!context) return;
    const point = pointFromEvent(event);
    drawingRef.current = true;
    pointsRef.current = [point];
    styleRef.current = { color, width };
    const first = { color, width, points: [point] };
    drawStroke(context, first);
    setError(null);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    event.preventDefault();
    const canvas = event.currentTarget;
    const context = canvas.getContext("2d");
    if (!context) return;
    const point = pointFromEvent(event);
    const previous = pointsRef.current[pointsRef.current.length - 1];
    if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < 1.5) return;
    pointsRef.current.push(point);
    if (previous) {
      context.strokeStyle = styleRef.current.color;
      context.lineWidth = styleRef.current.width;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.lineTo(point.x, point.y);
      context.stroke();
    }
  }

  function finishStroke() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const points = pointsRef.current;
    pointsRef.current = [];
    if (points.length === 0) return;
    const style = styleRef.current;
    setStrokes((current) => [...current, { color: style.color, width: style.width, points }]);
  }

  function undo() {
    setStrokes((current) => current.slice(0, -1));
  }

  function clear() {
    setStrokes([]);
    setError(null);
  }

  function download() {
    if (strokes.length === 0) {
      setError("Draw your signature first.");
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Redraw at full resolution on a clean canvas, then save a transparent PNG.
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = CANVAS_WIDTH;
    exportCanvas.height = CANVAS_HEIGHT;
    const context = exportCanvas.getContext("2d");
    if (!context) {
      setError("Your browser cannot export this drawing.");
      return;
    }
    for (const stroke of strokes) drawStroke(context, stroke);
    exportCanvas.toBlob((blob) => {
      if (!blob) {
        setError("Could not create the PNG file.");
        return;
      }
      downloadBlob(blob, "everyday-signature.png");
    }, "image/png");
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-border bg-[radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--muted-foreground)_28%,transparent)_1px,transparent_0)] [background-size:18px_18px]">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={finishStroke}
          role="img"
          aria-label="Signature drawing pad. Draw with a mouse, finger or pen."
          className="block aspect-[1000/360] w-full cursor-crosshair touch-none select-none bg-white"
        />
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div>
          <p className="mb-1.5 text-sm font-medium">Ink color</p>
          <div className="flex gap-2" role="group" aria-label="Ink color">
            {SIGNATURE_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={`Use color ${swatch}`}
                aria-pressed={color === swatch}
                onClick={() => setColor(swatch)}
                className={cn(
                  "size-7 rounded-full border-2 transition-transform hover:scale-110",
                  color === swatch ? "border-ring ring-2 ring-ring/40" : "border-border",
                )}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>
        <Field label={`Pen width: ${width} px`} htmlFor="signature-width">
          <input
            id="signature-width"
            type="range"
            min={2}
            max={10}
            step={1}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
            className="h-9 w-40 accent-[var(--primary)]"
          />
        </Field>
      </div>

      <ErrorAlert message={error} />
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={download} disabled={strokes.length === 0}>
          <Download aria-hidden="true" />
          Download PNG
        </Button>
        <Button variant="outline" onClick={undo} disabled={strokes.length === 0}>
          <Undo2 aria-hidden="true" />
          Undo
        </Button>
        <Button variant="outline" onClick={clear} disabled={strokes.length === 0}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Draw with a mouse, finger or pen. The PNG has a transparent background, so you can place it on any document.
      </p>
    </div>
  );
}

// ── Screen Recorder ───────────────────────────────────────────
type RecorderState = "idle" | "recording" | "paused" | "ready";

const RECORDER_MIME_CANDIDATES = [
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
  "video/mp4",
];

function pickRecorderMime(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return "";
  return RECORDER_MIME_CANDIDATES.find((mime) => MediaRecorder.isTypeSupported(mime)) ?? "";
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function ScreenRecorderTool() {
  const [support, setSupport] = React.useState<"checking" | "ok" | "none">("checking");
  const [state, setState] = React.useState<RecorderState>("idle");
  const [seconds, setSeconds] = React.useState(0);
  const [useMic, setUseMic] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [recording, setRecording] = React.useState<{ url: string; size: number; mime: string } | null>(null);
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const micRef = React.useRef<MediaStream | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);
  const blobRef = React.useRef<Blob | null>(null);
  const urlRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const canRecord =
      typeof navigator !== "undefined" &&
      typeof MediaRecorder !== "undefined" &&
      typeof navigator.mediaDevices?.getDisplayMedia === "function" &&
      window.isSecureContext;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Feature detection must run after mount.
    setSupport(canRecord ? "ok" : "none");
    return () => {
      try {
        if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      } catch {
        // The recorder was already stopped.
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      micRef.current?.getTracks().forEach((track) => track.stop());
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (state !== "recording") return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [state]);

  function stopTracks() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    micRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    micRef.current = null;
  }

  async function start() {
    setError(null);
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setRecording(null);
    blobRef.current = null;
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });
      let stream: MediaStream = display;
      if (useMic) {
        try {
          const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
          micRef.current = mic;
          stream = new MediaStream([...display.getVideoTracks(), ...mic.getAudioTracks()]);
        } catch {
          setError("The microphone is not available. The screen is recorded without it.");
        }
      }
      const mime = pickRecorderMime();
      let recorder: MediaRecorder;
      try {
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(display);
      }
      streamRef.current = display;
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || mime || "video/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];
        stopTracks();
        recorderRef.current = null;
        if (blob.size === 0) {
          setState("idle");
          setError("No video data was recorded. Try again and record for at least one second.");
          return;
        }
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        blobRef.current = blob;
        setRecording({ url, size: blob.size, mime: type });
        setState("ready");
      };
      display.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (recorder.state !== "inactive") {
          try {
            recorder.stop();
          } catch {
            // The recorder stopped on its own.
          }
        }
      });
      recorder.start(1000);
      setSeconds(0);
      setState("recording");
    } catch (err) {
      stopTracks();
      const name = (err as Error).name;
      if (name === "NotAllowedError" || name === "AbortError") {
        setError("Screen sharing was cancelled. Click Start, then pick a screen, window or tab to share.");
      } else {
        setError((err as Error).message || "Could not start the screen recorder.");
      }
    }
  }

  function pause() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording") return;
    recorder.pause();
    setState("paused");
  }

  function resume() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "paused") return;
    recorder.resume();
    setState("recording");
  }

  function stop() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    try {
      recorder.stop();
    } catch {
      stopTracks();
      setState("idle");
    }
  }

  function download() {
    if (!blobRef.current || !recording) return;
    const extension = recording.mime.includes("mp4") ? "mp4" : "webm";
    downloadBlob(blobRef.current, `everyday-recording.${extension}`);
  }

  if (support === "checking") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
        <Spinner /> Checking screen recording support…
      </div>
    );
  }

  if (support === "none") {
    return (
      <Alert variant="warning" title="Screen recording is not available here">
        This browser cannot record the screen. Use a modern desktop browser on an https:// page or on localhost. Screen
        recording is not supported on most mobile browsers.
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <Alert variant="info">
        When you click Start, your browser asks which screen, window or tab to share. You can stop sharing from the
        browser at any time. The video is saved on your device and is never uploaded.
      </Alert>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex size-11 items-center justify-center rounded-xl",
              state === "recording" ? "bg-red-500/15 text-red-500" : "bg-accent text-accent-foreground",
            )}
          >
            {state === "recording" ? <Circle aria-hidden="true" className="size-4 animate-pulse fill-current" /> : <Video aria-hidden="true" className="size-5" />}
          </span>
          <div>
            <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight" aria-live="off">
              {formatDuration(seconds)}
            </p>
            <p className="text-xs text-muted-foreground">
              {state === "recording" ? "Recording" : state === "paused" ? "Paused" : state === "ready" ? "Recording saved" : "Ready to record"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {state === "idle" || state === "ready" ? (
            <Button onClick={start}>
              <Circle aria-hidden="true" className="fill-current" />
              {state === "ready" ? "Record again" : "Start recording"}
            </Button>
          ) : (
            <>
              {state === "paused" ? (
                <Button onClick={resume}>
                  <Play aria-hidden="true" />
                  Resume
                </Button>
              ) : (
                <Button variant="outline" onClick={pause}>
                  <Pause aria-hidden="true" />
                  Pause
                </Button>
              )}
              <Button variant="destructive" onClick={stop}>
                <Square aria-hidden="true" className="fill-current" />
                Stop
              </Button>
            </>
          )}
        </div>
      </div>

      {state === "idle" || state === "ready" ? (
        <OptionCheckbox id="recorder-mic" label="Use my microphone as well" checked={useMic} onChange={setUseMic} />
      ) : null}

      <ErrorAlert message={error} />

      {recording && state === "ready" ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">Your recording</p>
            <span className="text-xs text-muted-foreground">
              {formatDuration(seconds)} · {formatBytes(recording.size)} · {recording.mime.includes("mp4") ? "MP4" : "WebM"}
            </span>
          </div>
          <video src={recording.url} controls playsInline className="w-full rounded-lg border border-border bg-black" />
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={download}>
              <Download aria-hidden="true" />
              Download recording
            </Button>
            <Button variant="outline" onClick={start}>
              <RotateCcw aria-hidden="true" />
              Record again
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Some video editors need MP4. If your editor does not open WebM, convert the file with the Image Format Converter or
            a desktop tool.
          </p>
        </div>
      ) : null}

      {state === "idle" && !recording ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { title: "Record a tab", text: "Share one browser tab for demos and lessons." },
            { title: "Record a window", text: "Show one app on your desktop." },
            { title: "Record the screen", text: "Capture everything on your display." },
          ].map((tip) => (
            <div key={tip.title} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-medium">{tip.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tip.text}</p>
            </div>
          ))}
        </div>
      ) : null}
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Mic aria-hidden="true" className="size-3.5" />
        Audio comes from the shared tab or screen. Turn on the microphone to add your voice.
      </p>
    </div>
  );
}

// ── Text to Speech ────────────────────────────────────────────
type SpeechState = "idle" | "speaking" | "paused";

const TTS_SAMPLE =
  "Welcome to EVERYDAY. Read any text out loud, adjust the speed, and pause whenever you need. Everything runs in your browser.";

export function TextToSpeechTool() {
  const [support, setSupport] = React.useState<"checking" | "ok" | "none">("checking");
  const [text, setText] = React.useState("");
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = React.useState("");
  const [rate, setRate] = React.useState(1);
  const [pitch, setPitch] = React.useState(1);
  const [speech, setSpeech] = React.useState<SpeechState>("idle");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Feature detection must run after mount.
      setSupport("none");
      return;
    }
    setSupport("ok");
    function loadVoices() {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      setVoiceName((current) => {
        if (current && list.some((voice) => voice.name === current)) return current;
        return list.find((voice) => voice.default)?.name ?? list[0]?.name ?? "";
      });
    }
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (!text.trim()) {
      setError("Type or paste text first.");
      return;
    }
    setError(null);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find((item) => item.name === voiceName);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.onend = () => setSpeech("idle");
    utterance.onerror = (event) => {
      if (event.error !== "interrupted" && event.error !== "canceled") {
        setError(`Speech stopped: ${event.error}. Try another voice or a shorter text.`);
      }
      setSpeech("idle");
    };
    window.speechSynthesis.speak(utterance);
    setSpeech("speaking");
  }

  function pause() {
    window.speechSynthesis.pause();
    setSpeech("paused");
  }

  function resume() {
    window.speechSynthesis.resume();
    setSpeech("speaking");
  }

  function stop() {
    window.speechSynthesis.cancel();
    setSpeech("idle");
  }

  if (support === "checking") {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
        <Spinner /> Checking speech support…
      </div>
    );
  }

  if (support === "none") {
    return (
      <Alert variant="warning" title="Text to speech is not available here">
        This browser does not offer speech synthesis. Try a modern browser such as Chrome, Edge, Firefox or Safari.
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="tts-text" className="text-sm font-medium">
          Text to read aloud
        </label>
        <Textarea
          id="tts-text"
          className="min-h-44 text-base"
          placeholder={TTS_SAMPLE}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError(null);
          }}
        />
        <p className="text-xs text-muted-foreground">{text.length.toLocaleString()} characters · Your text stays in your browser.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Voice" htmlFor="tts-voice" hint={voices.length === 0 ? "No voices were found yet. Your system may still be loading them." : `${voices.length} voices available on this device.`}>
          <Select
            id="tts-voice"
            value={voiceName}
            onChange={(event) => setVoiceName(event.target.value)}
            disabled={voices.length === 0}
          >
            {voices.length === 0 ? <option value="">System default</option> : null}
            {voices.map((voice) => (
              <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                {voice.name} ({voice.lang}){voice.localService ? "" : " · online"}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={`Speed: ${rate.toFixed(2)}×`} htmlFor="tts-rate">
            <input
              id="tts-rate"
              type="range"
              min={0.5}
              max={2}
              step={0.05}
              value={rate}
              onChange={(event) => setRate(Number(event.target.value))}
              className="h-9 w-full accent-[var(--primary)]"
            />
          </Field>
          <Field label={`Pitch: ${pitch.toFixed(2)}`} htmlFor="tts-pitch">
            <input
              id="tts-pitch"
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={pitch}
              onChange={(event) => setPitch(Number(event.target.value))}
              className="h-9 w-full accent-[var(--primary)]"
            />
          </Field>
        </div>
      </div>

      <ErrorAlert message={error} />
      <div className="flex flex-wrap items-center gap-2">
        {speech === "idle" ? (
          <Button onClick={speak} disabled={!text.trim()}>
            <Volume2 aria-hidden="true" />
            Read aloud
          </Button>
        ) : speech === "speaking" ? (
          <Button variant="outline" onClick={pause}>
            <Pause aria-hidden="true" />
            Pause
          </Button>
        ) : (
          <Button onClick={resume}>
            <Play aria-hidden="true" />
            Resume
          </Button>
        )}
        <Button variant="outline" onClick={stop} disabled={speech === "idle"}>
          <Square aria-hidden="true" />
          Stop
        </Button>
        <span className="text-xs text-muted-foreground" role="status">
          {speech === "speaking" ? "Reading…" : speech === "paused" ? "Paused" : ""}
        </span>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Voices come from your operating system and browser. Some voices need an internet connection. The audio is created
        on your device and is not stored.
      </p>
    </div>
  );
}
