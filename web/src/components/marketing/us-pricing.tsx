"use client";

// The Pricing page's plans for US clients, with a calculator that points to the plan that costs
// the visitor least. The recommendation is plain arithmetic: it never favours a dearer plan.
// Checkout still bills the rupee plans in sections.tsx, so these buttons lead to a demo.
import { Check } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

import { PanelGlow } from "./fx";
import { gsap, MOTION_OK } from "./gsap";
import { headerFont } from "./page-hero";

const PLANS = [
  { key: "starter", name: "Starter", best: "Small businesses with one line", monthly: 199, setup: 299, minutes: 1000, atOnce: 2, extra: 0.2,
    gets: ["E-mail support"],
    setupGets: "Your phone number, your business details taught to the AI, and test calls.",
    look: { background: "radial-gradient(90% 60% at 100% 0%, #ffd9a8 0%, transparent 75%), linear-gradient(170deg, #fdf0df, #f8dfcb)", ink: "#24130d", accent: "#9c2f0c", button: "#24130d", buttonInk: "#fff5e6", glow: "rgb(255 190 120 / 0.45)" } },
  { key: "growth", name: "Growth", best: "Busy businesses and multiple staff", monthly: 499, setup: 499, minutes: 4000, atOnce: 5, extra: 0.15,
    gets: ["Priority e-mail support"],
    setupGets: "Everything in Starter setup, plus your calendar and sheet connected.",
    look: { background: "radial-gradient(60% 34% at 100% 0%, #ffb52e 0%, #ee6a1f 45%, transparent 100%), linear-gradient(165deg, #c43517, #7a1022 85%)", ink: "#fff5e6", accent: "#ffd84d", button: "#ffd84d", buttonInk: "#3a0b12", glow: "rgb(255 122 48 / 0.3)" } },
  { key: "enterprise", name: "Enterprise", best: "Chains and call-heavy teams", monthly: 1499, setup: 1499, minutes: 15000, atOnce: 20, extra: 0.12,
    gets: ["Priority e-mail support", "Custom agent behaviour", "Guided onboarding"],
    setupGets: "Everything in Growth setup, plus custom call flows and staff training.",
    look: { background: "radial-gradient(80% 45% at 100% 100%, #7c2318 0%, transparent 90%), linear-gradient(165deg, #35151c, #170b10)", ink: "#f8ece4", accent: "#ffac85", button: "#f8ece4", buttonInk: "#2a1016", glow: "rgb(224 77 31 / 0.3)" } },
];
type Plan = (typeof PLANS)[number];

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const costOf = (p: Plan, minutes: number) => p.monthly + Math.max(0, minutes - p.minutes) * p.extra;

/** A dollar amount that rolls to its new value. */
function Rolling({ value }: { value: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useEffect(() => {
    const show = () => { if (el.current) el.current.textContent = usd(shown.current); };
    if (!matchMedia(MOTION_OK).matches) { shown.current = value; show(); return; }
    const box = { v: shown.current };
    const tween = gsap.to(box, { v: value, duration: 0.5, ease: "power2.out", onUpdate: () => { shown.current = box.v; show(); } });
    return () => { tween.kill(); };
  }, [value]);
  return <span ref={el} className="tabular-nums">{usd(value)}</span>;
}

function Slider({ label, value, shown, min, max, step = 1, onChange }: { label: string; value: number; shown: string; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="grid gap-3">
      <span className="flex items-baseline justify-between gap-4 text-[16px]"><span className="text-ink-2">{label}</span><span className="text-[20px] font-semibold tabular-nums text-ink">{shown}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={shown} onChange={(e) => onChange(Number(e.target.value))}
        className="h-6 w-full cursor-pointer accent-accent" />
    </label>
  );
}

function PlanCard({ plan: p, fits }: { plan: Plan; fits: boolean }) {
  const rows = [
    ["Call minutes a month", p.minutes.toLocaleString("en-US")], ["Calls at the same time", String(p.atOnce)], ["Extra minute", `$${p.extra.toFixed(2)}`],
    ["One-time setup", usd(p.setup)], ["First payment", usd(p.monthly + p.setup)],
  ];
  return (
    <article data-cursor={p.look.ink} aria-current={fits || undefined} style={{ background: p.look.background, color: p.look.ink }}
      className={cn("relative flex h-full flex-col gap-7 overflow-hidden rounded-3xl p-7 transition-[transform,box-shadow] duration-500 ease-out lg:p-9",
        fits ? "shadow-[0_0_0_3px_var(--bg),0_0_0_6px_#ff8a2b,0_30px_70px_-30px_rgb(196_53_23/0.7)] lg:-translate-y-4" : "hover:-translate-y-1.5")}>
      <PanelGlow color={p.look.glow} />
      <div className="relative grid gap-2">
        <div className="flex h-8 items-center">
          {fits && <motion.span layoutId="best-fit" transition={{ type: "spring", stiffness: 260, damping: 26 }} className="rounded-full bg-[#ffd84d] px-3.5 py-1 text-[14px] font-semibold text-[#3a0b12]">Best fit for your calls</motion.span>}
        </div>
        <h2 className={cn(headerFont.className, "text-[30px] font-semibold leading-tight")}>{p.name}</h2>
        <p className="text-[16px] opacity-90">{p.best}</p>
      </div>
      <div className="relative">
        <p className="flex items-baseline gap-2"><span className={cn(headerFont.className, "text-[60px] font-semibold leading-none tracking-[-0.03em]")}>{usd(p.monthly)}</span><span className="text-[16px] opacity-90">/ month</span></p>
        <p className="mt-3 text-[16px] font-medium" style={{ color: p.look.accent }}>About {usd(p.monthly / 30)} a day, answering 24/7</p>
      </div>
      <Link href={`/demo?plan=${p.key}`} style={{ background: p.look.button, color: p.look.buttonInk }}
        className="relative grid h-12 place-items-center rounded-xl text-[16px] font-semibold transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]">Book a demo</Link>
      <dl className="relative grid">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-t border-current/20 py-2.5 text-[16px]"><dt className="opacity-90">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <ul className="relative grid gap-2.5 text-[16px]">
        {["Every feature included", ...p.gets].map((g) => <li key={g} className="flex gap-2.5"><Check className="mt-1 size-4 shrink-0" style={{ color: p.look.accent }} aria-hidden />{g}</li>)}
      </ul>
      <p className="relative mt-auto border-t border-current/20 pt-5 text-[15px] leading-relaxed opacity-90"><b className="font-semibold">Setup includes:</b> {p.setupGets}</p>
    </article>
  );
}

export function UsPricing() {
  const [calls, setCalls] = useState(40);
  const [length, setLength] = useState(3);
  const [worth, setWorth] = useState(100);
  const minutes = calls * length * 30;
  const best = PLANS.reduce((a, b) => (costOf(b, minutes) < costOf(a, minutes) ? b : a));
  const cost = costOf(best, minutes);
  const customers = Math.ceil(cost / worth);
  const over = Math.max(0, minutes - best.minutes);
  return (
    <MotionConfig reducedMotion="user">
      <div className="grid gap-14 lg:gap-20">
        <section data-reveal aria-labelledby="fit-title" className="grid gap-10 rounded-3xl border border-border bg-surface p-7 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:p-12">
          <div className="grid content-start gap-8">
            <h2 id="fit-title" className={cn(headerFont.className, "text-[clamp(26px,2.6vw,34px)] font-semibold leading-tight text-ink")}>Find the plan that costs you least</h2>
            <Slider label="Calls you get in a day" value={calls} shown={String(calls)} min={2} max={250} onChange={setCalls} />
            <Slider label="Length of a usual call" value={length} shown={`${length} min`} min={1} max={10} onChange={setLength} />
            <Slider label="What a new customer is worth" value={worth} shown={usd(worth)} min={20} max={1000} step={10} onChange={setWorth} />
          </div>
          <div className="grid content-center gap-5 lg:border-l lg:border-border lg:pl-16" aria-live="polite">
            <p className="text-[17px] text-ink-2">For about {minutes.toLocaleString("en-US")} minutes a month, your best fit is</p>
            <p className={cn(headerFont.className, "text-[44px] font-semibold leading-none text-accent-text")}>{best.name}</p>
            <p className="text-[17px] text-ink-2"><span className="text-[28px] font-semibold text-ink"><Rolling value={cost} /></span> a month{over > 0 && `, with ${over.toLocaleString("en-US")} extra minutes`}</p>
            <p className="border-t border-border pt-5 text-[17px] leading-relaxed text-ink-2"><b className="font-semibold text-ink">{customers} new {customers === 1 ? "customer" : "customers"}</b> a month would cover it. Setup is a separate, one-time fee.</p>
          </div>
        </section>
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          {PLANS.map((p) => <div key={p.key} data-reveal><PlanCard plan={p} fits={p === best} /></div>)}
        </div>
      </div>
    </MotionConfig>
  );
}
