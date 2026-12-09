import type { Metadata } from "next";
import { Composer } from "./Composer";

export const metadata: Metadata = { title: "Write a letter · QR Letter" };

export default function Page() {
  return <Composer />;
}
