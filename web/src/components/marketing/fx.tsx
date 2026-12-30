"use client";

// Movement for the Terms, Refunds, Privacy, Contact and sign-in pages: drawings that react to
// the visitor, and a cursor that follows. Everything stays still with "reduce motion", and the
// cursor effects need a real mouse. Only transforms, opacity and SVG attributes are animated.
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "./gsap";

const MOUSE_OK = `${MOTION_OK} and (hover: hover) and (pointer: fine)`;

/** Runs `tick` every frame, only while the element is on screen. */
export function whileVisible(el: Element | null, tick: () => void) {
  const st = ScrollTrigger.create({
    trigger: el, start: "top bottom", end: "bottom top",
    onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
  });
  if (st.isActive) gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); st.kill(); };
}

// ---------- the voice wave ----------
export type Wave = { d: string; width: number; opacity?: number };

/** Stretches a path's heights around `base`. The path may only use absolute M, L and C. */
function stretch(d: string, base: number, by: number) {
  let n = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (v) => (n++ % 2 ? (base + (Number(v) - base) * by).toFixed(1) : v));
}

/** Draws itself, then breathes like a voice; moving the mouse or typing makes it louder. */
export function LiveWave({ viewBox, base, waves, className, children }: { viewBox: string; base: number; waves: Wave[]; className?: string; children?: React.ReactNode }) {
  const root = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const paths = gsap.utils.toArray<SVGPathElement>("path", root.current);
      gsap.fromTo(paths, { attr: { "stroke-dasharray": "1 1", "stroke-dashoffset": 1 } }, {
        attr: { "stroke-dashoffset": 0 }, duration: 1.8, ease: "power2.inOut", stagger: 0.15,
        onComplete: () => paths.forEach((p) => p.removeAttribute("stroke-dasharray")),
      });
      let energy = 0;
      const onMove = (e: PointerEvent) => { energy = Math.min(1, energy + Math.hypot(e.movementX, e.movementY) / 500); };
      const onType = () => { energy = Math.min(1, energy + 0.35); }; // that a key was typed, never which
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("input", onType);
      const stop = whileVisible(root.current, () => {
        const t = performance.now() / 1000;
        energy *= 0.965;
        paths.forEach((p, i) => p.setAttribute("d", stretch(waves[i].d, base,
          0.86 + 0.14 * Math.sin(t * 1.5 + i * 1.7) + energy * 0.38 * Math.sin(t * 8 + i * 1.3))));
      });
      return () => { stop(); window.removeEventListener("pointermove", onMove); document.removeEventListener("input", onType); };
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <svg ref={root} viewBox={viewBox} className={className} fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      {waves.map((w) => <path key={w.d} pathLength={1} strokeWidth={w.width} strokeOpacity={w.opacity} d={w.d} />)}
      {children}
    </svg>
  );
}

// ---------- terms ----------
/** The voice wave becomes a signature on the dotted line; it signs again when you point at it. */
export function SignatureArt() {
  const root = useRef<SVGSVGElement>(null);
  useGSAP((_, contextSafe) => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({ delay: 0.5 })
        .fromTo("[data-sign]", { attr: { "stroke-dashoffset": 1 }, autoAlpha: 1 }, { attr: { "stroke-dashoffset": 0 }, duration: 2.4, ease: "power1.inOut" })
        .fromTo("[data-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.out" }, 0);
      const el = root.current;
      const again = contextSafe!(() => { if (!tl.isActive()) tl.restart(); });
      el?.addEventListener("pointerenter", again);
      return () => el?.removeEventListener("pointerenter", again);
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <svg ref={root} viewBox="0 0 400 200" className="w-full" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect width="400" height="200" stroke="none" fill="transparent" />
      <path data-line strokeWidth="1.5" strokeDasharray="1 8" d="M20 150H380" />
      <path data-sign pathLength={1} strokeDasharray="1 1.1" strokeWidth="5" d="M24 118C50 118 50 134 72 134C96 134 94 38 108 38C130 38 136 168 158 168C182 168 180 84 202 84C222 84 214 136 234 136C254 136 250 98 268 98C286 98 280 134 298 134C322 134 330 112 376 104" />
    </svg>
  );
}

// ---------- refunds ----------
/** A 30-day month, the 7-day refund window marked. The days rise as time (or your mouse) passes. */
export function MonthArt() {
  const root = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const el = root.current!;
      const days = gsap.utils.toArray<SVGLineElement>("line", el);
      gsap.from(days, { autoAlpha: 0, duration: 0.3, stagger: 0.035, delay: 0.3 });
      let at = 0, target: number | null = null;
      const onMove = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
        target = Math.hypot(x, y) < b.width * 1.2 ? (((Math.atan2(x, -y) / (2 * Math.PI)) * 30) + 30) % 30 : null;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      const stop = whileVisible(el, () => {
        const gap = target === null ? 0.06 : ((target - at + 45) % 30 - 15) * 0.12;
        at = (at + gap + 30) % 30;
        days.forEach((day, i) => {
          const away = Math.abs(((i - at + 45) % 30) - 15);
          day.setAttribute("y1", String((i < 7 ? 16 : 30) - 14 * Math.exp((-away * away) / 5)));
        });
      });
      return () => { stop(); window.removeEventListener("pointermove", onMove); };
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <svg ref={root} viewBox="-6 -6 252 252" className="mx-auto w-full max-w-64" stroke="currentColor" strokeLinecap="round">
      {Array.from({ length: 30 }, (_, i) => (
        <line key={i} x1="120" x2="120" y1={i < 7 ? 12 : 26} y2="52" strokeWidth={i < 7 ? 9 : 4} strokeOpacity={i < 7 ? 1 : 0.38}
          transform={`rotate(${i * 12} 120 120)`} />
      ))}
    </svg>
  );
}

// ---------- privacy ----------
const LINES = [[70, 0, 120, 1, 60, 0], [40, 0, 90, 0, 130, 1], [150, 1, 80, 0], [60, 0, 60, 0, 110, 1], [110, 0, 90, 1]];

/** A transcript whose personal parts get covered; whatever you point at is covered too. */
export function RedactedArt() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from("[data-word]", { scaleX: 0, transformOrigin: "left", duration: 0.5, stagger: 0.05, delay: 0.3 });
      gsap.from("[data-cover]", { scaleX: 0, duration: 0.6, ease: "expo.inOut", stagger: 0.18, delay: 1.1 });
      // One cover at a time lifts and closes again before anything can be read.
      gsap.timeline({ repeat: -1, delay: 3 })
        .to("[data-cover]", { keyframes: [{ scaleX: 0.25, duration: 0.5 }, { scaleX: 1, duration: 0.45, ease: "expo.out" }], stagger: 1.4 });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div ref={root} className="grid">
      {LINES.map((row, r) => (
        <div key={r} className="flex gap-3">
          {row.flatMap((v, i) => i % 2 ? [] : [
            <span key={i} data-word className="group block py-2" style={{ width: `${v / 3.6}%` }}>
              <span className="relative block h-4 overflow-hidden rounded-sm bg-current/20">
                {row[i + 1]
                  ? <span data-cover className="absolute inset-0 origin-left bg-[#ff9a70]" />
                  : <span className="absolute inset-0 origin-left scale-x-0 bg-[#ff9a70] transition-transform duration-500 ease-out group-hover:scale-x-100" />}
              </span>
            </span>,
          ])}
        </div>
      ))}
    </div>
  );
}

// ---------- light and cursor ----------
/** A soft light inside a gradient panel: drifts by itself and follows the mouse. */
export function PanelGlow({ color }: { color: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = root.current!, panel = el.parentElement!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(el.firstElementChild, { xPercent: -14, yPercent: -10, scale: 0.9 }, { xPercent: 16, yPercent: 14, scale: 1.15, duration: 7, repeat: -1, yoyo: true, ease: "sine.inOut" });
    });
    mm.add(MOUSE_OK, () => {
      const x = gsap.quickTo(el, "x", { duration: 0.9 }), y = gsap.quickTo(el, "y", { duration: 0.9 });
      const move = (e: PointerEvent) => { const b = panel.getBoundingClientRect(); x(e.clientX - b.left - b.width / 2); y(e.clientY - b.top - b.height / 2); };
      const leave = () => { x(0); y(0); };
      panel.addEventListener("pointermove", move, { passive: true });
      panel.addEventListener("pointerleave", leave);
      return () => { panel.removeEventListener("pointermove", move); panel.removeEventListener("pointerleave", leave); };
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div ref={root} className="pointer-events-none absolute left-1/2 top-1/2 -ml-64 -mt-64 size-128" aria-hidden>
      <div className="size-full rounded-full" style={{ background: `radial-gradient(closest-side, ${color}, transparent)` }} />
    </div>
  );
}

/** The page's cursor: a ring that trails the pointer, opens over links and pulses on click. It
 *  takes the colour of `data-cursor` panels. The normal pointer stays, so nothing is harder to hit.
 *  Also lights the edge-to-edge glow of `data-spot` cards (styles in globals.css). */
export function VoiceCursor() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOUSE_OK, () => {
      const el = root.current!, ring = el.firstElementChild as HTMLElement;
      const x = gsap.quickTo(el, "x", { duration: 0.45 }), y = gsap.quickTo(el, "y", { duration: 0.45 });
      let seen = false, mode = "";
      const move = (e: PointerEvent) => {
        if (seen) { x(e.clientX); y(e.clientY); } else { x(e.clientX, e.clientX); y(e.clientY, e.clientY); seen = true; }
        const at = e.target instanceof Element ? e.target : null;
        const spot = at?.closest<HTMLElement>("[data-spot]");
        if (spot) { const b = spot.getBoundingClientRect(); spot.style.setProperty("--mx", `${e.clientX - b.left}px`); spot.style.setProperty("--my", `${e.clientY - b.top}px`); }
        ring.style.color = at?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
        const next = at?.closest("input, textarea") ? "text" : at?.closest("a, button, summary") ? "link" : "free";
        if (next !== mode) {
          mode = next;
          gsap.to(ring, { scale: { text: 0.2, link: 1.7, free: 1 }[next], autoAlpha: next === "text" ? 0 : 1, duration: 0.35, overwrite: "auto" });
        }
      };
      const down = () => { gsap.fromTo(ring.firstElementChild, { scale: 1, autoAlpha: 0.6 }, { scale: 2.6, autoAlpha: 0, duration: 0.6, overwrite: true }); };
      const out = () => { gsap.to(ring, { autoAlpha: 0, duration: 0.2, overwrite: "auto" }); mode = ""; };
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", down);
      document.documentElement.addEventListener("pointerleave", out);
      return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", down); document.documentElement.removeEventListener("pointerleave", out); };
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div ref={root} className="pointer-events-none fixed left-0 top-0 z-50" aria-hidden>
      <div className="invisible relative -ml-4 -mt-4 size-8 rounded-full border-[1.5px] border-current text-accent">
        <span className="invisible absolute inset-0 rounded-full border border-current" />
      </div>
    </div>
  );
}

/** Contents list that marks the section being read. */
export function SectionIndex({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState<string | undefined>(items[0]?.id);
  useEffect(() => {
    const onScroll = () => {
      const passed = items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight * 0.4);
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive((end ? items.at(-1) : passed.at(-1) ?? items[0])?.id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);
  return (
    <ul className="sticky top-28 grid border-l border-border">
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}
            className={cn("-ml-px block border-l py-2 text-md transition-[color,border-color,padding] duration-300 hover:text-ink",
              active === i.id ? "border-accent pl-7 text-ink" : "border-transparent pl-5 text-ink-2")}>{i.label}</a>
        </li>
      ))}
    </ul>
  );
}
