"use client";

import { useEffect, useState } from "react";
import { encodeLetter, ENCRYPTION_OVERHEAD, MAX_SIG_CHARS, MAX_TEXT_CHARS, type Letter } from "@/lib/letter";
import { BACKGROUNDS, DEFAULT_STYLE, FONTS, THEMES } from "@/lib/presets";
import { fitQr, letterUrl, MAX_QR_VERSION, type Fit } from "@/lib/qr";
import { QrPanel } from "./QrPanel";

const DRAFT_KEY = "qrite-draft"; // the passphrase is never saved
const EASY_VERSION = 20;
const EMPTY: Letter = { ...DEFAULT_STYLE, text: "", sig: "" };

type Tab = "bg" | "theme" | "font";
type Made = { url: string; fit: Fit; locked: boolean };

const MIN_PASSPHRASE = 12;

// 12 chars from exactly 32 symbols (no 0/o/1/l), so `& 31` is unbiased: 60 bits.
function generatePassphrase(): string {
  const abc = "23456789abcdefghijkmnpqrstuvwxyz";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const chars = Array.from(bytes, (b) => abc[b & 31]).join("");
  return chars.match(/.{4}/g)!.join("-");
}

function loadDraft(): Letter {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (d && typeof d.text === "string" && typeof d.sig === "string" && BACKGROUNDS[d.bg] && THEMES[d.theme] && FONTS[d.font]) return d;
  } catch {}
  return EMPTY;
}

export function Composer() {
  const [letter, setLetter] = useState<Letter>(loadDraft); // client-only component (see page.tsx), so localStorage is available
  const [tab, setTab] = useState<Tab>("bg");
  const [lock, setLock] = useState(false);
  const [passphrase, setPassphrase] = useState("");
  const [fit, setFit] = useState<Fit | null | undefined>(undefined);
  const [made, setMade] = useState<Made | null>(null);
  const [busy, setBusy] = useState(false);

  // A locked letter's words are not kept in plain text on the device; only its style is saved.
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(lock ? { ...letter, text: "", sig: "" } : letter));
  }, [letter, lock]);

  // Size meter: measure the real encoded URL. Encryption adds a fixed overhead, so estimate it instead of running PBKDF2 on every keystroke.
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      const payload = await encodeLetter(letter);
      const bytes = Math.ceil((payload.length * 3) / 4) + (lock ? ENCRYPTION_OVERHEAD : 0);
      const estimate = lock ? "a".repeat(Math.ceil((bytes * 4) / 3)) : payload; // lowercase = byte mode, a conservative estimate
      if (!cancelled) setFit(fitQr(letterUrl(location.origin, estimate)));
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [letter, lock]);

  const set = (patch: Partial<Letter>) => setLetter((l) => ({ ...l, ...patch }));
  const pass = passphrase.trim();
  const canMake = letter.text.trim() !== "" && fit != null && (!lock || pass.length >= MIN_PASSPHRASE) && !busy;

  async function make() {
    setBusy(true);
    try {
      const url = letterUrl(location.origin, await encodeLetter(letter, lock ? pass : undefined));
      const real = fitQr(url);
      if (real) setMade({ url, fit: real, locked: lock });
      else setFit(null);
    } finally {
      setBusy(false);
    }
  }

  function clearDraft() {
    if (!confirm("Clear this draft? This can't be undone.")) return;
    setLetter(EMPTY);
    setPassphrase("");
    setLock(false);
  }

  if (made) return <QrPanel url={made.url} fit={made.fit} locked={made.locked} onBack={() => setMade(null)} />;

  const theme = THEMES[letter.theme];
  const font = FONTS[letter.font];
  const meter =
    fit === undefined
      ? { label: "Measuring…", tone: "bg-line", width: 0 }
      : fit === null
        ? { label: "Too long to scan on a small print. Shorten it a little.", tone: "bg-accent", width: 100 }
        : fit.version <= EASY_VERSION
          ? { label: "Scans easily", tone: "bg-[#4d7340]", width: (fit.version / MAX_QR_VERSION) * 100 }
          : { label: "Getting dense, still scans", tone: "bg-[#b07a12]", width: (fit.version / MAX_QR_VERSION) * 100 };

  return (
    <main className="flex-1 w-full max-w-xl mx-auto flex flex-col gap-4 px-4 py-5">
      <header className="flex items-center justify-between gap-3">
        <h1 className="m-0 text-[22px] font-semibold">New letter</h1>
        <button onClick={clearDraft} className="min-h-11 px-2 text-[13px] text-muted underline">
          Clear draft
        </button>
      </header>
      <p className="m-0 -mt-3 text-[13px] text-muted">Your draft is saved in this browser only.</p>

      <div className="rounded-lg p-4" style={{ background: BACKGROUNDS[letter.bg].background }}>
        <div className="rounded-md p-5 flex flex-col gap-3 shadow" style={{ background: theme.paper, color: theme.ink, borderTop: `6px solid ${theme.accent}` }}>
          <label htmlFor="text" className="sr-only">Letter</label>
          <textarea
            id="text"
            value={letter.text}
            onChange={(e) => set({ text: e.target.value })}
            maxLength={MAX_TEXT_CHARS}
            rows={9}
            placeholder="Dear…"
            className="w-full resize-y bg-transparent outline-none placeholder:opacity-50"
            style={{ fontFamily: font.body, fontSize: font.bodySize, lineHeight: 1.45, color: theme.ink }}
          />
          <div className="flex items-baseline justify-end gap-2" style={{ fontFamily: font.sig, fontSize: font.sigSize, fontStyle: font.sigStyle, fontWeight: font.sigWeight, color: theme.accent }}>
            <span aria-hidden="true">—</span>
            <label htmlFor="sig" className="sr-only">Signature</label>
            <input
              id="sig"
              value={letter.sig}
              onChange={(e) => set({ sig: e.target.value })}
              maxLength={MAX_SIG_CHARS}
              placeholder="your name"
              className="min-w-0 flex-1 max-w-72 bg-transparent text-right outline-none border-b border-dashed border-current placeholder:opacity-50"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 text-[13px] text-muted" aria-live="polite">
        <span className="relative h-1.5 w-16 shrink-0 rounded-full bg-line overflow-hidden">
          <span className={`absolute inset-y-0 left-0 ${meter.tone}`} style={{ width: `${meter.width}%` }} />
        </span>
        <span>{meter.label}</span>
      </div>

      <section className="rounded-xl bg-card p-4 shadow-sm flex flex-col gap-3">
        <div role="tablist" className="flex border-b border-line">
          {(["bg", "theme", "font"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`flex-1 min-h-11 text-[15px] font-semibold border-b-[3px] ${tab === t ? "border-accent text-ink" : "border-transparent text-muted"}`}
            >
              {{ bg: "Background", theme: "Theme", font: "Font" }[t]}
            </button>
          ))}
        </div>

        {tab === "bg" && (
          <div className="grid grid-cols-4 gap-3">
            {Object.entries(BACKGROUNDS).map(([id, b]) => (
              <button
                key={id}
                aria-label={b.name}
                aria-pressed={letter.bg === +id}
                onClick={() => set({ bg: +id })}
                className={`h-16 rounded-lg ring-1 ring-black/10 ${letter.bg === +id ? "outline-[3px] outline-accent outline-offset-2" : ""}`}
                style={{ background: b.background }}
              />
            ))}
          </div>
        )}

        {tab === "theme" && (
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(THEMES).map(([id, t]) => (
              <button
                key={id}
                aria-pressed={letter.theme === +id}
                onClick={() => set({ theme: +id })}
                className={`min-h-16 rounded-lg px-2 text-[13px] font-semibold ring-1 ring-black/10 ${letter.theme === +id ? "outline-[3px] outline-accent outline-offset-2" : ""}`}
                style={{ background: t.paper, color: t.ink, borderTop: `5px solid ${t.accent}` }}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}

        {tab === "font" && (
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(FONTS).map(([id, f]) => (
              <button
                key={id}
                aria-pressed={letter.font === +id}
                onClick={() => set({ font: +id })}
                className={`min-h-16 rounded-lg bg-white px-3 py-2 text-left ring-1 ring-black/10 ${letter.font === +id ? "outline-[3px] outline-accent outline-offset-2" : ""}`}
              >
                <span className="block text-[18px] leading-tight" style={{ fontFamily: f.body }}>Dear Maya,</span>
                <span className="block text-[12px] text-muted">{f.name}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl bg-card p-4 shadow-sm flex flex-col gap-3">
        <label className="flex items-center gap-3 min-h-11 font-semibold">
          <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} className="size-5 accent-accent" />
          Lock with a passphrase
        </label>
        {lock && (
          <>
            <p className="m-0 text-[13px] text-muted">
              Only people with the passphrase can read it. Send the passphrase separately, not with the code. Short or common passphrases can be guessed, so use Generate if you can. While locked, the words aren&apos;t saved on this device.
            </p>
            <div className="flex gap-2">
              <label htmlFor="pass" className="sr-only">Passphrase</label>
              <input
                id="pass"
                type="text"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder={`at least ${MIN_PASSPHRASE} characters`}
                className="min-h-12 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 font-mono text-base"
              />
              <button onClick={() => setPassphrase(generatePassphrase())} className="min-h-12 rounded-lg px-4 font-semibold ring-1 ring-line bg-white">
                Generate
              </button>
            </div>
          </>
        )}
      </section>

      <button
        onClick={make}
        disabled={!canMake}
        className="min-h-12 rounded-xl bg-accent text-white font-semibold disabled:opacity-40"
      >
        {busy ? "Making…" : "Make QR code"}
      </button>
      <p className="m-0 text-center text-xs text-muted">Anyone who has the code or link can read an unlocked letter. Nothing is uploaded.</p>
    </main>
  );
}
