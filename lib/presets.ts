// PERMANENT IDs: printed QR codes store these numbers. Never renumber or remove an entry;
// restyling an entry is fine, but its look should stay recognisably the same.
// Values come from the design canvas boards "Backgrounds", "Color themes" and "Fonts".

export type Background = { name: string; background: string };
export type Theme = { name: string; paper: string; ink: string; accent: string };
export type Font = { name: string; body: string; bodySize: string; sig: string; sigSize: string; sigStyle?: "italic"; sigWeight?: number };

const flower = (dot: string, petal: string, accent: string, ground: string) =>
  `radial-gradient(circle at 50% 50%,${dot} 0,${dot} 2.5px,transparent 3px) 0 0/44px 44px,` +
  ["50% 30%", "50% 70%", "30% 50%", "70% 50%"]
    .map((at) => `radial-gradient(circle at ${at},${petal} 0,${petal} 5px,transparent 5.5px) 0 0/44px 44px,`)
    .join("") +
  `radial-gradient(circle at 50% 50%,${accent} 0,${accent} 2px,transparent 2.5px) 22px 22px/44px 44px,${ground}`;

export const BACKGROUNDS: Record<number, Background> = {
  1: { name: "Plain paper", background: "#fbf7ef" },
  2: {
    name: "Lined notebook",
    background:
      "linear-gradient(90deg,transparent 30px,#e39a9a 30px,#e39a9a 31px,transparent 31px),repeating-linear-gradient(to bottom,#fffef9 0,#fffef9 23px,#c3d3e6 23px,#c3d3e6 24px)",
  },
  3: {
    name: "Graph paper",
    background: "linear-gradient(#dfe7ee 1px,transparent 1px) 0 0/20px 20px,linear-gradient(90deg,#dfe7ee 1px,transparent 1px) 0 0/20px 20px,#fbfdff",
  },
  4: { name: "Kraft", background: "radial-gradient(rgba(255,255,255,.14) 1px,transparent 1.5px) 0 0/6px 6px,#c8a06a" },
  5: { name: "Sunrise", background: "linear-gradient(160deg,#ffd6a5,#ffadad)" },
  6: { name: "Dotted journal", background: "radial-gradient(#d4c8b2 1px,transparent 1.6px) 0 0/16px 16px,#fbf7ef" },
  7: {
    name: "Midnight stars",
    background:
      "radial-gradient(1.5px 1.5px at 22px 28px,rgba(255,255,255,.8),transparent) 0 0/200px 240px," +
      "radial-gradient(1px 1px at 150px 44px,rgba(255,255,255,.7),transparent) 0 0/200px 240px," +
      "radial-gradient(1.5px 1.5px at 96px 212px,rgba(255,255,255,.8),transparent) 0 0/200px 240px," +
      "radial-gradient(1px 1px at 180px 168px,rgba(255,255,255,.7),transparent) 0 0/200px 240px,#1b2340",
  },
  8: {
    name: "Watercolor wash",
    background:
      "radial-gradient(circle at 20% 15%,#cfe8ff 0,transparent 55%),radial-gradient(circle at 85% 30%,#ffd9e8 0,transparent 55%),radial-gradient(circle at 50% 95%,#d7f5df 0,transparent 60%),#fffdf8",
  },
  9: { name: "Blue meadow", background: flower("#f6c945", "#a9cdf2", "#cfe2f7", "#f3f8ff") },
  10: { name: "Pink blossom", background: flower("#f6c945", "#f4a9c3", "#f9d3e0", "#fff5f8") },
  11: { name: "Lavender bloom", background: flower("#f6c945", "#c4b0ee", "#e0d6f7", "#f8f5ff") },
  12: { name: "Sunshine daisy", background: flower("#c2742b", "#f7cf5c", "#fae7b0", "#fffbee") },
};

export const THEMES: Record<number, Theme> = {
  1: { name: "Classic ink", paper: "#fbf7ef", ink: "#2b2a33", accent: "#b4472f" },
  2: { name: "Midnight gold", paper: "#14213d", ink: "#f1ede4", accent: "#fca311" },
  3: { name: "Sage garden", paper: "#eef2e6", ink: "#2f3e34", accent: "#4d7340" },
  4: { name: "Rose petal", paper: "#fdecef", ink: "#5a2a36", accent: "#b8325a" },
  5: { name: "Ocean breeze", paper: "#e6f2f7", ink: "#16384a", accent: "#17728c" },
  6: { name: "Warm mocha", paper: "#f3e7d8", ink: "#3e2c20", accent: "#8a4f20" },
};

const caveat = "var(--font-caveat), cursive";
export const FONTS: Record<number, Font> = {
  1: { name: "Caveat", body: caveat, bodySize: "25px", sig: caveat, sigSize: "30px", sigWeight: 600 },
  2: { name: "Lora + Dancing Script", body: "var(--font-lora), serif", bodySize: "17px", sig: "var(--font-dancing), cursive", sigSize: "30px", sigWeight: 600 },
  3: { name: "Playfair Display", body: "var(--font-playfair), serif", bodySize: "17px", sig: "var(--font-playfair), serif", sigSize: "20px", sigStyle: "italic" },
  4: { name: "Special Elite", body: "var(--font-elite), monospace", bodySize: "16px", sig: "var(--font-elite), monospace", sigSize: "20px" },
  5: { name: "Patrick Hand + Caveat", body: "var(--font-patrick), cursive", bodySize: "20px", sig: caveat, sigSize: "30px", sigWeight: 600 },
  6: { name: "DM Sans + Caveat", body: "var(--font-dm-sans), sans-serif", bodySize: "17px", sig: caveat, sigSize: "30px", sigWeight: 600 },
};

export const DEFAULT_STYLE = { bg: 1, theme: 1, font: 1 } as const;
