import { places } from "@/lib/data";

// endless scrolling strip of the places I've worked and built projects at
export default function Ticker() {
  if (places.length === 0) return null;
  // repeat a short list so one pass is always wider than the screen
  const repeats = Math.max(1, Math.ceil(8 / places.length));
  const items = Array.from({ length: repeats }, () => places).flat();
  const run = (
    <>
      {items.map((p, i) => (
        <span key={i} className="inline-flex items-center">
          <span className="inline-flex items-center px-6">
            {p.logo ? (
              // a logo file, flattened to white so every mark matches the page
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logo} alt="" className="h-6 w-auto opacity-70 [filter:brightness(0)_invert(1)]" />
            ) : (
              p.name
            )}
          </span>
          <span className={i % 2 === 0 ? "text-accent" : "text-accent-2"}>✦</span>
        </span>
      ))}
    </>
  );
  return (
    <div className="marquee border-y border-line py-4 select-none">
      <p className="sr-only">
        Places I have worked and built projects at: {places.map((p) => p.name).join(", ")}.
      </p>
      <div aria-hidden className="ticker-track font-mono text-xs tracking-[0.3em] whitespace-nowrap text-muted uppercase">
        <span>{run}</span>
        <span>{run}</span>
      </div>
    </div>
  );
}
