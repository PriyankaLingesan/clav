/** Cozy pixel loading state — a little sprout taking a breath. */
export function Loading({ label = "growing…" }: { label?: string }) {
  return (
    <div className="min-h-[60vh] grid place-items-center" role="status" aria-live="polite">
      <div className="text-center">
        <div className="text-5xl animate-bob" aria-hidden>
          🌱
        </div>
        <div className="mt-4 flex items-center justify-center gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 bg-meadow"
              style={{ animation: `clav-twinkle 1s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>
        <p className="font-pixel text-[0.6rem] mt-4 text-ink/70">{label}</p>
      </div>
    </div>
  );
}
