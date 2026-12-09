import type { Metadata } from "next";
import { Viewer } from "./Viewer";

export const metadata: Metadata = {
  // Never put letter content in the title or description: it is untrusted and would show in tabs and history.
  title: "A letter for you",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Viewer />;
}
