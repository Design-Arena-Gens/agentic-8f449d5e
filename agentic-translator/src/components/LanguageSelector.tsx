import type { LanguageOption } from "@/lib/languages";
import classNames from "classnames";

type LanguageSelectorProps = {
  label: string;
  value: string;
  options: LanguageOption[];
  allowAuto?: boolean;
  onChange: (value: string) => void;
};

export function LanguageSelector({
  label,
  value,
  options,
  allowAuto = false,
  onChange,
}: LanguageSelectorProps) {
  return (
    <label className="flex flex-col gap-2 text-sm text-[var(--muted)]">
      <span className="uppercase tracking-widest text-[0.65rem] text-[var(--accent)]">{label}</span>
      <div
        className={classNames(
          "relative flex items-center rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 py-3",
          "shadow-[0_10px_30px_-15px_rgba(8,12,40,0.8)] transition hover:border-[var(--accent)]/60 hover:shadow-neon",
        )}
      >
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none bg-transparent text-base font-medium text-white outline-none"
        >
          {allowAuto && (
            <option value="auto" className="bg-[#0a1747] text-white">
              Auto Detect
            </option>
          )}
          {options.map((language) => (
            <option
              key={language.code}
              value={language.code}
              className="bg-[#0a1747] text-white"
            >
              {language.label} · {language.nativeLabel}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--accent)]">
          ▼
        </span>
      </div>
    </label>
  );
}
