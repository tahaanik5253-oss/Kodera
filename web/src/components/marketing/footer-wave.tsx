"use client";

// The voice along the bottom of every page. It uses IntersectionObserver, not ScrollTrigger:
// the footer stays while pages of different heights come and go above it.
import { useRef } from "react";

import { cn } from "@/lib/cn";

import { gsap, MOTION_OK, useGSAP } from "./gsap";

const BARS = 96;
const REST = Array.from({ length: BARS }, (_, i) => 0.14 + 0.5 * Math.abs(Math.sin(i * 0.53) * Math.cos(i * 0.17)));
const color = (i: number) => {
  const at = (i / (BARS - 1)) * 2;
  return at < 1 ? `color-mix(in oklab, #f2672a ${Math.round(at * 100)}%, #d61c58)` : `color-mix(in oklab, #ffc13d ${Math.round((at - 1) * 100)}%, #f2672a)`;
};

/** Bars rise when the footer comes into view, hum quietly, and swell under the mouse. */
export function FooterWave() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const el = root.current!, bars = [...el.children] as HTMLElement[], rise = { v: 0 };
      let mouse = -99, pull = 0, near = false;
      const draw = () => {
        const t = performance.now() / 1000;
        pull += ((near ? 1 : 0) - pull) * 0.08;
        bars.forEach((bar, i) => {
          const hum = 0.75 + 0.25 * Math.sin(t * 1.4 + i * 0.35);
          const swell = pull * Math.exp(-((i - mouse) ** 2) / 40) * (0.55 + 0.2 * Math.sin(t * 9 + i * 1.7));
          bar.style.transform = `scaleY(${Math.max(0.03, Math.min(1, REST[i] * hum + swell) * rise.v).toFixed(3)})`;
        });
      };
      draw();
      const seen = new IntersectionObserver(([entry]) => {
        gsap.ticker.remove(draw);
        if (!entry.isIntersecting) return;
        gsap.ticker.add(draw);
        if (!rise.v) gsap.to(rise, { v: 1, duration: 1.4, ease: "expo.out" });
      });
      seen.observe(el);
      const footer = el.closest("footer")!;
      const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); mouse = ((e.clientX - b.left) / b.width) * BARS; near = true; };
      const leave = () => { near = false; };
      footer.addEventListener("pointermove", move, { passive: true });
      footer.addEventListener("pointerleave", leave);
      return () => { seen.disconnect(); gsap.ticker.remove(draw); footer.removeEventListener("pointermove", move); footer.removeEventListener("pointerleave", leave); };
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div ref={root} className="flex h-20 items-end justify-between lg:h-28" aria-hidden>
      {REST.map((h, i) => (
        <span key={i} className={cn("h-full w-[3px] origin-bottom rounded-t-full lg:w-1.5", i % 2 && "max-md:hidden")} style={{ background: color(i), transform: `scaleY(${h.toFixed(3)})` }} />
      ))}
    </div>
  );
}
