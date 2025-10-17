export function ContentCard({ title, type, url }: { title: string; type: string; url: string }) {
  return (
    <article className="rounded-2xl border p-4 shadow-sm hover:shadow-md transition">
      <h3 className="font-semibold line-clamp-1">{title}</h3>
      <p className="text-xs text-muted-foreground">{type}</p>
      <a href={url} target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-xl border px-3 py-1 text-sm hover:bg-accent">Ver</a>
    </article>
  );
}
