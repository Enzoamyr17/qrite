import type { Letter } from "@/lib/letter";
import { FONTS, THEMES } from "@/lib/presets";

// Letter text is untrusted. It is only ever rendered as React text nodes (never as HTML) and never linkified.
// Styles are set from fixed preset tables, never from strings in the payload.
export function LetterCard({ letter }: { letter: Letter }) {
  const theme = THEMES[letter.theme];
  const font = FONTS[letter.font];
  return (
    <article
      className="w-full max-w-[34rem] overflow-hidden rounded-md px-6 pt-6 pb-5 shadow-[0_1px_3px_rgba(0,0,0,.18),0_10px_30px_rgba(0,0,0,.12)] flex flex-col gap-5"
      style={{ background: theme.paper, color: theme.ink, borderTop: `6px solid ${theme.accent}` }}
    >
      <p
        className="m-0 whitespace-pre-wrap [overflow-wrap:anywhere] [unicode-bidi:plaintext]"
        style={{ fontFamily: font.body, fontSize: font.bodySize, lineHeight: 1.45 }}
      >
        {letter.text}
      </p>
      {letter.sig && (
        <p
          className="m-0 text-right [overflow-wrap:anywhere] [unicode-bidi:plaintext]"
          style={{ fontFamily: font.sig, fontSize: font.sigSize, fontStyle: font.sigStyle, fontWeight: font.sigWeight, color: theme.accent }}
        >
          — {letter.sig}
        </p>
      )}
    </article>
  );
}
