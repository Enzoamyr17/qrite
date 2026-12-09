import QRCode from "qrcode";

// Calibration knob: largest QR version that still scans reliably at the smallest print (6 cm).
// v25 = 117 modules + quiet zone ≈ 0.48 mm per module at 6 cm. Raise or lower after real-phone testing.
export const MAX_QR_VERSION = 25;

export type Level = "H" | "Q" | "M" | "L";
export type Fit = { version: number; level: Level };

export function letterUrl(origin: string, payload: string): string {
  return `${origin}/v#${payload}`;
}

/** Strongest error-correction level whose smallest QR still fits MAX_QR_VERSION, or null if none does. */
export function fitQr(url: string): Fit | null {
  for (const level of ["H", "Q", "M", "L"] as const) {
    try {
      const { version } = QRCode.create(url, { errorCorrectionLevel: level });
      if (version <= MAX_QR_VERSION) return { version, level };
    } catch {
      // "too big to be stored in a QR Code" at this level: try a weaker one
    }
  }
  return null;
}
