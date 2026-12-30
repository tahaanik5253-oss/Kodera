// An industry page told in two pictures, before and after. Each industry has its own colours.
// The people are AI-generated, so nothing here may present them as real customers.
import { ArrowRight, Check, ShieldCheck, X } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import autoAfter from "@/assets/industries/auto-service-after.webp";
import autoBefore from "@/assets/industries/auto-service-before.webp";
import ownersAfter from "@/assets/industries/business-owners-after.webp";
import ownersBefore from "@/assets/industries/business-owners-before.webp";
import clinicsAfter from "@/assets/industries/clinics-after.webp";
import clinicsBefore from "@/assets/industries/clinics-before.webp";
import schoolAfter from "@/assets/industries/education-after.webp";
import schoolBefore from "@/assets/industries/education-before.webp";
import hotelAfter from "@/assets/industries/hotels-after.webp";
import hotelBefore from "@/assets/industries/hotels-before.webp";
import legalAfter from "@/assets/industries/legal-after.webp";
import legalBefore from "@/assets/industries/legal-before.webp";
import manufacturersAfter from "@/assets/industries/manufacturers-after.webp";
import manufacturersBefore from "@/assets/industries/manufacturers-before.webp";
import estateAfter from "@/assets/industries/real-estate-after.webp";
import estateBefore from "@/assets/industries/real-estate-before.webp";
import foodAfter from "@/assets/industries/restaurants-after.webp";
import foodBefore from "@/assets/industries/restaurants-before.webp";
import booked from "@/assets/salon/booked.webp";
import busy from "@/assets/salon/busy.webp";
import { BrandMark } from "@/components/brand-mark";
import { BRAND } from "@/content/brand";
import type { Industry } from "@/content/industries";
import { cn } from "@/lib/cn";

import { PanelGlow, VoiceCursor } from "./fx";
import { LiveCall } from "./live-call";
import { headerFont } from "./page-hero";
import { BookedCard, RingingCard } from "./industry-cards";
import { Container } from "./sections";
import { SecurityBanner } from "./visuals";

type Story = {
  after: StaticImageData; afterAlt: string; before: StaticImageData; beforeAlt: string;
  hero: string; heroGlow: string; ink: string; paper: string; // paper: text on an ink button
  past: string; pastGlow: string; // the "before" panel
  booked: { title: string; body: string };
  salon?: boolean; // the first page: its pictures were cropped differently
  group?: boolean; // several people: a wider picture
  low?: boolean; // the card goes beside the sleeve, because a face is where it usually sits
  hipaa?: boolean; // patient data: say how it is protected
};

const DARK = "#2b0c12", LIGHT = "#fff5ea";

// One story per industry with pictures. An industry without one keeps the plain layout.
export const STORIES: Record<string, Story> = {
  clinics: {
    after: clinicsAfter, afterAlt: "A smiling doctor with a stethoscope reassures a patient",
    before: clinicsBefore, beforeAlt: "A stressed doctor argues on the phone",
    hero: "radial-gradient(52% 78% at 76% 52%, #ff86a8 0%, #e0437a 50%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #6d0b32 0%, transparent 90%), #ad1450",
    heroGlow: "rgb(255 190 205 / 0.35)", ink: LIGHT, paper: "#9a1048",
    past: "radial-gradient(70% 80% at 50% 45%, #a8506e 0%, transparent 90%), linear-gradient(170deg, #6f1c3e, #320a1e)", pastGlow: "rgb(255 170 195 / 0.35)",
    booked: { title: "Patient booked!", body: `${BRAND.name} answered and booked the visit while you were with a patient.` }, low: true, hipaa: true,
  },
  hotels: {
    after: hotelAfter, afterAlt: "A smiling hotel host welcomes a guest and hands over a suitcase",
    before: hotelBefore, beforeAlt: "A stressed hotel host with a suitcase argues on the phone",
    hero: "radial-gradient(50% 75% at 76% 50%, #ffb548 0%, #d9771f 50%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #4a1a08 0%, transparent 90%), #96410f",
    heroGlow: "rgb(255 215 140 / 0.35)", ink: LIGHT, paper: "#7a3209",
    past: "radial-gradient(70% 80% at 50% 45%, #c08a5e 0%, transparent 90%), linear-gradient(170deg, #7a4424, #371a0c)", pastGlow: "rgb(255 215 170 / 0.35)",
    booked: { title: "Room request in!", body: `${BRAND.name} answered a guest and noted the dates for your team to confirm.` },
  },
  education: {
    after: schoolAfter, afterAlt: "A smiling teacher with an open book talks with two happy students",
    before: schoolBefore, beforeAlt: "A stressed teacher on the phone while three students wait for help",
    hero: "radial-gradient(55% 80% at 76% 55%, #ffe3cf 0%, #ffb3b0 50%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #ffb24a 0%, transparent 85%), #ff86a2",
    heroGlow: "rgb(255 245 230 / 0.5)", ink: DARK, paper: LIGHT,
    past: "radial-gradient(70% 80% at 50% 45%, #e58a72 0%, transparent 90%), linear-gradient(170deg, #b44a40, #64201f)", pastGlow: "rgb(255 205 180 / 0.4)",
    booked: { title: "Campus visit booked!", body: `${BRAND.name} answered a parent and booked the visit while you were teaching.` }, group: true,
  },
  legal: {
    after: legalAfter, afterAlt: "A smiling lawyer in a robe shakes hands with a client",
    before: legalBefore, beforeAlt: "A lawyer in a robe argues on the phone while a worried client waits",
    hero: "radial-gradient(55% 80% at 76% 50%, #fff3dc 0%, #ffdcae 55%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #f08a5a 0%, transparent 85%), #fbc48c",
    heroGlow: "rgb(255 252 240 / 0.55)", ink: DARK, paper: LIGHT,
    past: "radial-gradient(70% 80% at 50% 45%, #d8937e 0%, transparent 90%), linear-gradient(170deg, #9c4a48, #54201f)", pastGlow: "rgb(255 215 195 / 0.4)",
    booked: { title: "Consultation booked!", body: `${BRAND.name} answered a new client and booked the first consultation.` }, low: true,
  },
  salons: {
    after: booked, afterAlt: "A smiling barber cuts a client's hair while his phone shows a new booking",
    before: busy, beforeAlt: "A barber with scissors and comb in his hands struggles to hold a phone on his shoulder",
    hero: "radial-gradient(55% 80% at 78% 55%, #ffc24a 0%, #ff8d3a 45%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #e8546a 0%, transparent 85%), #f26a45",
    heroGlow: "rgb(255 226 150 / 0.55)", ink: "#2a0d12", paper: "#fff5e6",
    past: "radial-gradient(70% 80% at 50% 45%, #d9909a 0%, transparent 90%), linear-gradient(170deg, #a34a62, #5c1f38)", pastGlow: "rgb(255 190 180 / 0.4)",
    booked: { title: "Booking confirmed!", body: `Your client’s appointment has been booked with ${BRAND.name}.` }, salon: true,
  },
  manufacturers: {
    after: manufacturersAfter, afterAlt: "A smiling manufacturer in a work jacket raises his fist and holds a tablet",
    before: manufacturersBefore, beforeAlt: "A stressed manufacturer in a work jacket argues on the phone",
    hero: "radial-gradient(50% 75% at 76% 50%, #ff8a4a 0%, #e2492a 50%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #8d0f3c 0%, transparent 85%), #b42a1c",
    heroGlow: "rgb(255 170 110 / 0.35)", ink: LIGHT, paper: "#7a1026",
    past: "radial-gradient(70% 80% at 50% 45%, #c4667a 0%, transparent 90%), linear-gradient(170deg, #8a2444, #430c22)", pastGlow: "rgb(255 170 170 / 0.35)",
    booked: { title: "Sales call booked!", body: `${BRAND.name} answered a new buyer and booked the call with your sales team.` },
  },
  "business-owners": {
    after: ownersAfter, afterAlt: "A smiling business owner in a suit raises his fist and carries a laptop",
    before: ownersBefore, beforeAlt: "A tired business owner holds his head over his laptop",
    hero: "radial-gradient(55% 80% at 76% 50%, #ffe08a 0%, #ffc07a 50%, transparent 100%), radial-gradient(65% 100% at 0% 0%, #ff94b4 0%, transparent 90%), #ffab98",
    heroGlow: "rgb(255 246 205 / 0.55)", ink: DARK, paper: LIGHT,
    past: "radial-gradient(70% 80% at 50% 45%, #e8a08a 0%, transparent 90%), linear-gradient(170deg, #c2607a, #7a2a4a)", pastGlow: "rgb(255 210 190 / 0.4)",
    booked: { title: "Appointment booked!", body: `${BRAND.name} answered while you were busy and booked your new customer.` },
  },
  "auto-service": {
    after: autoAfter, afterAlt: "A smiling mechanic on the phone gives a thumbs up",
    before: autoBefore, beforeAlt: "A stressed mechanic with a handful of tools struggles with a phone call",
    hero: "radial-gradient(48% 72% at 76% 50%, #e0506a 0%, #a81e40 52%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #2f060f 0%, transparent 90%), #5e0f26",
    heroGlow: "rgb(255 140 150 / 0.3)", ink: LIGHT, paper: "#5e0f26",
    past: "radial-gradient(70% 80% at 50% 45%, #c98a72 0%, transparent 90%), linear-gradient(170deg, #8f4330, #45160f)", pastGlow: "rgb(255 200 160 / 0.35)",
    booked: { title: "Service slot booked!", body: `${BRAND.name} took the call and booked the car in for its service.` },
  },
  "real-estate": {
    after: estateAfter, afterAlt: "A smiling property agent shows a model of a building to a happy couple",
    before: estateBefore, beforeAlt: "A property agent argues on the phone while two clients wait impatiently",
    hero: "radial-gradient(55% 80% at 76% 55%, #fff0a8 0%, #ffd45e 50%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #f28a2a 0%, transparent 90%), #fbb93c",
    heroGlow: "rgb(255 250 210 / 0.55)", ink: DARK, paper: LIGHT,
    past: "radial-gradient(70% 80% at 50% 45%, #dba765 0%, transparent 90%), linear-gradient(170deg, #a8652a, #5a2c10)", pastGlow: "rgb(255 225 170 / 0.4)",
    booked: { title: "Site visit booked!", body: `${BRAND.name} answered a buyer and booked a visit to your property.` }, group: true,
  },
  restaurants: {
    after: foodAfter, afterAlt: "A smiling chef hands a plate of food to a guest",
    before: foodBefore, beforeAlt: "A stressed chef takes a phone call over a steaming pot",
    hero: "radial-gradient(48% 72% at 76% 50%, #f2503c 0%, #d42a26 52%, transparent 100%), radial-gradient(60% 100% at 0% 100%, #7f1010 0%, transparent 90%), #b51a1c",
    heroGlow: "rgb(255 160 120 / 0.35)", ink: LIGHT, paper: "#8a1212",
    past: "radial-gradient(70% 80% at 50% 45%, #b8584c 0%, transparent 90%), linear-gradient(170deg, #7d2320, #3a0c0e)", pastGlow: "rgb(255 180 150 / 0.35)",
    booked: { title: "Table booked!", body: `${BRAND.name} took the call and booked the table, even in the dinner rush.` },
  },
};

const TITLE = cn(headerFont.className, "font-semibold tracking-[-0.025em]");
const H2 = cn(TITLE, "text-[clamp(30px,3.8vw,48px)] leading-[1.18] text-ink");

export function IndustryStory({ industry: i, story: s }: { industry: Industry; story: Story }) {
  return (
    <>
      <VoiceCursor />
      <section className="pb-20 pt-24 lg:pb-28">
        <Container>
          <div data-cursor={s.ink} className="relative grid overflow-hidden rounded-3xl lg:grid-cols-[1fr_1.05fr]" style={{ background: s.hero, color: s.ink }}>
            <PanelGlow color={s.heroGlow} />
            <div className="relative grid content-center justify-items-start gap-6 px-7 pt-12 lg:py-16 lg:pl-14 lg:pr-0">
              <p data-reveal className="text-[17px] font-semibold">{i.name}</p>
              <h1 data-split data-split-now className={cn(TITLE, "text-[clamp(38px,5vw,66px)] leading-[1.12]")}>{i.headline}</h1>
              {s.hipaa && <p data-reveal className="flex items-center gap-2.5 text-[17px] font-semibold"><ShieldCheck className="size-6" aria-hidden />Built to HIPAA standards</p>}
              <p data-reveal className="max-w-lg text-[18px] font-medium leading-[1.6] lg:text-[19px]">{i.sub}</p>
              <div data-reveal className="flex flex-wrap gap-3">
                <Link href={`/demo?industry=${i.form}`} className="flex h-12 items-center gap-2 rounded-xl px-6 text-[16px] font-semibold transition-transform duration-300 hover:scale-[1.03]" style={{ background: s.ink, color: s.paper }}>Book a free demo <ArrowRight className="size-4" aria-hidden /></Link>
                <Link href="/pricing" className="flex h-12 items-center rounded-xl border-2 border-current px-6 text-[16px] font-semibold transition-transform duration-300 hover:scale-[1.03]">See pricing</Link>
              </div>
            </div>
            <div data-reveal className={cn("relative mt-36 self-end lg:mt-14", s.salon ? "px-3 lg:px-0 lg:pr-6" : s.group ? "pl-3 lg:pl-0" : "ml-auto w-[88%] lg:w-[84%]")}>
              <Image src={s.after} alt={s.afterAlt} priority sizes="(min-width: 1024px) 580px, 95vw" className="block h-auto w-full" />
              <BookedCard mark={<BrandMark className="size-9 shrink-0 lg:size-10" />} {...s.booked} className={s.salon ? "lg:-left-6 lg:w-[43%] lg:max-w-[250px]" : cn(!s.group && "-left-4", s.low ? "lg:-left-28 lg:bottom-[5%] lg:top-auto lg:w-[240px]" : "lg:-left-24 lg:w-[240px]")} />
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-border bg-surface-2 py-20 lg:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div data-reveal data-cursor="#fff0ec" className={cn("relative overflow-hidden rounded-3xl", s.salon ? "px-4 pt-14" : "pt-28")} style={{ background: s.past }}>
            <PanelGlow color={s.pastGlow} />
            <Image src={s.before} alt={s.beforeAlt} sizes="(min-width: 1024px) 520px, 95vw" className="relative block h-auto w-full" />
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

      {s.hipaa && (
        <section className="border-t border-border bg-surface-2 py-20 lg:py-28">
          <Container><SecurityBanner title="Built to HIPAA standards." /></Container>
        </section>
      )}
    </>
  );
}
