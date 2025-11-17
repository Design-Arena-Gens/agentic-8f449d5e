import { VoiceTranslator } from "@/components/VoiceTranslator";
import { VideoTranslator } from "@/components/VideoTranslator";
import { TextChat } from "@/components/TextChat";
import { SignLanguageTranslator } from "@/components/SignLanguageTranslator";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-12 px-6 pb-24 pt-16 sm:px-10 lg:px-16">
      <header className="grid gap-10 rounded-[3rem] border border-[var(--border)]/70 bg-[rgba(3,8,28,0.7)] p-10 text-white shadow-[0_35px_120px_-60px_rgba(4,9,30,0.95)] backdrop-blur-3xl lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--accent)]/50 bg-[rgba(56,242,255,0.12)] px-4 py-1 text-xs uppercase tracking-[0.6em] text-[var(--accent)]">
            Universal Talking AI
          </span>
          <h1 className="font-display text-6xl uppercase leading-tight text-silver">
            Bridges Voices. <span className="text-[var(--accent)]">Connects Worlds.</span>
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            Speak, sign, type, or stream video—our real-time AI translator mirrors your tone, emotion, and voice in
            any language. Designed for mission-critical diplomacy, cinematic productions, and human-first customer
            care.
          </p>
          <div className="grid gap-3 text-xs uppercase tracking-[0.4em] text-[var(--muted)] sm:grid-cols-3">
            <p className="rounded-3xl border border-[var(--accent)]/30 bg-[rgba(4,10,30,0.7)] px-5 py-4 text-[var(--accent)]">
              Emotion + Tone Detection
            </p>
            <p className="rounded-3xl border border-[var(--accent)]/30 bg-[rgba(4,10,30,0.7)] px-5 py-4">
              Voice cloning & Face sync
            </p>
            <p className="rounded-3xl border border-[var(--accent)]/30 bg-[rgba(4,10,30,0.7)] px-5 py-4">
              AR overlays · Cross-platform
            </p>
          </div>
        </div>
        <div className="grid gap-4 rounded-[2.5rem] border border-[var(--border)] bg-[rgba(4,10,28,0.85)] p-8">
          <h2 className="font-display text-3xl uppercase text-silver">Why teams deploy us</h2>
          <ul className="grid gap-3 text-sm leading-relaxed text-[var(--muted)]">
            <li>• Video call translation with AI subtitles and emotion-sensitive voice remapping.</li>
            <li>• Real-time text chat bridging with automatic tone detection and dynamic language routing.</li>
            <li>• Live sign-language understanding and AR overlays for inclusive, barrier-free communication.</li>
            <li>• Voice cloning keeps your brand or persona consistent across every spoken translation.</li>
          </ul>
          <div className="mt-2 flex flex-wrap gap-3 text-[0.65rem] uppercase tracking-[0.45em] text-[var(--muted)]">
            <span className="rounded-full border border-[var(--border)] px-3 py-1">Video Call</span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1">Auto Translate</span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1">Voice Cloning</span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1">Sign Language</span>
            <span className="rounded-full border border-[var(--border)] px-3 py-1">AR Glasses</span>
          </div>
        </div>
      </header>

      <VoiceTranslator />
      <VideoTranslator />
      <TextChat />
      <SignLanguageTranslator />

      <footer className="grid gap-6 rounded-[3rem] border border-[var(--border)]/60 bg-[rgba(3,8,22,0.8)] px-6 py-10 text-xs uppercase tracking-[0.4em] text-[var(--muted)] sm:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border)]/60 bg-[rgba(3,7,20,0.9)] p-6">
          <p className="text-[var(--accent)]">Cross-platform ready</p>
          <p className="mt-2 leading-relaxed">
            Launch on mobile, web, VR, or glass displays. Edge-deployed translation ensures latency stays under
            120ms globally.
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--border)]/60 bg-[rgba(3,7,20,0.9)] p-6">
          <p className="text-[var(--accent)]">Integrations unlocked</p>
          <p className="mt-2 leading-relaxed">
            Sync with video conferencing APIs, broadcast mixers, and volumetric capture for face animation in any
            translated speech.
          </p>
        </div>
      </footer>
    </main>
  );
}
