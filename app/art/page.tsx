import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import ChocolateBox from "@/components/chocolate-box/ChocolateBox";
import { artGallery } from "@/lib/data";

export const metadata: Metadata = { title: "Art" };

export default function ArtPage() {
  return (
    <main>
      {/* the box of chocolates is the way in — each one opens a piece of work */}
      <ChocolateBox />

      {/* the gallery the art chocolates point at */}
      <div id="gallery" className="mx-auto max-w-6xl scroll-mt-24 px-6 pt-10 pb-24">
        {artGallery.map((cat, ci) => (
          <section key={cat.id} id={cat.id} className="scroll-mt-28 pt-14">
            <Reveal>
              <p className="label mb-8 border-b border-line pb-4">
                <span className="text-accent">
                  {String(ci + 1).padStart(2, "0")}
                </span>{" "}
                / {cat.label}
              </p>
            </Reveal>
            <div className="columns-2 gap-4 md:columns-3 md:gap-6 [&>*]:mb-4 md:[&>*]:mb-6">
              {cat.items.map((a) => (
                <figure key={a.image} className="break-inside-avoid">
                  <div className="card-glow relative overflow-hidden">
                    <Image
                      src={a.image}
                      alt={a.title}
                      width={a.w}
                      height={a.h}
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="h-auto w-full"
                    />
                  </div>
                  <figcaption className="mt-2 flex items-baseline justify-between gap-3">
                    <span className="text-xs font-medium">{a.title}</span>
                    <span className="font-mono text-[9px] tracking-[0.18em] text-muted/70 uppercase">
                      {a.medium}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
