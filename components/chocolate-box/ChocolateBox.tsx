"use client";

import { Cormorant_Garamond } from "next/font/google";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BOX_COLUMNS, chocolates } from "@/lib/chocolates";
import { site } from "@/lib/data";
import type { BoxScene, CellRect } from "./scene";
import { loadMuted, playClose, playHover, playLid, playPress, setMuted, unlock } from "./sound";
import TastingCard from "./TastingCard";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const OPEN_KEY = "chocolate-box-open";

export default function ChocolateBox() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BoxScene | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const hoverRef = useRef<number | null>(null);
  const router = useRouter();

  const [cells, setCells] = useState<CellRect[]>([]);
  const [stageW, setStageW] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [opened, setOpened] = useState(false); // lid has been asked to open
  const [revealed, setRevealed] = useState(false); // chocolates can be picked
  const [hover, setHover] = useState<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [muted, setMutedState] = useState(false);

  // ── build the scene ──
  useEffect(() => {
    let disposed = false;
    let scene: BoxScene | undefined;
    let ro: ResizeObserver | undefined;
    (async () => {
      try {
        setMutedState(loadMuted());
        const family = serif.style.fontFamily;
        await Promise.race([
          // the card on the lid is drawn with the serif; fall back quietly if it can't load
          Promise.all([document.fonts.load(`italic 500 76px ${family}`), document.fonts.load(`500 34px ${family}`)]).catch(() => {}),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
        const { createBoxScene } = await import("./scene");
        // phones held upright get a narrower, taller box
        const stage = stageRef.current;
        const columns = stage && stage.clientWidth < stage.clientHeight * 0.85 ? BOX_COLUMNS.tall : BOX_COLUMNS.wide;
        if (disposed || !canvasRef.current) return;
        const sync = () => {
          if (!scene) return;
          setCells(scene.layout());
          setStageW(stageRef.current?.clientWidth ?? 0);
        };
        scene = createBoxScene({
          canvas: canvasRef.current,
          kinds: chocolates.map((c) => c.kind),
          columns,
          serif: family,
          card: {
            heading: "My art portfolio",
            text: ["Each chocolate holds one piece.", "Pick one to see it."],
            signature: site.name,
          },
          onLayout: () => sync(),
        });
        sceneRef.current = scene;
        sync();
        ro = new ResizeObserver(() => scene?.resize());
        ro.observe(stageRef.current!);
        let already = false;
        try {
          already = sessionStorage.getItem(OPEN_KEY) === "1";
        } catch {}
        if (already) {
          scene.openLid(true);
          setOpened(true);
          setRevealed(true);
        }
        setStatus("ready");
      } catch (err) {
        console.warn("chocolate box: 3D scene unavailable", err);
        if (!disposed) setStatus("failed");
      }
    })();

    return () => {
      disposed = true;
      ro?.disconnect();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // ── opening the box ──
  const open = useCallback((instant: boolean) => {
    if (!sceneRef.current) return;
    unlock();
    sceneRef.current.openLid(instant);
    if (!instant) playLid();
    setOpened(true);
    try {
      sessionStorage.setItem(OPEN_KEY, "1");
    } catch {}
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => setRevealed(true), instant || reduced ? 0 : 1000);
  }, []);

  // ── touching a chocolate ──
  const enter = (i: number) => {
    if (hoverRef.current === i) return;
    if (hoverRef.current !== null) sceneRef.current?.setPress(hoverRef.current, 0);
    hoverRef.current = i;
    setHover(i);
    sceneRef.current?.setPress(i, 1);
    playHover();
  };
  const leave = (i: number) => {
    if (hoverRef.current !== i) return;
    hoverRef.current = null;
    setHover(null);
    sceneRef.current?.setPress(i, 0);
  };
  const choose = (i: number) => {
    unlock();
    playPress();
    sceneRef.current?.setPress(i, 2);
    window.setTimeout(() => {
      setActive(i);
      sceneRef.current?.setPress(i, hoverRef.current === i ? 1 : 0);
    }, 240);
  };

  const close = useCallback(() => {
    playClose();
    setActive((i) => {
      if (i !== null) requestAnimationFrame(() => buttons.current[i]?.focus({ preventScroll: true }));
      return null;
    });
  }, []);
  const step = useCallback((dir: 1 | -1) => {
    setActive((i) => (i === null ? i : (i + dir + chocolates.length) % chocolates.length));
  }, []);
  const jump = useCallback(
    (hash: string) => {
      setActive(null);
      requestAnimationFrame(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: "smooth" });
        else router.push(hash);
      });
    },
    [router],
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) {
      unlock();
      window.setTimeout(playHover, 60);
    }
  };

  const tip = hover !== null && active === null ? cells[hover] : undefined;
  const tipX = tip ? Math.min(Math.max(tip.x + tip.w / 2, 118), Math.max(118, stageW - 118)) : 0;

  return (
    <section
      aria-label="A box of chocolates. Each one opens a piece of art."
      className={`${serif.variable} relative h-[100svh] min-h-[560px] overflow-hidden bg-[#e3d2c8] pt-16 text-[#3a2015] select-none`}
    >
      {/* keeps the site's dark nav bar dark over the pale table */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-background" />
      <div ref={stageRef} className="relative h-full w-full">
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 block h-full w-full" />

        {status === "loading" && (
          <p className="absolute inset-0 flex items-center justify-center font-serif text-lg text-[#8a6a52] italic">
            Loading
          </p>
        )}

        {/* without WebGL the assortment is still a list you can read and open */}
        {status === "failed" && (
          <div className="absolute inset-0 overflow-y-auto px-6 py-10">
            <p className="text-center font-serif text-2xl italic">My art portfolio. Pick a piece.</p>
            <ul className="mx-auto mt-8 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
              {chocolates.map((c, i) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setActive(i)} className="text-left font-serif text-lg underline decoration-[#c2a063] underline-offset-4">
                    {c.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* the lid: one large target until the box is open */}
        {status === "ready" && !opened && (
          <button
            type="button"
            onClick={() => open(false)}
            aria-label="Open the box of chocolates"
            className="absolute inset-[8%] cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3a2015]"
          />
        )}

        {/* one real button per chocolate, laid exactly over its compartment */}
        {status === "ready" &&
          revealed &&
          cells.map((r, i) => {
            const c = chocolates[i];
            if (!c) return null;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                aria-label={`${c.title}, ${c.short}`}
                aria-haspopup="dialog"
                style={{ left: r.x, top: r.y, width: r.w, height: r.h }}
                className="absolute cursor-pointer touch-manipulation rounded-full outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-[#3a2015] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f1e6d4]"
                onPointerEnter={(e) => e.pointerType === "mouse" && enter(i)}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const b = e.currentTarget.getBoundingClientRect();
                  sceneRef.current?.setLean(
                    i,
                    ((e.clientX - b.left) / b.width) * 2 - 1,
                    ((e.clientY - b.top) / b.height) * 2 - 1,
                  );
                }}
                onPointerLeave={() => leave(i)}
                onPointerDown={(e) => {
                  unlock();
                  if (e.pointerType !== "mouse") enter(i);
                  sceneRef.current?.setPress(i, 2);
                }}
                onPointerCancel={() => leave(i)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && enter(i)}
                onBlur={() => leave(i)}
                onClick={() => choose(i)}
              />
            );
          })}

        {/* the little tag that names a chocolate */}
        <AnimatePresence>
          {tip && hover !== null && (
            <motion.div
              key={hover}
              role="presentation"
              className="pointer-events-none absolute z-10 w-max max-w-[224px] -translate-x-1/2 -translate-y-full"
              style={{ left: tipX, top: tip.y + tip.h * 0.1 }}
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
            >
              <div className="relative bg-[#fbf6ec] px-4 pt-2.5 pb-3 text-center shadow-[0_10px_24px_-8px_rgba(58,32,21,0.45),0_2px_4px_rgba(58,32,21,0.18)]">
                <div aria-hidden className="pointer-events-none absolute inset-[3px] border border-[#c2a063]/70" />
                <p className="font-serif text-[0.62rem] tracking-[0.28em] text-[#8a6a35] uppercase">
                  {chocolates[hover].category}
                </p>
                <p className="mt-0.5 font-serif text-[1.12rem] leading-tight font-medium text-[#3a2015]">
                  {chocolates[hover].title}
                </p>
                <p className="mt-0.5 font-serif text-[0.9rem] leading-snug text-[#8a6a52] italic">
                  {chocolates[hover].short}
                </p>
              </div>
              <div aria-hidden className="mx-auto h-2.5 w-2.5 -translate-y-1/2 rotate-45 bg-[#fbf6ec] shadow-[3px_3px_4px_-2px_rgba(58,32,21,0.3)]" style={{ marginLeft: `calc(50% + ${tip.x + tip.w / 2 - tipX}px - 5px)` }} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* instruction */}
        {status === "ready" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[max(1.1rem,2.2svh)] flex flex-col items-center px-6 text-center">
            <AnimatePresence mode="wait">
              {!opened ? (
                <motion.div key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center">
                  <p className="font-serif text-[1.3rem] leading-tight italic sm:text-[1.5rem]">Open the box</p>
                  <button
                    type="button"
                    onClick={() => open(true)}
                    className="pointer-events-auto mt-1 font-serif text-[0.72rem] tracking-[0.28em] text-[#8a6a52] uppercase underline decoration-[#c2a063] underline-offset-4 transition-colors hover:text-[#3a2015]"
                  >
                    Skip
                  </button>
                </motion.div>
              ) : (
                <motion.p key="open" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }} className="font-serif text-[1.3rem] leading-tight italic sm:text-[1.5rem]">
                  My art portfolio. Pick a chocolate to see a piece.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* sound */}
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={!muted}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          title={muted ? "Sound off" : "Sound on"}
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#b9997a]/70 bg-[#f3e6da]/80 text-[#5a3a2a] transition-colors hover:bg-[#3a2015] hover:text-[#f3e6da] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3a2015] sm:top-6 sm:right-6"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2.5 6.8h2.6L9 3.5v11L5.1 11.2H2.5z" />
            {muted ? <path d="M12 6.8l4 4.4M16 6.8l-4 4.4" /> : <path d="M11.8 6.4a3.6 3.6 0 010 5.2M13.9 4.4a6.4 6.4 0 010 9.2" />}
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {active !== null && (
          <TastingCard
            key="card"
            item={chocolates[active]}
            number={active + 1}
            total={chocolates.length}
            onClose={close}
            onStep={step}
            onJump={jump}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
