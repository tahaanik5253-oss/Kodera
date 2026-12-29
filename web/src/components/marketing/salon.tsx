// The Salons & spas page's own sections: the story in two pictures, before and after.
// The people are AI-generated, so nothing here may present them as real customers.
import { ArrowRight, Check, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import booked from "@/assets/salon/booked.webp";
import busy from "@/assets/salon/busy.webp";
import { BrandMark } from "@/components/brand-mark";
import { BRAND } from "@/content/brand";
import type { Industry } from "@/content/industries";
import { cn } from "@/lib/cn";

import { PanelGlow, VoiceCursor } from "./fx";
import { LiveCall } from "./live-call";
import { headerFont } from "./page-hero";
import { BookedCard, RingingCard } from "./salon-cards";
import { Container } from "./sections";

const HERO = "radial-gradient(55% 80% at 78% 55%, #ffc24a 0%, #ff8d3a 45%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #e8546a 0%, transparent 85%), #f26a45";
const BEFORE = "radial-gradient(70% 80% at 50% 45%, #d9909a 0%, transparent 90%), linear-gradient(170deg, #a34a62, #5c1f38)";
const TITLE = cn(headerFont.className, "font-semibold tracking-[-0.025em]");
const H2 = cn(TITLE, "text-[clamp(30px,3.8vw,48px)] leading-[1.18] text-ink");

export function SalonSections({ industry: i }: { industry: Industry }) {
  return (
    <>
      <VoiceCursor />
      <section className="pb-20 pt-24 lg:pb-28">
        <Container>
          <div data-cursor="#2a0d12" className="relative grid overflow-hidden rounded-3xl text-[#2a0d12] lg:grid-cols-[1fr_1.05fr]" style={{ background: HERO }}>
            <PanelGlow color="rgb(255 226 150 / 0.55)" />
            <div className="relative grid content-center justify-items-start gap-6 px-7 pt-12 lg:py-16 lg:pl-14 lg:pr-0">
              <p data-reveal className="text-[17px] font-semibold">{i.name}</p>
              <h1 data-split data-split-now className={cn(TITLE, "text-[clamp(38px,5vw,66px)] leading-[1.12]")}>{i.headline}</h1>
              <p data-reveal className="max-w-lg text-[18px] font-medium leading-[1.6] lg:text-[19px]">{i.sub}</p>
              <div data-reveal className="flex flex-wrap gap-3">
                <Link href={`/demo?industry=${i.form}`} className="flex h-12 items-center gap-2 rounded-xl bg-[#2a0d12] px-6 text-[16px] font-semibold text-[#fff5e6] transition-transform duration-300 hover:scale-[1.03]">Book a free demo <ArrowRight className="size-4" aria-hidden /></Link>
                <Link href="/pricing" className="flex h-12 items-center rounded-xl border-2 border-[#2a0d12] px-6 text-[16px] font-semibold transition-colors hover:bg-[#2a0d12] hover:text-[#fff5e6]">See pricing</Link>
              </div>
            </div>
            <div data-reveal className="relative mt-36 self-end px-3 lg:mt-14 lg:px-0 lg:pr-6">
              <Image src={booked} alt="A smiling barber cuts a client's hair while his phone shows a new booking" priority sizes="(min-width: 1024px) 580px, 95vw" className="block h-auto w-full" />
              <BookedCard mark={<BrandMark className="size-9 shrink-0 lg:size-10" />} name={BRAND.name} />
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-border bg-surface-2 py-20 lg:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div data-reveal data-cursor="#fff0ec" className="relative overflow-hidden rounded-3xl px-4 pt-14" style={{ background: BEFORE }}>
            <PanelGlow color="rgb(255 190 180 / 0.4)" />
            <Image src={busy} alt="A barber with scissors and comb in his hands struggles to hold a phone on his shoulder" sizes="(min-width: 1024px) 520px, 95vw" className="relative block h-auto w-full" />
            <RingingCard />
          </div>
          <div className="grid gap-8">
            <h2 data-split className={H2}>Sound familiar?</h2>
            <ul className="grid">
              {i.pains.map((p) => (
                <li key={p} data-reveal className="flex items-center gap-5 border-t border-border py-6 text-[19px] font-medium leading-snug text-ink lg:text-[21px]">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-err-soft text-err"><X className="size-5" aria-hidden /></span>{p}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="py-20 lg:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div className="grid gap-8">
            <h2 data-split className={H2}>What your agent does.</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {i.jobs.map((j) => (
                <li key={j.title} data-reveal data-spot className="grid content-start gap-3 rounded-2xl border border-border bg-surface p-6">
                  <Check className="size-6 text-accent-text" aria-hidden />
                  <h3 className={cn(headerFont.className, "text-[21px] font-semibold leading-snug text-ink")}>{j.title}</h3>
                  <p className="text-[16px] leading-relaxed text-ink-2">{j.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal><LiveCall calls={[{ label: i.name, business: `${i.name}: an example call`, turns: i.call }]} /></div>
        </Container>
      </section>
    </>
  );
}
