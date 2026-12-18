import { siNasa, siUnitednations } from "simple-icons";
import { places, placesNote } from "@/lib/data";

// logos available from simple-icons; add an import here to use another one
const icons: Record<string, { path: string }> = { siNasa, siUnitednations };

// endless scrolling strip of who I've worked with, with a line saying so
export default function Ticker() {
  if (places.length === 0) return null;
  // repeat a short list so one pass is always wider than the screen
  const repeats = Math.max(1, Math.ceil(8 / places.length));
  const items = Array.from({ length: repeats }, () => places).flat();
  const run = (
    <>
      {items.map((p, i) => {
        const icon = p.icon ? icons[p.icon] : undefined;
        return (
          <span key={i} className="inline-flex items-center">
            <span className="inline-flex items-center gap-3 px-6">
              {p.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.logo} alt="" className="h-6 w-auto [filter:brightness(0)_invert(1)]" />
              ) : icon ? (
                <svg viewBox="0 0 24 24" className="h-7 w-7 fill-foreground">
                  <path d={icon.path} />
                </svg>
              ) : null}
              <span className="text-foreground">{p.name}</span>
              <span className="tracking-[0.18em] text-muted/70 normal-case">{p.what}</span>
            </span>
            <span className={i % 2 === 0 ? "text-accent" : "text-accent-2"}>✦</span>
          </span>
        );
      })}
    </>
  );
  return (
    <section aria-label={placesNote} className="border-y border-line select-none">
      <p className="label px-6 pt-4 text-center">{placesNote}</p>
      <ul className="sr-only">
        {places.map((p) => (
          <li key={p.name}>
            {p.name}: {p.what}
          </li>
        ))}
      </ul>
      <div aria-hidden className="marquee py-4">
        <div className="ticker-track font-mono text-xs tracking-[0.3em] whitespace-nowrap text-muted uppercase">
          <span>{run}</span>
          <span>{run}</span>
        </div>
      </div>
    </section>
  );
}
