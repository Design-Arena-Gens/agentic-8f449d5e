"use client";

import { useEffect, useRef, useState } from "react";

type GestureRecognizerType = typeof import("@mediapipe/tasks-vision").GestureRecognizer;
type GestureRecognizer = Awaited<ReturnType<GestureRecognizerType["createFromOptions"]>>;

const gestureDictionary: Record<string, string> = {
  Closed_Fist: "Stop",
  Open_Palm: "Hello",
  Pointing_Up: "Important",
  Victory: "Good job",
  Thumbs_Up: "Approved",
  ILoveYou: "I love you",
};

export function SignLanguageTranslator() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const [status, setStatus] = useState("Calibrating…");
  const [detectedGesture, setDetectedGesture] = useState<string | null>(null);
  const [translated, setTranslated] = useState<string | null>(null);

  useEffect(() => {
    let animationFrame: number;
    let stream: MediaStream;

    const init = async () => {
      if (typeof window === "undefined") return;

      try {
        const visionModule = await import("@mediapipe/tasks-vision");
        const { FilesetResolver, GestureRecognizer } = visionModule;

        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm",
        );

        recognizerRef.current = await GestureRecognizer.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
          },
          runningMode: "VIDEO",
        });

        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 360 },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setStatus("Live");

          if (canvasRef.current && videoRef.current) {
            canvasRef.current.width = videoRef.current.videoWidth || 480;
            canvasRef.current.height = videoRef.current.videoHeight || 360;
          }
        }

        const render = async () => {
          if (!videoRef.current || !recognizerRef.current) {
            animationFrame = requestAnimationFrame(render);
            return;
          }

          const results = await recognizerRef.current.recognizeForVideo(
            videoRef.current,
            performance.now(),
          );

          if (canvasRef.current && videoRef.current) {
            const ctx = canvasRef.current.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
              ctx.strokeStyle = "rgba(56,242,255,0.8)";
              ctx.lineWidth = 2;

              results.landmarks?.forEach((landmarkList) => {
                landmarkList.forEach((landmark) => {
                  const x = landmark.x * canvasRef.current!.width;
                  const y = landmark.y * canvasRef.current!.height;
                  ctx.beginPath();
                  ctx.arc(x, y, 4, 0, 2 * Math.PI);
                  ctx.stroke();
                });
              });
            }
          }

          const topGesture = results.gestures?.[0]?.[0];
          if (topGesture && topGesture.score > 0.6) {
            const gestureName = topGesture.categoryName;
            const translation = gestureDictionary[gestureName];
            setDetectedGesture(gestureName);
            setTranslated(
              translation ?? "Gesture detected · expand dictionary for enriched translations.",
            );
          }

          animationFrame = requestAnimationFrame(render);
        };

        animationFrame = requestAnimationFrame(render);
      } catch (error) {
        console.error("Sign recognition error", error);
        setStatus("Unavailable");
      }
    };

    init();

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      stream?.getTracks().forEach((track) => track.stop());
      recognizerRef.current?.close();
      recognizerRef.current = null;
    };
  }, []);

  return (
    <section className="grid gap-6 rounded-[2.5rem] border border-[var(--border)]/60 bg-[rgba(4,10,30,0.75)] p-6 backdrop-blur-2xl lg:grid-cols-[1.1fr_0.9fr]">
      <div className="relative overflow-hidden rounded-[2rem] border border-[var(--border)]/80 bg-black shadow-[0_20px_70px_-40px_rgba(4,10,30,0.9)]">
        <video ref={videoRef} className="h-full w-full object-cover" autoPlay playsInline muted />
        <canvas
          ref={canvasRef}
          width={480}
          height={360}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute left-6 top-6 rounded-full border border-[var(--accent)]/60 bg-[rgba(3,8,22,0.7)] px-4 py-2 text-xs uppercase tracking-[0.4em] text-[var(--accent)]">
          {status}
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <header className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.5em] text-[var(--muted)]">
            Sign language translator
          </p>
          <h3 className="font-display text-3xl uppercase text-silver">Gesture To Speech Bridge</h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Neural hand-gesture recognition detects common ASL cues, instantly pairing them with translated voice
            prompts so deaf and hearing communities can interact fluidly.
          </p>
        </header>
        <div className="rounded-3xl border border-[var(--border)] bg-[rgba(3,8,24,0.75)] p-5">
          <p className="text-[0.7rem] uppercase tracking-[0.4em] text-[var(--muted)]">Detected gesture</p>
          <p className="mt-2 text-lg text-white">
            {detectedGesture ?? "Hold a sign in frame to detect"}
          </p>
          {translated && (
            <p className="mt-4 text-sm text-[var(--muted)]/90">
              Translation: <span className="text-white">{translated}</span>
            </p>
          )}
        </div>
        <div className="rounded-3xl border border-dashed border-[var(--accent)]/40 bg-[rgba(3,8,24,0.5)] p-5 text-xs uppercase tracking-[0.35em] text-[var(--muted)]">
          <p>Integrates with AR glasses for in-field overlays and auto-synced avatar lip animation.</p>
          <p className="mt-2 text-[var(--accent)]">
            Coming soon: Custom sign training, bilingual caption streams, and tactile feedback gloves.
          </p>
        </div>
      </div>
    </section>
  );
}
