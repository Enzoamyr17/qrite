import type { Metadata } from "next";
import Link from "next/link";
import {
  Caveat,
  Dancing_Script,
  DM_Sans,
  Lora,
  Patrick_Hand,
  Playfair_Display,
  Special_Elite,
} from "next/font/google";
import "./globals.css";
import { SwRegister } from "./SwRegister";

// Fonts are downloaded at build time and served from our own origin: no runtime requests to Google.
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: ["400", "600"], preload: false });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], weight: ["400", "600"], preload: false });
const dancing = Dancing_Script({ variable: "--font-dancing", subsets: ["latin"], weight: "600", preload: false });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], preload: false });
const elite = Special_Elite({ variable: "--font-elite", subsets: ["latin"], weight: "400", preload: false });
const patrick = Patrick_Hand({ variable: "--font-patrick", subsets: ["latin"], weight: "400", preload: false });

export const metadata: Metadata = {
  title: "QR Letter",
  description: "Write a letter that lives inside a QR code. Nothing is uploaded.",
  // Stop phones from turning numbers, emails and addresses in a letter into tappable links.
  icons: { icon: "/icon.svg" },
  formatDetection: { telephone: false, email: false, address: false, date: false, url: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [dmSans, caveat, lora, dancing, playfair, elite, patrick].map((f) => f.variable).join(" ");
  return (
    <html lang="en" className={`${fonts} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SwRegister />
        <div className="flex-1 flex flex-col">{children}</div>
        <footer className="no-print flex justify-center gap-4 py-4 text-xs text-muted">
          <Link href="/privacy" className="underline">Privacy</Link>
          <Link href="/terms" className="underline">Terms</Link>
        </footer>
      </body>
    </html>
  );
}
