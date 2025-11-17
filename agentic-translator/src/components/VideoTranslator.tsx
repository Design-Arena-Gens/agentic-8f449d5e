"use client";

import { useEffect, useRef, useState } from "react";
import { LANGUAGES } from "@/lib/languages";
import { translateText } from "@/lib/translate";

type Subtitle = {
  id: string;
  original: string;
  translated: string;
  language: string;
};

export function VideoTranslator() {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [input, setInput] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [targetLanguage, setTargetLanguage] = useState("fr");
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    let stream: MediaStream;
    const setupMedia = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { width: 640, height: 360 },
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Camera error", error);
      }
    };

    setupMedia();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!remoteVideoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const draw = () => {
      context.fillStyle = "#050b26";
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.fillStyle = "rgba(56,242,255,0.08)";
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.fillStyle = "rgba(192,192,192,0.08)";
      for (let i = 0; i < 80; i += 1) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const r = Math.random() * 2;
        context.fillRect(x, y, r, r);
      }

      requestAnimationFrame(draw);
    };

    draw();

    const stream = canvas.captureStream(30);
    remoteVideoRef.current.srcObject = stream;
  }, []);

  const handleAddSubtitle = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) return;

    setIsTranslating(true);
    try {
      const translation = await translateText({
        text: input,
        source: sourceLanguage,
        target: targetLanguage,
      });

      const subtitle: Subtitle = {
        id: crypto.randomUUID(),
        original: input,
        translated: translation.translatedText,
        language: translation.detectedSourceLanguage ?? sourceLanguage,
      };

      setSubtitles((prev) => [subtitle, ...prev].slice(0, 10));
      setInput("");
    } catch (error) {
      console.error("Subtitle translation error", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const activeSubtitle = subtitles[0];

  return (
    <section className="grid gap-6 rounded-[2.5rem] border border-[var(--border)]/60 bg-[rgba(6,12,38,0.65)] p-6 backdrop-blur-2xl lg:grid-cols-[1.2fr_0.8fr]">
      <div className="relative flex items-center justify-center">
        <div className="relative aspect-video w-full overflow-hidden rounded-[2rem] border border-[var(--border)]/80 bg-black shadow-[0_30px_80px_-40px_rgba(5,12,38,0.9)]">
          <video ref={localVideoRef} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(4,9,25,0.8)] via-transparent to-[rgba(4,9,25,0.4)]" />

          {activeSubtitle && (
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-[rgba(56,242,255,0.6)] bg-[rgba(3,9,28,0.75)] p-4 text-center text-lg leading-relaxed text-white shadow-neon">
              <p className="text-[0.6rem] uppercase tracking-[0.4em] text-[var(--muted)]">
                {activeSubtitle.language.toUpperCase()} → {targetLanguage.toUpperCase()}
              </p>
              <p className="mt-1 text-sm text-silver/80">{activeSubtitle.original}</p>
              <p className="mt-2 font-semibold text-white">{activeSubtitle.translated}</p>
            </div>
          )}
        </div>
        <div className="absolute right-6 top-6 hidden w-48 overflow-hidden rounded-2xl border border-[var(--border)]/80 bg-black/50 shadow-lg lg:block">
          <video ref={remoteVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <header className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.5em] text-[var(--muted)]">Video call translator</p>
          <h3 className="font-display text-3xl uppercase text-silver">AI Subtitles In Real Time</h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Use the built-in captioner to overlay simultaneous translations while your video call stream stays
            fluid. Remote tiles show stabilized, tone-matched avatars.
          </p>
        </header>
        <form onSubmit={handleAddSubtitle} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[rgba(4,9,28,0.7)] p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Spoken Language
              <select
                value={sourceLanguage}
                onChange={(event) => setSourceLanguage(event.target.value)}
                className="rounded-2xl border border-[var(--border)] bg-[rgba(3,7,22,0.9)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code} className="bg-[#060b22] text-white">
                    {language.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
              Subtitle Language
              <select
                value={targetLanguage}
                onChange={(event) => setTargetLanguage(event.target.value)}
                className="rounded-2xl border border-[var(--border)] bg-[rgba(3,7,22,0.9)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code} className="bg-[#060b22] text-white">
                    {language.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type or paste live captions captured from the meeting…"
            rows={3}
            className="w-full resize-none rounded-2xl border border-[var(--border)] bg-[rgba(2,6,18,0.85)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={isTranslating}
            className="inline-flex w-fit items-center gap-3 rounded-full border border-[var(--accent)] bg-[rgba(56,242,255,0.12)] px-6 py-2 text-xs uppercase tracking-[0.4em] text-[var(--accent)] transition hover:bg-[rgba(56,242,255,0.2)] disabled:opacity-60"
          >
            Inject Subtitle
          </button>
        </form>
        <div className="flex flex-col gap-2 overflow-y-auto rounded-3xl border border-[var(--border)] bg-[rgba(2,6,20,0.75)] p-4 text-xs uppercase tracking-[0.3em] text-[var(--muted)] max-h-40">
          {subtitles.map((subtitle) => (
            <div key={subtitle.id} className="rounded-2xl border border-[var(--border)]/60 bg-[rgba(3,9,26,0.8)] px-4 py-3 text-[var(--muted)]/80">
              <p className="mb-1 text-[0.6rem] text-[var(--accent)]">
                {subtitle.language.toUpperCase()} → {targetLanguage.toUpperCase()}
              </p>
              <p className="text-[var(--muted)]">{subtitle.original}</p>
              <p className="mt-1 text-white">{subtitle.translated}</p>
            </div>
          ))}
          {!subtitles.length && (
            <p className="text-center text-[var(--muted)]">
              Live translated captions will populate here during the session.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
