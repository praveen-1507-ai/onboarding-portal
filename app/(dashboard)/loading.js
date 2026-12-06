export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="fx-skel h-32" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="fx-skel h-24" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="fx-skel h-72" />
        <div className="fx-skel h-72" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}