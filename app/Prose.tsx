// Shared wrapper for the legal pages.
export function Prose({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10 leading-relaxed [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:my-3 [&_ul]:my-3 [&_ul]:pl-5 [&_ul]:list-disc [&_li]:my-1">
      <h1 className="m-0 font-[family-name:var(--font-playfair)] text-4xl font-semibold">{title}</h1>
      <p className="text-sm text-muted">Last updated {updated}</p>
      {children}
    </main>
  );
}
