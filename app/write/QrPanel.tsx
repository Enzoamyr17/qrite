"use client";

import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import type { Fit } from "@/lib/qr";

const PNG_SIZE = 1200; // px: crisp at 6 cm and larger prints

export function QrPanel({ url, fit, locked, onBack }: { url: string; fit: Fit; locked: boolean; onBack: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const c = canvas.current!;
    QRCode.toCanvas(c, url, { errorCorrectionLevel: fit.level, margin: 4, width: PNG_SIZE }, () => {
      c.style.removeProperty("width"); // the library sets inline px sizes; CSS controls display size
      c.style.removeProperty("height");
    });
  }, [url, fit]);

  function download() {
    canvas.current!.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "qr-letter.png"; // never derived from the letter text
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: "A letter for you", url });
      else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setStatus("Couldn't share. Try downloading the image instead.");
    }
  }

  return (
    <main className="flex-1 w-full max-w-xl mx-auto flex flex-col gap-5 px-4 py-5">
      <header className="no-print flex items-center gap-1">
        <button onClick={onBack} aria-label="Back to the letter" className="size-12 flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <h1 className="m-0 text-[22px] font-semibold">Your QR code</h1>
      </header>

      <div className="print-qr self-center rounded-2xl bg-white p-5 shadow flex flex-col items-center gap-3">
        <canvas ref={canvas} role="img" aria-label="QR code holding your letter" className="size-64 [image-rendering:pixelated]" />
      </div>

      <div className="no-print flex flex-col gap-2.5">
        <button onClick={download} className="min-h-12 rounded-xl bg-accent text-white font-semibold">Download image</button>
        <div className="grid grid-cols-2 gap-2.5">
          <button onClick={share} className="min-h-12 rounded-xl bg-card font-semibold ring-1 ring-line">Share link</button>
          <button onClick={() => window.print()} className="min-h-12 rounded-xl bg-card font-semibold ring-1 ring-line">Print</button>
        </div>
        <p className="m-0 min-h-5 text-center text-sm" role="status">{status}</p>
        <p className="m-0 text-center text-xs leading-relaxed text-muted">
          {locked
            ? "Locked: send the passphrase separately, never with the code."
            : "Anyone who has this code or link can read the letter. It can't be changed or deleted once shared."}
          {" "}Print it at least 6 cm wide and test it with a phone camera before giving it away.
        </p>
      </div>
    </main>
  );
}
