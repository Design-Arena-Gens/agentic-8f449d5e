"use client";

import { useState } from "react";
import { LANGUAGES } from "@/lib/languages";
import { translateText } from "@/lib/translate";
import { analyzeEmotion } from "@/lib/emotion";

type ChatMessage = {
  id: string;
  role: "you" | "ai";
  original: string;
  translated: string;
  language: string;
  emotion: string;
};

export function TextChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("en");
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [isBusy, setIsBusy] = useState(false);

  const handleSend = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setIsBusy(true);
    try {
      const youTranslation = autoTranslate
        ? await translateText({ text: trimmed, source: sourceLanguage, target: targetLanguage })
        : { translatedText: trimmed, detectedSourceLanguage: sourceLanguage };

      const emotion = analyzeEmotion(trimmed);

      const youMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "you",
        original: trimmed,
        translated: youTranslation.translatedText,
        language: youTranslation.detectedSourceLanguage ?? sourceLanguage,
        emotion: emotion.label,
      };

      const aiResponseTranslation = await translateText({
        text: `I hear you saying: ${youTranslation.translatedText}. I am responding with empathy.`,
        source: "en",
        target: sourceLanguage,
      });

      const aiMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "ai",
        original: aiResponseTranslation.translatedText,
        translated: youTranslation.translatedText,
        language: targetLanguage,
        emotion: "Supportive",
      };

      setMessages((prev) => [youMessage, aiMessage, ...prev]);
      setInput("");
    } catch (error) {
      console.error("Chat translation error", error);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-[2.5rem] border border-[var(--border)]/60 bg-[rgba(7,12,38,0.7)] p-6 backdrop-blur-2xl">
      <header className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.5em] text-[var(--muted)]">Polyglot text chat</p>
        <h3 className="font-display text-3xl uppercase text-silver">Translate As You Type</h3>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Auto-translate and emotionally tag every message mid-conversation. Perfect for cross-lingual meetings,
          support channels, or rapid collaboration.
        </p>
      </header>

      <form onSubmit={handleSend} className="grid gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Your Language
            <select
              value={sourceLanguage}
              onChange={(event) => setSourceLanguage(event.target.value)}
              className="rounded-2xl border border-[var(--border)] bg-[rgba(6,14,40,0.8)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
            >
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code} className="bg-[#070b29] text-white">
                  {language.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Partner Language
            <select
              value={targetLanguage}
              onChange={(event) => setTargetLanguage(event.target.value)}
              className="rounded-2xl border border-[var(--border)] bg-[rgba(6,14,40,0.8)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
            >
              {LANGUAGES.map((language) => (
                <option key={language.code} value={language.code} className="bg-[#070b29] text-white">
                  {language.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
          <input
            type="checkbox"
            checked={autoTranslate}
            onChange={(event) => setAutoTranslate(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          Auto translate as you send
        </label>

        <div className="rounded-3xl border border-[var(--border)] bg-[rgba(5,12,38,0.6)] p-5">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type your message…"
            rows={3}
            className="w-full resize-none rounded-2xl border border-[var(--border)] bg-[rgba(4,10,32,0.8)] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]"
          />
          <div className="mt-4 flex justify-between text-xs uppercase tracking-[0.3em]">
            <span className="text-[var(--muted)]">{input.length} chars</span>
            <button
              type="submit"
              disabled={isBusy}
              className="rounded-full border border-[var(--accent)] bg-[rgba(56,242,255,0.15)] px-5 py-2 text-[var(--accent)] transition hover:bg-[rgba(56,242,255,0.25)] disabled:opacity-60"
            >
              Send & Translate
            </button>
          </div>
        </div>
      </form>

      <div className="flex max-h-[22rem] flex-col gap-3 overflow-y-auto pr-2">
        {messages.map((message) => (
          <article
            key={message.id}
            className="rounded-3xl border border-[var(--border)] bg-[rgba(8,16,42,0.65)] p-4 text-sm leading-relaxed text-white"
          >
            <header className="mb-2 flex items-center justify-between text-[0.6rem] uppercase tracking-[0.4em] text-[var(--muted)]">
              <span>{message.role === "you" ? "You" : "AI Bridge"}</span>
              <span>
                {message.language.toUpperCase()} · {message.emotion}
              </span>
            </header>
            <p className="text-[var(--muted)]">{message.original}</p>
            <p className="mt-2 text-white/90">
              <span className="text-[0.6rem] uppercase tracking-[0.4em] text-[var(--accent)]">Translated · </span>
              {message.translated}
            </p>
          </article>
        ))}
        {!messages.length && (
          <div className="rounded-3xl border border-dashed border-[var(--border)]/70 bg-[rgba(4,10,28,0.5)] p-6 text-center text-sm text-[var(--muted)]">
            Your multilingual chat history will flow here. The AI assistant ensures both parties stay in sync.
          </div>
        )}
      </div>
    </section>
  );
}
