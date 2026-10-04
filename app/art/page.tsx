import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import SplineScene from "@/components/SplineScene";
import { artGallery } from "@/lib/data";

export const metadata: Metadata = { title: "Art" };

const SPLINE_SCENE =
  "https://prod.spline.design/8xeFiVPu5TXUoG9p/scene.splinecode";

export default function ArtPage() {
  return (
    <main>
      {/* full-bleed interactive scene — it carries its own title in 3D */}
      <section className="relative h-screen min-h-[480px]">
        <SplineScene url={SPLINE_SCENE} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
        <div className="pointer-events-none absolute bottom-10 left-6 md:left-10">
          <p className="label">
            <span className="text-accent">Gallery</span> / Interactive
          </p>
          <p className="mt-2 font-mono text-[10px] tracking-[0.25em] text-muted uppercase">
            drag to orbit · click the shelves · scroll for the gallery
          </p>
        </div>
      </section>

      {/* the gallery the vending machine points at */}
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
