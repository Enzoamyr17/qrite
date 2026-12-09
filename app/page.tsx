import Link from "next/link";
import { BACKGROUNDS } from "@/lib/presets";
import { LetterCard } from "./LetterCard";

const display = "font-[family-name:var(--font-playfair)] font-semibold tracking-[-0.01em] m-0";
const cta = "inline-flex items-center justify-center min-h-13 px-7 rounded-xl text-[17px] font-semibold";

const sample = { bg: 10, theme: 4, font: 1, sig: "your friend" };
const looks = [
  { bg: 2, theme: 1, name: "Lined notebook", note: "Classic and calm" },
  { bg: 4, theme: 6, name: "Kraft", note: "Warm and handmade" },
  { bg: 10, theme: 4, name: "Pink blossom", note: "Soft and floral" },
  { bg: 7, theme: 2, name: "Midnight stars", note: "Quiet and dark" },
];
const steps = [
  ["Write it", "Type your letter and sign it. There's room for about 200 words, enough for a heartfelt note."],
  ["Make it yours", "Choose a background, a color theme and a font so the letter looks like you meant it."],
  ["Share the code", "Download the QR code, print it, tuck it in a gift or send the link. Scanning opens the letter."],
];
const facts = [
  ["No account", "Start writing right away. We never ask who you are."],
  ["Nothing stored on a server", "The words travel inside the QR code and are read in the browser of whoever scans it."],
  ["Public unless locked", "Anyone with the code can read it. Add a passphrase if only one person should."],
];

export default function Home() {
  return (
    <main>
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8 py-6 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5 text-xl font-semibold">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#b4472f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
          QR Letter
        </span>
        <Link href="/write" className="inline-flex items-center min-h-11 px-5 rounded-xl text-[15px] font-semibold ring-[1.5px] ring-ink">Write a letter</Link>
      </div>

      <section className="mx-auto max-w-[1120px] px-5 sm:px-8 pt-8 pb-16 sm:pb-22 flex flex-wrap items-center gap-14">
        <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-6">
          <h1 className={`${display} text-[40px] sm:text-[64px] leading-[1.08]`}>Write a letter.<br />Hand over a code.</h1>
          <p className="m-0 text-[17px] sm:text-xl leading-relaxed text-[#4a463f] max-w-[520px]">
            Pick a background, write a short letter, and get a QR code that holds the whole thing. Whoever scans it reads it. No account, nothing saved on a server.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/write" className={`${cta} bg-accent text-white w-full sm:w-auto`}>Write your own letter</Link>
            <a href="#how" className={`${cta} ring-[1.5px] ring-[#bdb7aa] w-full sm:w-auto`}>See how it works</a>
          </div>
        </div>
        <div className="flex-[1_1_420px] min-w-0 flex justify-center">
          <div className="rotate-[-3deg] rounded-xl p-6 w-full max-w-sm" style={{ background: BACKGROUNDS[sample.bg].background }}>
            <LetterCard letter={{ ...sample, text: "Dear Maya, I wanted to write something that wasn't a text message. This year you showed up for me more times than I can count." }} />
          </div>
        </div>
      </section>

      <section id="how" className="bg-[#efe9dd]">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8 py-14 sm:py-22 flex flex-col gap-10">
          <div className="flex flex-col gap-2.5">
            <h2 className={`${display} text-[32px] sm:text-[44px] leading-[1.15]`}>Three steps, no sign-up</h2>
            <p className="m-0 text-lg text-[#4a463f]">Everything happens on your phone or laptop.</p>
          </div>
          <ol className="m-0 p-0 list-none flex flex-wrap gap-6">
            {steps.map(([title, body], i) => (
              <li key={title} className="flex-[1_1_280px] min-w-0 flex flex-col gap-3.5 p-7 rounded-2xl bg-card ring-1 ring-[#e2dccf]">
                <span className="size-11 rounded-full bg-accent text-white flex items-center justify-center text-lg font-semibold" aria-hidden="true">{i + 1}</span>
                <h3 className={`${display} text-[22px] sm:text-2xl`}>{title}</h3>
                <p className="m-0 leading-relaxed text-[#4a463f]">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 sm:px-8 py-14 sm:py-22 flex flex-col gap-10">
        <div className="flex flex-col gap-2.5">
          <h2 className={`${display} text-[32px] sm:text-[44px] leading-[1.15]`}>Pick a look</h2>
          <p className="m-0 text-lg text-[#4a463f]">12 backgrounds, 6 color themes and 6 fonts, from lined notebook paper to floral patterns.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {looks.map((l) => (
            <figure key={l.name} className="m-0 flex flex-col gap-3">
              <div className="rounded-lg p-4 h-48 flex items-center" style={{ background: BACKGROUNDS[l.bg].background }}>
                <LetterCard letter={{ bg: l.bg, theme: l.theme, font: 1, text: "Dear Maya, thank you for a year of good company.", sig: "your friend" }} />
              </div>
              <figcaption><span className="block font-semibold">{l.name}</span><span className="text-sm text-muted">{l.note}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-[#efe9dd]">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8 py-14 sm:py-22 flex flex-wrap gap-14">
          <div className="flex-[1_1_360px] min-w-0 flex flex-col gap-4">
            <h2 className={`${display} text-[32px] sm:text-[44px] leading-[1.15]`}>The letter lives inside the code</h2>
            <p className="m-0 text-lg leading-relaxed text-[#4a463f]">There is no database behind it, so there is nothing to sign up for. That also means a letter can&apos;t be edited or deleted once it&apos;s shared.</p>
          </div>
          <ul className="flex-[1_1_360px] min-w-0 m-0 p-0 list-none flex flex-col gap-6">
            {facts.map(([title, body]) => (
              <li key={title} className="flex gap-3.5">
                <svg className="shrink-0 mt-0.5" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4d7340" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></svg>
                <div><div className="text-lg font-semibold">{title}</div><div className="leading-relaxed text-[#4a463f]">{body}</div></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-ink">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-8 py-14 sm:py-22 flex flex-col items-center gap-6 text-center">
          <h2 className={`${display} text-[32px] sm:text-5xl leading-[1.15] text-ground`}>Someone is waiting for a real letter</h2>
          <p className="m-0 text-lg text-[#d9d3c6]">It takes a few minutes and costs nothing.</p>
          <Link href="/write" className={`${cta} bg-ground text-ink`}>Write your own letter</Link>
        </div>
      </section>
    </main>
  );
}
