"use client";

// "Book a demo": two short steps next to a preview that answers as the visitor's own business.
// Saved by POST /api/v1/public/demo-requests and listed on Admin > Demo requests. The hidden
// "website" field catches bots. The page and campaign (utm_*) travel along as `source`.
import { ArrowLeft, ArrowRight, Check, CircleAlert, Loader2, Phone } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { BRAND } from "@/content/brand";
import { INDUSTRIES } from "@/content/industries";
import { cn } from "@/lib/cn";

import { PanelGlow, whileVisible } from "./fx";
import { gsap, MOTION_OK, useGSAP } from "./gsap";
import { headerFont } from "./page-hero";

const INDUSTRY_OPTIONS = [...INDUSTRIES.map((i) => ({ value: i.form, label: i.name })), { value: "other", label: "Something else" }];
const VOLUME = ["Under 300", "300 to 1,000", "1,000 to 5,000", "Over 5,000"].map((v) => ({ value: v, label: v }));
const EMPTY = { name: "", email: "", phone: "", company: "", industry: "", calls_per_month: "", message: "", website: "" };
type Values = typeof EMPTY;
type Errors = Partial<Record<keyof Values | "_", string>>;
const STEP_ONE: (keyof Values)[] = ["industry", "company", "calls_per_month"];

// The same rules as the server (app/api/v1/demo_requests.py).
const RULES: Partial<Record<keyof Values, (v: string) => string | undefined>> = {
  name: (v) => (v.trim().length < 2 ? "Please enter your name." : undefined),
  email: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) ? undefined : v.trim() ? "That e-mail looks incomplete. It should look like name@business.com." : "Please enter your e-mail address."),
  phone: (v) => (!v.trim() || (/^[+\d ()-]+$/.test(v.trim()) && v.replace(/\D/g, "").length >= 7) ? undefined : "Please enter the full number with its country code, like +1 555 010 0199."),
};

const PANEL = "radial-gradient(70% 70% at 100% 100%, #ffc94d 0%, #ff9d5c 45%, transparent 100%), radial-gradient(70% 70% at 0% 0%, #ff86a5 0%, transparent 90%), #ffa98f";
const INK = "#3a0a1c";
const moves = () => matchMedia(MOTION_OK).matches;

/** Fills in the industry when an industry page's "Book a demo" brought the visitor here. */
function IndustryFromLink({ onRead }: { onRead: (industry: string) => void }) {
  const industry = useSearchParams().get("industry");
  useEffect(() => { if (industry) onRead(industry); }, [industry, onRead]);
  return null;
}

function Choices({ legend, name, value, options, onChange, error }: { legend: string; name: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; error?: string }) {
  return (
    <fieldset data-field={name} className="grid gap-3">
      <legend className="mb-3 text-[16px] font-medium text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <label key={o.value} className={cn("cursor-pointer select-none rounded-full border px-4 py-2.5 text-[15px] font-medium transition-[background-color,border-color,color,scale] duration-200 active:scale-95",
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
            value === o.value ? "border-accent bg-accent text-accent-ink" : "border-border-strong text-ink-2 hover:border-accent hover:text-ink")}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />{o.label}
          </label>
        ))}
      </div>
      {error && <p role="alert" className="text-[15px] font-medium text-err">{error}</p>}
    </fieldset>
  );
}

const BARS = 52;

/** How loud each bar of a spoken line is: words are bursts, vowels are loud, spaces are silence. */
function loudness(text: string, bar: number) {
  const at = (n: number) => {
    const c = text[Math.floor((n / BARS) * text.length)]?.toLowerCase() ?? " ";
    if (/[\s.,?!:;'"]/.test(c)) return 0.07;
    return (/[aeiou\d]/.test(c) ? 0.66 : 0.3) + ((c.charCodeAt(0) * 7 + n * 13) % 10) / 30;
  };
  return Math.min(1, at(bar) * 0.76 + (at(Math.max(0, bar - 1)) + at(Math.min(BARS - 1, bar + 1))) * 0.12);
}

/** The phone call on the left. It uses the visitor's business name and industry as they type, and
 *  its waveform is made from the words being said, so a different name really looks different. */
function Preview({ company, industry }: { company: string; industry: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [speaking, setSpeaking] = useState(-1); // -1: nothing plays (reduced motion)
  const call = INDUSTRIES.find((i) => i.form === industry)?.call;
  const business = company.trim() || "your business";
  const lines = [
    { who: "agent", text: `Thank you for calling ${business}. How can I help?` },
    { who: "caller", text: call?.[1].text ?? "Hi, are you free tomorrow?" },
    { who: "agent", text: call?.[2].text ?? "Yes. I have 11 AM or 4 PM. Which suits you?" },
  ];
  const said = useRef(lines);
  useEffect(() => { said.current = lines; });
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from("[data-say]", { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.2, clearProps: "all" });
      const bars = gsap.utils.toArray<HTMLElement>("[data-bar]", root.current);
      let line = 0, began = performance.now(), last = began;
      setSpeaking(0);
      const stop = whileVisible(root.current, () => {
        const now = performance.now();
        if (now - last > 500) began += now - last; // was off screen: carry on where it stopped
        last = now;
        const text = said.current[line].text;
        const played = (now - began) / (700 + text.length * 48); // about the speed of speech
        if (played > 1.18) { // a short breath before the next person talks
          line = (line + 1) % said.current.length;
          began = now;
          setSpeaking(line);
          return;
        }
        bars.forEach((bar, i) => {
          const away = i - played * BARS;
          const voice = Math.exp((-away * away) / 14) * (0.5 + 0.5 * Math.sin(now / 45 + i * 1.9));
          const level = loudness(text, i);
          bar.style.transform = `scaleY(${Math.min(1, level * (away < 0 ? 0.82 : 0.4) + voice * level * 0.7).toFixed(3)})`;
          bar.style.opacity = away < 0 ? "1" : "0.38";
        });
      });
      return () => { stop(); setSpeaking(-1); };
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [industry], revertOnUpdate: true });
  const caller = lines[speaking]?.who === "caller";
  return (
    <div ref={root} className="grid gap-5 rounded-2xl bg-[#3a0a1c] p-5 text-[#fff1e6] lg:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-[16px] font-semibold">{company.trim() || "Your business"}</span>
        <span className="shrink-0 text-[14px] text-[#ffc9a8]">Preview call</span>
      </div>
      <div className="grid gap-3" aria-hidden>
        <div className={cn("flex h-20 items-center justify-between transition-colors duration-500 lg:h-24", caller ? "text-[#ff8fae]" : "text-[#ffb347]")}>
          {Array.from({ length: BARS }, (_, i) => (
            <span key={i} data-bar className={cn("h-full w-[3px] rounded-full bg-current lg:w-1", i % 2 && "max-sm:hidden")} style={{ transform: `scaleY(${loudness(lines[0].text, i).toFixed(3)})` }} />
          ))}
        </div>
        <p className="h-5 text-[14px] text-[#ffc9a8]">{speaking < 0 ? "" : caller ? "Caller is speaking" : `${BRAND.name} is speaking`}</p>
      </div>
      <div className="grid gap-2.5 text-[15px] leading-snug lg:text-[16px]">
        {lines.map((l, i) => (
          <p key={i} data-say className={cn("max-w-[88%] rounded-2xl px-4 py-2.5 transition-[background-color,box-shadow] duration-500 [overflow-wrap:anywhere]",
            l.who === "agent" ? "justify-self-start rounded-bl-md bg-[#5d1a30]" : "justify-self-end rounded-br-md bg-[#ffd9bd] text-[#3a0a1c]",
            i === speaking && (l.who === "agent" ? "bg-[#7b2440] shadow-[0_0_0_2px_#ffb347]" : "shadow-[0_0_0_2px_#ff8fae]"))}>
            {i === 0 ? <>Thank you for calling <b className="font-semibold">{business}</b>. How can I help?</> : l.text}
          </p>
        ))}
      </div>
    </div>
  );
}

function Success({ v, onAgain }: { v: Values; onAgain: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const industry = INDUSTRIES.find((i) => i.form === v.industry);
  useEffect(() => { root.current?.querySelector("h2")?.focus({ preventScroll: true }); root.current?.scrollIntoView({ block: "nearest", behavior: moves() ? "smooth" : "auto" }); }, []);
  useGSAP(() => {
    if (!moves()) return;
    gsap.timeline()
      .from("[data-disc]", { scale: 0, duration: 0.7, ease: "back.out(1.8)" })
      .fromTo("[data-check]", { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.5, ease: "power2.out" }, 0.4)
      .fromTo("[data-burst]", { autoAlpha: 1, attr: { y1: 38, y2: 38 } }, { attr: { y1: 4, y2: 20 }, duration: 0.6, ease: "expo.out", stagger: { each: 0.012, from: "random" } }, 0.35)
      .to("[data-burst]", { autoAlpha: 0, duration: 0.5 }, 0.95)
      .from("[data-after]", { opacity: 0, y: 22, duration: 0.6, stagger: 0.09 }, 0.55);
  }, { scope: root });
  const next = [
    v.phone.trim() ? `We call you on ${v.phone.trim()} within one working day` : `We e-mail ${v.email.trim()} within one working day`,
    "We set up the agent with your business details",
    "You call it yourself and hear it answer",
  ];
  return (
    <div ref={root} role="status" className="grid justify-items-center gap-6 py-4 text-center lg:py-8">
      <svg viewBox="0 0 200 200" className="size-40 overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <defs><linearGradient id="demo-done" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e23a6b" /><stop offset="0.55" stopColor="#f0642f" /><stop offset="1" stopColor="#ffbe3d" /></linearGradient></defs>
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 18} 100 100)`}><line data-burst x1="100" x2="100" y1="4" y2="20" strokeWidth="6" stroke={["#e23a6b", "#f0642f", "#ffbe3d"][i % 3]} opacity="0" className="invisible" /></g>
        ))}
        <circle data-disc cx="100" cy="100" r="56" fill="url(#demo-done)" style={{ transformOrigin: "100px 100px" }} />
        <path data-check pathLength={1} strokeDasharray="1 1.1" d="M75 102L93 120L127 83" stroke="#fff" strokeWidth="11" />
      </svg>
      <div data-after className="grid gap-3">
        <h2 tabIndex={-1} className={cn(headerFont.className, "text-[clamp(30px,4vw,42px)] font-semibold leading-tight text-ink outline-none")}>Thank you, {v.name.trim().split(" ")[0]}!</h2>
        <p className="text-[18px] text-ink-2">Your demo request is in. Here is what happens next.</p>
      </div>
      <ol data-after className="grid w-full max-w-md text-left">
        {next.map((t, i) => (
          <li key={t} className="flex items-center gap-4 border-t border-border py-4 text-[17px] text-ink [overflow-wrap:anywhere]">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[15px] font-semibold text-accent-text">{i + 1}</span><span className="min-w-0">{t}</span>
          </li>
        ))}
      </ol>
      <div data-after className="flex flex-wrap justify-center gap-3">
        <Button asChild variant="primary" className="h-12 px-6 text-[16px]"><Link href={industry ? `/industries/${industry.slug}` : "/industries"}>See it for {industry ? industry.name.toLowerCase() : "your industry"} <ArrowRight /></Link></Button>
        <Button asChild className="h-12 px-6 text-[16px]"><Link href="/pricing">See pricing</Link></Button>
      </div>
      <button data-after type="button" onClick={onAgain} className="text-[15px] text-ink-2 underline underline-offset-4 hover:text-ink">Send another request</button>
    </div>
  );
}

export function DemoBooking() {
  const root = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const moved = useRef(false); // no entrance and no focus jump on the first render
  const set = (k: keyof Values, value: string) => {
    setV((old) => ({ ...old, [k]: value }));
    // Once a field is marked wrong, it clears the moment it becomes right.
    if (errors[k] && !RULES[k]?.(value)) setErrors((old) => ({ ...old, [k]: undefined }));
  };
  const readIndustry = useCallback((industry: string) => setV((old) => ({ ...old, industry })), []);

  const go = (to: number) => { moved.current = true; setStep(to); };
  useGSAP(() => {
    if (!moved.current) return;
    if (moves()) gsap.from("[data-step] > *", { x: step === 2 ? 44 : -44, autoAlpha: 0, duration: 0.5, stagger: 0.05, clearProps: "all" });
    root.current?.querySelector<HTMLElement>("[data-step-title]")?.focus({ preventScroll: true });
    // On a phone the button sits far below the title of the next step.
    if (root.current && root.current.getBoundingClientRect().top < 0) root.current.scrollIntoView({ behavior: moves() ? "smooth" : "auto" });
  }, { scope: root, dependencies: [step] });

  /** Marks the wrong fields, shakes them, and puts the cursor in the first one. */
  const fail = (found: Errors) => {
    setErrors(found);
    requestAnimationFrame(() => {
      const wrong = Object.keys(found).map((k) => root.current?.querySelector<HTMLElement>(`[data-field="${k}"]`)).filter((e) => !!e);
      if (moves()) gsap.fromTo(wrong, { x: 0 }, { keyframes: { x: [0, -10, 9, -7, 5, -2, 0] }, duration: 0.5, ease: "none", stagger: 0.06 });
      wrong[0]?.querySelector<HTMLElement>("input, textarea, a")?.focus();
    });
  };
  // Only fields with a rule of their own: clearing a server's message here would move the button
  // away under the visitor's click.
  const checkOne = (k: keyof Values) => { if (v[k] && RULES[k]) setErrors((old) => ({ ...old, [k]: RULES[k]?.(v[k]) })); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) { go(2); return; }
    const found = Object.fromEntries((["name", "email", "phone"] as const).map((k) => [k, RULES[k]?.(v[k])]).filter(([, m]) => m)) as Errors;
    if (Object.keys(found).length) { fail(found); return; }
    setErrors({});
    setBusy(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const source = [window.location.pathname, ...["plan", "utm_source", "utm_medium", "utm_campaign"].map((k) => params.get(k) && `${k}=${params.get(k)}`)]
        .filter(Boolean).join(" ").slice(0, 200);
      const res = await fetch("/api/v1/public/demo-requests", {
        // The skip header only matters when the API sits behind a free ngrok tunnel (development).
        method: "POST", headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "1" }, body: JSON.stringify({ ...v, source }),
      });
      if (res.ok) { setDone(true); return; }
      const body = await res.json().catch(() => null);
      const fields = (body?.error?.details?.fields ?? []) as { field: keyof Values; message: string }[];
      if (fields.some((f) => STEP_ONE.includes(f.field))) setStep(1);
      fail(fields.length ? Object.fromEntries(fields.map((f) => [f.field, f.message])) : { _: body?.error?.message ?? "Something went wrong on our side. Your answers are still here: please try again." });
    } catch {
      fail({ _: "We could not send it. Your answers are still here: check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  const text = (k: "name" | "email" | "phone" | "company", label: string, props: React.InputHTMLAttributes<HTMLInputElement>, optional?: boolean, help?: string) => {
    const good = !!v[k].trim() && !RULES[k]?.(v[k]);
    return (
      <div data-field={k}>
        <Field label={<span className="text-[16px] text-ink">{label}</span>} optional={optional} error={errors[k]} help={help} className="gap-2 [&_[role=alert]]:text-[15px]">
          <div className="relative">
            <Input {...props} value={v[k]} onChange={(e) => set(k, e.target.value)} onBlur={() => checkOne(k)} className="h-13 rounded-xl px-4 pr-12 text-[16px]" />
            <span className={cn("pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 transition-[scale,opacity] duration-300", good || errors[k] ? "scale-100 opacity-100" : "scale-0 opacity-0")} aria-hidden>
              {errors[k] ? <CircleAlert className="size-5 text-err" /> : <Check className="size-5 text-ok" strokeWidth={3} />}
            </span>
          </div>
        </Field>
      </div>
    );
  };

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_1.1fr]">
      <Suspense><IndustryFromLink onRead={readIndustry} /></Suspense>
      <div data-cursor={INK} className="relative flex flex-col justify-between gap-10 overflow-hidden rounded-3xl p-7 lg:p-11" style={{ background: PANEL, color: INK }}>
        <PanelGlow color="rgb(255 240 200 / 0.6)" />
        <div className="relative grid gap-5">
          <h1 data-split data-split-now className={cn(headerFont.className, "text-[clamp(36px,4.6vw,58px)] font-semibold leading-[1.14] tracking-[-0.025em]")}>Hear it answer for your business.</h1>
          <p data-reveal className="max-w-md text-[18px] font-medium leading-relaxed">In 20 minutes we set up an agent with your business details and you call it yourself.</p>
        </div>
        <div data-reveal className="relative"><Preview company={v.company} industry={v.industry} /></div>
      </div>

      <div ref={root} data-reveal className="flex scroll-mt-20 flex-col justify-center overflow-hidden rounded-3xl border border-border bg-surface p-6 sm:p-8 lg:p-11">
        {done ? <Success v={v} onAgain={() => { setV(EMPTY); setErrors({}); setStep(1); setDone(false); moved.current = false; }} /> : (
          <form noValidate onSubmit={submit} className="grid gap-8">
            <div className="grid gap-3">
              <p className="text-[15px] text-ink-2">Step {step} of 2</p>
              <div className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden><div className={cn("h-full origin-left rounded-full bg-[linear-gradient(90deg,#e23a6b,#f0642f,#ffbe3d)] transition-transform duration-700 ease-out", step === 1 ? "scale-x-50" : "scale-x-100")} /></div>
            </div>
            {errors._ && (
              <div data-field="_" role="alert" className="grid gap-2 rounded-xl bg-err-soft p-4 text-[16px] text-ink">
                <p className="flex gap-2.5 font-medium"><CircleAlert className="mt-0.5 size-5 shrink-0 text-err" aria-hidden />{errors._}</p>
                <p className="pl-7.5">Or write to <a href={`mailto:${BRAND.salesEmail}`} className="font-medium underline underline-offset-4">{BRAND.salesEmail}</a>.</p>
              </div>
            )}
            {step === 1 ? (
              <div key="1" data-step className="grid gap-8">
                <h2 data-step-title tabIndex={-1} className={cn(headerFont.className, "text-[30px] font-semibold leading-tight text-ink outline-none")}>Tell us about your business</h2>
                <Choices legend="What do you do?" name="industry" value={v.industry} options={INDUSTRY_OPTIONS} onChange={(x) => set("industry", x)} error={errors.industry} />
                {text("company", "Business name", { autoComplete: "organization", maxLength: 120, placeholder: "Watch the preview use it" }, true)}
                <Choices legend="Calls you get in a month" name="calls_per_month" value={v.calls_per_month} options={VOLUME} onChange={(x) => set("calls_per_month", x)} error={errors.calls_per_month} />
                <Button type="submit" variant="primary" className="h-13 w-full rounded-xl text-[17px]">Continue <ArrowRight /></Button>
              </div>
            ) : (
              <div key="2" data-step className="grid gap-6">
                <h2 data-step-title tabIndex={-1} className={cn(headerFont.className, "text-[30px] font-semibold leading-tight text-ink outline-none")}>Where can we reach you?</h2>
                {text("name", "Your name", { autoComplete: "name", maxLength: 100 })}
                {text("email", "Work e-mail", { type: "email", autoComplete: "email", maxLength: 200 })}
                {text("phone", "Phone", { type: "tel", autoComplete: "tel", maxLength: 32, placeholder: "+1 555 010 0199" }, true, "Add it if you would like us to call you.")}
                <div data-field="message">
                  <Field label={<span className="text-[16px] text-ink">What should the agent do?</span>} optional error={errors.message} className="gap-2">
                    <Textarea rows={3} maxLength={1000} placeholder="For example: book appointments, answer price questions, take messages after 7 PM." value={v.message} onChange={(e) => set("message", e.target.value)} className="rounded-xl px-4 py-3 text-[16px]" />
                  </Field>
                </div>
                <div className="flex gap-3">
                  <Button type="button" onClick={() => go(1)} disabled={busy} aria-label="Back to step 1" className="h-13 w-13 shrink-0 rounded-xl px-0"><ArrowLeft /></Button>
                  <Button type="submit" variant="primary" disabled={busy} aria-busy={busy || undefined} className="h-13 flex-1 rounded-xl text-[17px]">{busy ? <><Loader2 className="animate-spin" aria-hidden />Sending…</> : "Book my free demo"}</Button>
                </div>
                <p className="text-center text-[15px] leading-relaxed text-ink-2">Free, 20 minutes, no card needed. We only use your details to contact you about the demo.</p>
              </div>
            )}
            {/* Hidden from people; bots fill it in. */}
            <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
              <label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} /></label>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/** For people who would rather talk than fill in a form. */
export function CallInstead() {
  return (
    <div data-reveal className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-border bg-surface p-7 lg:px-11 lg:py-9">
      <p className={cn(headerFont.className, "text-[26px] font-semibold leading-tight text-ink")}>Would you rather talk now?</p>
      <div className="flex flex-wrap gap-3">
        {BRAND.phones.map((p) => (
          <Button key={p.country} asChild className="h-13 rounded-xl px-5 text-[16px]"><a href={`tel:${p.number.replace(/\s/g, "")}`}><Phone />{p.country === "United Arab Emirates" ? "UAE" : p.country}: {p.number}</a></Button>
        ))}
      </div>
    </div>
  );
}
