import type { Metadata } from "next";
import { ClientComposer } from "./ClientComposer";

export const metadata: Metadata = { title: "Write a letter · QR Letter" };

export default function Page() {
  return <ClientComposer />;
}
