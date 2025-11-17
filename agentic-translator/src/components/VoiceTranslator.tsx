"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE, LANGUAGES } from "@/lib/languages";
import { analyzeVoiceSample, speakWithProfile, type VoiceProfile } from "@/lib/voice-clone";
import { analyzeEmotion } from "@/lib/emotion";
import type { TranslationRecord } from "@/types/translation";
import { translateText } from "@/lib/translate";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { LanguageSelector } from "./LanguageSelector";
import { TranslationHistory } from "./TranslationHistory";

type ActiveTranslation = {
  originalText: string;
  translatedText: string;
  detectedLanguage: string;
};

export function VoiceTranslator() {
  const [sourceLanguage, setSourceLanguage] = useState(DEFAULT_SOURCE_LANGUAGE);
  const [targetLanguage, setTargetLanguage] = useState(DEFAULT_TARGET_LANGUAGE);
  const [history, setHistory] = useState<TranslationRecord[]>([]);
  const [activeTranslation, setActiveTranslation] = useState<ActiveTranslation | null>(null);
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const handleTranslate = useCallback(
    async (text: string) => {
      const trimmedText = text.trim();
      if (!trimmedText) return;

      try {
        setIsBusy(true);
        const response = await translateText({
          text: trimmedText,
          source: sourceLanguage,
          target: targetLanguage,
        });

        const emotion = analyzeEmotion(trimmedText);
        const record: TranslationRecord = {
          id: crypto.randomUUID(),
          timestamp: Date.now(),
          sourceLanguage: response.detectedSourceLanguage ?? sourceLanguage,
          targetLanguage,
          originalText: trimmedText,
          translatedText: response.translatedText,
          emotion,
        };

        setHistory((prev) => [record, ...prev].slice(0, 40));
        setActiveTranslation({
          originalText: trimmedText,
          translatedText: response.translatedText,
          detectedLanguage: response.detectedSourceLanguage ?? sourceLanguage,
        });

        speakWithProfile(response.translatedText, targetLanguage, voiceProfile ?? undefined);
      } catch (err) {
        console.error(err);
      } finally {
        setIsBusy(false);
      }
    },
    [sourceLanguage, targetLanguage, voiceProfile],
  );

  const { transcript, isRecording, error, start, stop } = useSpeechRecognition(handleTranslate);

  const languagesWithoutTarget = useMemo(
    () => LANGUAGES.filter((language) => language.code !== targetLanguage),
    [targetLanguage],
  );

  const handleStartCapture = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const profile = await analyzeVoiceSample(stream);
      setVoiceProfile(profile);
      start(sourceLanguage);
    } catch (err) {
      console.error(err);
    }
  }, [sourceLanguage, start]);

  const handleStopCapture = useCallback(() => {
    stop();
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
  }, [stop]);

  const handleManualSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await handleTranslate(manualInput);
    setManualInput("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative flex min-h-[26rem] flex-col gap-6 rounded-[2.5rem] border border-[var(--border)]/60 bg-[rgba(8,14,46,0.85)] p-8 shadow-[0_20px_60px_-35px_rgba(12,18,52,0.85)] backdrop-blur-xl">
        <header className="flex flex-col gap-4">
          <p className="text-sm uppercase tracking-[0.6em] text-[var(--muted)]">Universal talking AI</p>
          <h2 className="font-display text-5xl uppercase text-silver">
            One Voice, <span className="text-[var(--accent)]">All Languages</span>
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Real-time speech recognition, neural translation, and adaptive voice cloning fuse to make your voice
            echo naturally in any language. Share the same tone, inflection, and emotion everywhere.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          <LanguageSelector
            label="Source Language"
            value={sourceLanguage}
            onChange={setSourceLanguage}
            options={languagesWithoutTarget}
            allowAuto
          />
          <LanguageSelector
            label="Target Language"
            value={targetLanguage}
            onChange={setTargetLanguage}
            options={LANGUAGES}
          />
        </div>

        <div className="grid gap-4">
          <div className="rounded-3xl border border-[var(--border)] bg-[rgba(8,16,44,0.6)] p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-[var(--muted)]">Live Transcript</p>
                <p className="mt-2 text-base leading-relaxed text-white">
                  {transcript || (isRecording ? "Listening…" : "Tap record to begin speaking.")}
                </p>
              </div>
              <button
                type="button"
                onClick={isRecording ? handleStopCapture : handleStartCapture}
                className="h-16 w-16 rounded-full border-2 border-[var(--accent)]/80 bg-[rgba(56,242,255,0.12)] text-xs uppercase tracking-[0.4em] text-[var(--accent)] transition hover:border-[var(--accent)] hover:bg-[rgba(56,242,255,0.2)]"
              >
                {isRecording ? "Stop" : "Record"}
              </button>
            </div>
            {error && <p className="mt-3 text-xs text-red-400">Mic error: {error}</p>}
          </div>

          <form onSubmit={handleManualSubmit} className="grid gap-3 rounded-3xl border border-[var(--border)] bg-[rgba(8,16,44,0.6)] p-5">
            <label htmlFor="manualInput" className="text-xs uppercase tracking-[0.4em] text-[var(--muted)]">
              Manual Text Input
            </label>
            <textarea
              id="manualInput"
              value={manualInput}
              onChange={(event) => setManualInput(event.target.value)}
              placeholder="Type a phrase to translate instantly…"
              rows={3}
              className="resize-none rounded-2xl border border-[var(--border)] bg-[rgba(4,12,38,0.7)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              disabled={!manualInput.trim() || isBusy}
              className="inline-flex w-fit items-center gap-3 rounded-full border border-transparent bg-[var(--accent)] px-6 py-2 text-xs uppercase tracking-[0.4em] text-[var(--background)] transition hover:shadow-neon disabled:opacity-50"
            >
              Translate Now
            </button>
          </form>
        </div>

        {activeTranslation && (
          <div className="grid gap-3 rounded-[2rem] border border-[var(--accent)]/40 bg-[rgba(10,18,52,0.8)] p-6 shadow-neon">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.4em] text-[var(--muted)]">
              <span>Detected · {activeTranslation.detectedLanguage?.toUpperCase()}</span>
              <span>→ {targetLanguage.toUpperCase()}</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.4em] text-[var(--muted)]/70">Original</p>
                <p className="mt-2 text-sm leading-relaxed text-silver">{activeTranslation.originalText}</p>
              </div>
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.4em] text-[var(--muted)]/70">Translated</p>
                <p className="mt-2 text-lg leading-relaxed text-white">{activeTranslation.translatedText}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  speakWithProfile(
                    activeTranslation.translatedText,
                    targetLanguage,
                    voiceProfile ?? undefined,
                  )
                }
                className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/60 px-5 py-2 text-xs uppercase tracking-[0.4em] text-[var(--accent)] transition hover:border-[var(--accent)] hover:shadow-neon"
              >
                Replay Voice Clone
              </button>
              {voiceProfile && (
                <p className="text-[0.65rem] uppercase tracking-[0.4em] text-[var(--muted)]">
                  Pitch {voiceProfile.pitch.toFixed(0)}Hz • Rate {voiceProfile.rate.toFixed(2)}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      <aside className="flex min-h-[26rem] flex-col gap-4 rounded-[2.5rem] border border-[var(--border)]/50 bg-[rgba(5,12,40,0.88)] p-6 shadow-[0_20px_65px_-40px_rgba(8,18,52,0.9)] backdrop-blur-3xl">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl uppercase text-silver">Translation History</h3>
          <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[0.6rem] uppercase tracking-[0.4em] text-[var(--muted)]">
            Live
          </span>
        </div>
        <TranslationHistory records={history} />
      </aside>
    </div>
  );
}
