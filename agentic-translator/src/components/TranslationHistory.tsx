import type { TranslationRecord } from "@/types/translation";
import { format } from "date-fns";
import classNames from "classnames";

const emotionColorMap: Record<string, string> = {
  Positive: "text-emerald-300",
  Negative: "text-red-400",
  Neutral: "text-slate-300",
  Excited: "text-yellow-300",
  Calm: "text-sky-300",
};

type TranslationHistoryProps = {
  records: TranslationRecord[];
};

export function TranslationHistory({ records }: TranslationHistoryProps) {
  if (!records.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-10 text-center text-[var(--muted)]">
        <div className="text-4xl">🪐</div>
        <p className="max-w-sm text-sm leading-relaxed">
          Every conversation you translate will appear here with emotional tone, detected language, and a
          playable voice clone.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex h-full flex-col gap-4 overflow-y-auto pr-2">
      {records.map((record) => (
        <li
          key={record.id}
          className="group rounded-3xl border border-transparent bg-[rgba(12,22,62,0.6)] px-5 py-4 transition hover:border-[var(--accent)]/60 hover:shadow-neon"
        >
          <div className="flex items-baseline justify-between gap-3 text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            <span>
              {record.sourceLanguage.toUpperCase()} → {record.targetLanguage.toUpperCase()}
            </span>
            <time dateTime={new Date(record.timestamp).toISOString()}>
              {format(record.timestamp, "HH:mm:ss")}
            </time>
          </div>

          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.3em] text-[var(--muted)]/70">Original</p>
              <p className="mt-2 text-sm leading-relaxed text-silver">{record.originalText}</p>
            </div>
            <div>
              <p className="text-[0.7rem] uppercase tracking-[0.3em] text-[var(--muted)]/70">Translated</p>
              <p className="mt-2 text-sm leading-relaxed text-white">{record.translatedText}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-[0.7rem] uppercase tracking-[0.25em]">
            <span className={classNames("rounded-full border border-[var(--border)] px-3 py-1", emotionColorMap[record.emotion.label] ?? "text-slate-300")}>
              {record.emotion.label}
            </span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[var(--muted)]">
              Tone score {record.emotion.comparative.toFixed(2)}
            </span>
            {record.emotion.keywords.length > 0 && (
              <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[var(--muted)]">
                Keywords: {record.emotion.keywords.join(", ")}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
