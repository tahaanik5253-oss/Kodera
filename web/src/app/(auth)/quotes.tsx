"use client";

// Quotes about listening, under the sign-in form. Only ones with a known source belong here, and
// nothing that sounds as if the person recommends the product.
import { useEffect, useRef, useState } from "react";

import { gsap, MOTION_OK, useGSAP } from "@/components/marketing/gsap";
import { headerFont } from "@/components/marketing/page-hero";
import { cn } from "@/lib/cn";

const QUOTES = [
  { text: "Most people do not listen with the intent to understand; they listen with the intent to reply.", by: "Stephen R. Covey", from: "The 7 Habits of Highly Effective People" },
  { text: "Your most unhappy customers are your greatest source of learning.", by: "Bill Gates", from: "Business @ the Speed of Thought" },
  { text: "Seek first to understand, then to be understood.", by: "Stephen R. Covey", from: "The 7 Habits of Highly Effective People" },
  { text: "Make every interaction count, even the small ones. They are all relevant.", by: "Shep Hyken", from: "Customer experience author" },
];
const BAR = [18, 30, 24, 14]; // the switches look like a small voice wave
const SECONDS = 9;

export function Quotes() {
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true); // choosing a quote, or pointing at it, stops the change
  const quote = QUOTES[at];

  useEffect(() => {
    if (!auto || !matchMedia(MOTION_OK).matches) return;
    const next = setTimeout(() => setAt((n) => (n + 1) % QUOTES.length), SECONDS * 1000);
    return () => clearTimeout(next);
  }, [at, auto]);
  useGSAP(() => {
    if (matchMedia(MOTION_OK).matches) gsap.from("[data-word]", { opacity: 0, y: 12, duration: 0.5, stagger: 0.025 });
  }, { scope: root, dependencies: [at], revertOnUpdate: true });

  return (
    <figure ref={root} onPointerEnter={() => setAuto(false)} className="grid gap-5">
      <div className="grid min-h-44 content-start gap-3">
        <blockquote key={at} className={cn(headerFont.className, "text-[21px] font-semibold leading-[1.4] lg:text-[23px]")}>
          {`“${quote.text}”`.split(" ").map((w, i) => <span key={i}><span data-word className="inline-block">{w}</span> </span>)}
        </blockquote>
        <figcaption className="text-[15px] leading-relaxed"><b className="font-semibold">{quote.by}</b>, <cite className="not-italic">{quote.from}</cite></figcaption>
      </div>
      <div className="flex items-end gap-1" role="group" aria-label="Choose a quote">
        {QUOTES.map((q, i) => (
          <button key={q.text} type="button" aria-label={`Quote ${i + 1} of ${QUOTES.length}`} aria-pressed={i === at} onClick={() => { setAuto(false); setAt(i); }}
            className="grid h-9 w-6 cursor-pointer place-items-end justify-center rounded-md">
            <span className={cn("w-1.5 rounded-full bg-current transition-opacity duration-300", i === at ? "opacity-100" : "opacity-30 hover:opacity-60")} style={{ height: BAR[i] }} />
          </button>
        ))}
      </div>
    </figure>
  );
}
