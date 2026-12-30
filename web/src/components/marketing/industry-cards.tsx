"use client";

// The two phone notices that float over the industry pictures.
import { Check, Phone } from "lucide-react";
import { useRef } from "react";

import { cn } from "@/lib/cn";

import { gsap, MOTION_OK, useGSAP } from "./gsap";

/** What Avaaz just booked: pops up next to the happy owner, then floats. */
export function BookedCard({ mark, title, body, className }: { mark: React.ReactNode; title: string; body: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.timeline({ delay: 1 })
        .from("[data-card]", { scale: 0.3, autoAlpha: 0, y: 70, transformOrigin: "90% 100%", duration: 0.8, ease: "back.out(1.7)" })
        .from("[data-tick]", { scale: 0, rotation: -90, duration: 0.5, ease: "back.out(2.5)" }, "-=0.25")
        .from("[data-spark]", { scaleY: 0, transformOrigin: "bottom", duration: 0.35, stagger: 0.06 }, "-=0.2");
      gsap.to(root.current, { y: -10, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2.4 });
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div ref={root} className={cn("absolute -top-28 left-4 w-[250px] lg:top-[3%]", className)} aria-hidden>
      <div data-card className="rotate-[-5deg] rounded-2xl bg-[#fffaf2] p-3.5 text-[#1c1210] shadow-[0_18px_40px_-16px_rgb(92_16_32/0.55)] lg:p-4">
        <svg data-sparks viewBox="0 0 40 30" className="absolute -right-3 -top-7 h-8 w-10" stroke="#fffaf2" strokeWidth="5" strokeLinecap="round">
          <path data-spark d="M6 26L2 12" /><path data-spark d="M18 24L20 6" /><path data-spark d="M29 27L38 14" />
        </svg>
        <div className="flex items-center gap-2.5">
          {mark}
          <b className="flex-1 text-[14px] font-semibold leading-tight lg:text-[16px]">{title}</b>
          <span data-tick className="grid size-6 shrink-0 place-items-center rounded-full bg-[#12854f] text-white lg:size-7"><Check className="size-4" strokeWidth={3} /></span>
        </div>
        <p className="mt-2.5 text-[13px] leading-snug lg:text-[14px]">{body}</p>
      </div>
    </div>
  );
}

/** An incoming call that keeps shaking, with nobody free to take it. */
export function RingingCard() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.timeline({ repeat: -1, repeatDelay: 1.3 })
        .to(root.current, { keyframes: { rotation: [0, -4, 4, -4, 4, -2, 0] }, duration: 0.7, ease: "none" })
        .fromTo("[data-ring]", { scale: 1, autoAlpha: 0.7 }, { scale: 1.45, autoAlpha: 0, duration: 1.1, stagger: 0.25 }, 0);
    });
    return () => mm.revert();
  }, { scope: root });
  return (
    <div ref={root} className="absolute right-4 top-6 flex items-center gap-3 rounded-2xl bg-[#fff5f0] py-3 pl-3 pr-5 text-[#3a1020] shadow-[0_18px_40px_-16px_rgb(50_8_26/0.7)] lg:right-6 lg:top-8" aria-hidden>
      <span className="relative grid size-10 place-items-center rounded-full bg-[#c2274f] text-white">
        <span data-ring className="invisible absolute inset-0 rounded-full border-2 border-[#c2274f]" /><span data-ring className="invisible absolute inset-0 rounded-full border-2 border-[#c2274f]" />
        <Phone className="size-5" />
      </span>
      <span className="grid text-[14px] leading-tight"><b className="text-[16px] font-semibold">Another call</b>Nobody free to answer</span>
    </div>
  );
}
