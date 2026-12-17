"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Chocolate, ChocolateLink } from "@/lib/chocolates";

const youTubeId = (href: string) =>
  href.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{6,})/)?.[1] ?? null;

// The card that opens when a chocolate is chosen — laid out like the
// tasting notes tucked inside a chocolatier's box.
export default function TastingCard({
  item,
  number,
  total,
  onClose,
  onStep,
  onJump,
}: {
  item: Chocolate;
  number: number;
  total: number;
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  /** close, then scroll to an element on the page */
  onJump: (hash: string) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [shot, setShot] = useState(0);
  const images = item.images ?? [];
  const yt = item.video ? youTubeId(item.video) : null;
  const no = String(number).padStart(2, "0");

  useEffect(() => {
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
      else if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a[href], button, iframe, video");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  const link = (l: ChocolateLink) => {
    const cls =
      "group inline-flex items-baseline gap-2 border-b border-[#c2a063]/70 pb-0.5 font-serif text-[1.15rem] text-[#3a2015] transition-colors hover:border-[#3a2015]";
    const inner = (
      <>
        {l.label}
        <span aria-hidden className="text-[#a98848] transition-transform group-hover:translate-x-1">→</span>
      </>
    );
    if (l.href.startsWith("#"))
      return <button type="button" className={cls} onClick={() => onJump(l.href)}>{inner}</button>;
    if (l.href.startsWith("/")) return <Link href={l.href} className={cls}>{inner}</Link>;
    const ext = /^https?:/.test(l.href);
    return (
      <a href={l.href} className={cls} {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}>
        {inner}
      </a>
    );
  };

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-[#1d0f09]/60 backdrop-blur-[6px] sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClose}
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tasting-title"
        className="relative max-h-[92svh] w-full max-w-[980px] overflow-y-auto bg-[#f7efe3] text-[#3a2015] shadow-[0_40px_90px_-20px_rgba(20,8,3,0.7)] sm:max-h-[88vh]"
        initial={{ opacity: 0, y: 36, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
        {/* foil keyline, like the edge of a printed card */}
        <div aria-hidden className="pointer-events-none absolute inset-3 border border-[#c2a063]/60" />

        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-6 right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#c2a063] bg-[#f7efe3] text-[#3a2015] transition-colors hover:bg-[#3a2015] hover:text-[#f7efe3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3a2015]"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        <div className="grid gap-8 p-8 pt-10 sm:p-12 md:grid-cols-[1.02fr_1fr] md:gap-12">
          {/* plate */}
          <div>
            {yt || item.video ? (
              <div className="aspect-video w-full overflow-hidden bg-[#2a150d]">
                {yt ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${yt}`}
                    title={`${item.title} — video`}
                    allow="accelerometer; encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                ) : (
                  <video src={item.video} controls playsInline className="h-full w-full object-cover" />
                )}
              </div>
            ) : null}

            {images.length > 0 ? (
              <div className={yt || item.video ? "mt-3" : ""}>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eadfce]">
                  <Image
                    key={images[shot]}
                    src={images[shot]}
                    alt={`${item.title} — image ${shot + 1}`}
                    fill
                    sizes="(min-width: 768px) 460px, 92vw"
                    className="object-cover"
                  />
                </div>
                {images.length > 1 && (
                  <div className="mt-3 flex gap-3">
                    {images.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setShot(i)}
                        aria-label={`Show image ${i + 1}`}
                        aria-pressed={i === shot}
                        className={`relative h-14 w-14 overflow-hidden transition-opacity ${i === shot ? "outline outline-1 outline-offset-2 outline-[#a98848]" : "opacity-60 hover:opacity-100"}`}
                      >
                        <Image src={src} alt="" fill sizes="56px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : !item.video ? (
              // no pictures: a typographic plate instead
              <div className="flex aspect-[16/9] w-full flex-col md:aspect-[4/3] items-center justify-center bg-[#3a2015] text-center text-[#f1e3cf]">
                <span className="font-serif text-[0.8rem] tracking-[0.4em] text-[#c9a968] uppercase">N° {no}</span>
                <span className="mt-4 px-6 font-serif text-4xl leading-tight italic sm:text-5xl">{item.confection}</span>
                <span aria-hidden className="mt-6 h-px w-14 bg-[#c9a968]" />
              </div>
            ) : null}
          </div>

          {/* notes */}
          <div className="flex flex-col">
            <p className="pr-12 font-serif text-[0.82rem] tracking-[0.32em] text-[#8a6a35] uppercase">
              N° {no} <span className="mx-1.5 text-[#c9b48a]">·</span> {item.category}
              {item.year && (
                <>
                  <span className="mx-1.5 text-[#c9b48a]">·</span> {item.year}
                </>
              )}
            </p>
            <h2 id="tasting-title" className="mt-4 font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.01em] sm:text-[2.9rem]">
              {item.title}
            </h2>
            <p className="mt-3 font-serif text-xl text-[#8a6a52] italic">{item.confection}</p>

            <div className="mt-6 space-y-4 text-[0.95rem] leading-[1.75] text-[#523426]">
              {item.description.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {item.tech && item.tech.length > 0 && (
              <div className="mt-8 border-t border-[#c2a063]/45 pt-5">
                <h3 className="font-serif text-[0.78rem] tracking-[0.32em] text-[#8a6a35] uppercase">Ingredients</h3>
                <p className="mt-2.5 font-serif text-[1.15rem] leading-relaxed text-[#3a2015]">
                  {item.tech.map((t, i) => (
                    <span key={t}>
                      {i > 0 && <span className="mx-2 text-[#c2a063]">·</span>}
                      {t}
                    </span>
                  ))}
                </p>
              </div>
            )}

            {item.links && item.links.length > 0 && (
              <div className="mt-6 border-t border-[#c2a063]/45 pt-5">
                <h3 className="font-serif text-[0.78rem] tracking-[0.32em] text-[#8a6a35] uppercase">Pairs well with</h3>
                <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-3">
                  {item.links.map((l) => (
                    <li key={l.href + l.label}>{link(l)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-auto flex items-center justify-between pt-10 font-serif text-[1.05rem] text-[#8a6a52] italic">
              <button type="button" onClick={() => onStep(-1)} className="transition-colors hover:text-[#3a2015]">
                ← previous
              </button>
              <span className="text-[0.78rem] tracking-[0.3em] text-[#b39a72] not-italic uppercase">
                {no} / {String(total).padStart(2, "0")}
              </span>
              <button type="button" onClick={() => onStep(1)} className="transition-colors hover:text-[#3a2015]">
                next →
              </button>
            </div>
          </div>
        </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
