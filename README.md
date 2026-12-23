# QR Letter

Write a short letter, choose how it looks, and get a QR code that holds the whole letter. Whoever scans it can read it. There is no account, and the letter is never stored on a server.

**[Try it at qr-letter.netlify.app](https://qr-letter.netlify.app/)**

## How it works

1. The letter and its style are compressed and placed in the part of the link after `#`. Browsers don't send that part to the server.
2. The link becomes a QR code, using the strongest error correction that still fits a size meant for a 6 cm print.
3. Scanning opens the viewer, which reads the letter in the browser.

Letters can be locked with a passphrase. Locked letters are encrypted in the browser with AES-GCM, using a key derived from the passphrase (PBKDF2, 600,000 iterations).

## Design decisions

- **The format is permanent.** A printed code can't be updated, so the payload carries a version number, and existing style numbers must never change.
- **Scanned data is untrusted.** The decoder limits payload and decompressed sizes, and removes hidden characters that can disguise text.
- **Errors are specific.** A damaged code, a newer format and a wrong passphrase each have their own result.

## Limits

- An unlocked letter can be read by anyone who has the code or link.
- A letter can't be edited or deleted once shared.
- A weak passphrase can be guessed.

## Built with

Next.js (static export), React, TypeScript, Tailwind CSS and the browser's own compression and encryption features. Built using AI coding tools.

## Run it

```bash
npm install
npm run dev
npm test
```

The tests cover the letter format, the style presets and the QR sizing.
