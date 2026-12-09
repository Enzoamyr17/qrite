"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { decodeLetter, isEncrypted, type DecodeError, type Letter } from "@/lib/letter";
import { BACKGROUNDS } from "@/lib/presets";
import { LetterCard } from "../LetterCard";

type State =
  | { kind: "loading" }
  | { kind: "letter"; letter: Letter }
  | { kind: "locked"; wrong: boolean }
  | { kind: "error"; error: Exclude<DecodeError, "needs-passphrase" | "wrong-passphrase"> | "empty" };

const ERRORS = {
  empty: { title: "No letter here", body: "This link doesn't contain a letter. Scan the QR code again, or write your own." },
  damaged: { title: "This code looks damaged", body: "Part of the letter is missing. Try scanning again in good light, holding the phone steady." },
  "too-new": { title: "Update to open this letter", body: "This letter was made with a newer version of the app. Reload the page to update, then try again." },
};

function payload() {
  return location.hash.slice(1);
}

export function Viewer() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [passphrase, setPassphrase] = useState("");

  useEffect(() => {
    const open = async () => {
      setPassphrase(""); // a new letter never inherits the previous one's passphrase
      const p = payload();
      if (!p) return setState({ kind: "error", error: "empty" });
      if (isEncrypted(p)) return setState({ kind: "locked", wrong: false });
      const r = await decodeLetter(p);
      setState(r.ok ? { kind: "letter", letter: r.letter } : { kind: "error", error: r.error === "too-new" ? "too-new" : "damaged" });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "loading" });
    const r = await decodeLetter(payload(), passphrase.trim());
    if (r.ok) setPassphrase("");
    if (r.ok) setState({ kind: "letter", letter: r.letter });
    else if (r.error === "wrong-passphrase") setState({ kind: "locked", wrong: true });
    else setState({ kind: "error", error: r.error === "too-new" ? "too-new" : "damaged" });
  }

  const background = state.kind === "letter" ? BACKGROUNDS[state.letter.bg].background : undefined;

  return (
    <main className="flex-1 flex flex-col items-center gap-6 px-4 py-8" style={{ background }}>
      <span className="rounded-full bg-white/85 px-4 py-2 text-[13px] font-semibold">A letter for you</span>

      <div className="flex-1 w-full flex flex-col items-center justify-center">
        {state.kind === "loading" && <p className="text-muted" role="status">Opening the letter…</p>}

        {state.kind === "letter" && <LetterCard letter={state.letter} />}

        {state.kind === "locked" && (
          <form onSubmit={unlock} className="w-full max-w-sm rounded-xl bg-card p-6 shadow flex flex-col gap-3">
            <h1 className="m-0 text-xl font-semibold">This letter is locked</h1>
            <p className="m-0 text-sm text-muted">The sender should have given you a passphrase separately.</p>
            <label htmlFor="pass" className="text-sm font-semibold">Passphrase</label>
            {/* type="text", not "password": a password field on a page showing user content looks like phishing to browser classifiers. */}
            <input
              id="pass"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              className="min-h-12 rounded-lg border border-line bg-white px-3 text-base"
              aria-invalid={state.wrong}
              aria-describedby={state.wrong ? "pass-err" : undefined}
            />
            {state.wrong && <p id="pass-err" className="m-0 text-sm text-accent" role="alert">That passphrase didn&apos;t open it. Check spelling and spaces.</p>}
            <button className="min-h-12 rounded-xl bg-accent text-white font-semibold">Open letter</button>
          </form>
        )}

        {state.kind === "error" && (
          <div className="w-full max-w-sm rounded-xl bg-card p-6 shadow flex flex-col gap-2" role="alert">
            <h1 className="m-0 text-xl font-semibold">{ERRORS[state.error].title}</h1>
            <p className="m-0 text-sm text-muted">{ERRORS[state.error].body}</p>
          </div>
        )}
      </div>

      <div className="w-full max-w-[34rem] flex flex-col items-center gap-3">
        <Link href="/write" className="w-full min-h-12 rounded-xl bg-accent text-white font-semibold flex items-center justify-center">
          Write one back
        </Link>
        <p className="m-0 rounded-lg bg-white/85 px-3 py-1.5 text-xs text-center">
          Written by someone else, not by this site. Anyone with this code can read it.
        </p>
      </div>
    </main>
  );
}
