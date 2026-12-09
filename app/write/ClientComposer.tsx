"use client";

import dynamic from "next/dynamic";

// The composer reads the saved draft from localStorage on first render, so it never renders on the server.
export const ClientComposer = dynamic(() => import("./Composer").then((m) => m.Composer), {
  ssr: false,
  loading: () => <p className="p-5 text-muted">Loading…</p>,
});
