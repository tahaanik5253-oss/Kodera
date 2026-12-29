import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { VoiceCursor } from "@/components/marketing/fx";
import { MarketingMotion } from "@/components/marketing/motion";
import { headerFont } from "@/components/marketing/page-hero";
import { Container, CtaBand } from "@/components/marketing/sections";
import { BRAND } from "@/content/brand";
import { INDUSTRIES } from "@/content/industries";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Industries",
  description: `${BRAND.name} answers the phone for clinics, real estate, restaurants, salons, auto service, law firms, hotels, schools, manufacturers and business owners.`,
};

// One gradient per industry, the same in both themes, so each carries its own text colour.
const LIGHT = "#fff5ea", DARK = "#2b0c12";
const LOOKS: Record<string, { from: string; to: string; ink: string }> = {
  clinics: { from: "#d61c58", to: "#850d36", ink: LIGHT }, // crimson pink
  "real-estate": { from: "#ffdb6b", to: "#f6a02a", ink: DARK }, // gold
  restaurants: { from: "#d02626", to: "#7f1010", ink: LIGHT }, // red
  salons: { from: "#ff93a8", to: "#ff9a52", ink: DARK }, // pink to orange
  "auto-service": { from: "#7a1430", to: "#2f060f", ink: LIGHT }, // maroon
  legal: { from: "#c2410c", to: "#701c07", ink: LIGHT }, // burnt orange
  hotels: { from: "#ffb43c", to: "#f4772e", ink: DARK }, // amber
  education: { from: "#ffe98f", to: "#ffb08e", ink: DARK }, // lemon to peach
  manufacturers: { from: "#cf3a12", to: "#96113a", ink: LIGHT }, // ember to crimson
  "business-owners": { from: "#ffb0c5", to: "#ffd264", ink: DARK }, // rose to yellow
};

export default function IndustriesPage() {
  return (
    <MarketingMotion>
      <VoiceCursor />
      <section className="pb-16 pt-32 lg:pt-40">
        <Container className="grid gap-14">
          <div className="grid max-w-3xl gap-6">
            <h1 data-split data-split-now className={cn(headerFont.className, "text-[clamp(38px,5.4vw,68px)] font-semibold leading-[1.15] tracking-[-0.025em] text-ink")}>
              One agent. <em className="bg-[linear-gradient(95deg,#b3123f,#c2410c)] bg-clip-text pb-[0.12em] pr-[0.08em] text-transparent dark:bg-[linear-gradient(95deg,#ff7a9a,#ffb43c)]">Shaped for your business.</em>
            </h1>
            <p data-reveal className="max-w-2xl text-[18px] leading-relaxed text-ink-2 lg:text-[20px]">Describe your services, hours and prices in plain words: the agent answers with them. Here is how it works for different businesses.</p>
          </div>
          {/* Rows of two, three, two, three. */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {INDUSTRIES.map((i, n) => {
              const look = LOOKS[i.slug] ?? LOOKS.clinics;
              return (
                <div key={i.slug} data-reveal className={n % 5 < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
                  <Link href={`/industries/${i.slug}`} data-spot data-cursor={look.ink}
                    className="group block h-full rounded-3xl transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_28px_60px_-28px_var(--shade)] focus-visible:-translate-y-2"
                    style={{ background: `radial-gradient(120% 120% at 0% 0%, ${look.from}, ${look.to})`, color: look.ink, "--spot": "rgb(255 236 190 / 0.32)", "--shade": look.to } as React.CSSProperties}>
                    <div className="flex h-full min-h-[270px] flex-col gap-3 p-7 lg:min-h-[310px] lg:p-8">
                      <i.icon className="absolute -bottom-8 -right-8 size-44 opacity-[0.13] transition-transform duration-700 ease-out group-hover:-translate-x-4 group-hover:-translate-y-4 group-hover:-rotate-6 lg:size-52" strokeWidth={1.2} aria-hidden />
                      <i.icon className="size-9" strokeWidth={1.8} aria-hidden />
                      <h2 className={cn(headerFont.className, "mt-auto text-[27px] font-semibold leading-tight lg:text-[30px]")}>{i.name}</h2>
                      <p className="max-w-md text-[17px] leading-relaxed">{i.headline}</p>
                      <span className="mt-2 flex items-center gap-2 text-[16px] font-semibold">See how it works <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-2" aria-hidden /></span>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
          <p data-reveal className="text-center text-[17px] text-ink-2">
            Don&rsquo;t see your industry? The agent works for any business that answers the phone.{" "}
            <Link href="/demo" className="font-medium text-accent-text underline-offset-4 hover:underline">Tell us about yours</Link>.
          </p>
        </Container>
      </section>
      <CtaBand />
    </MarketingMotion>
  );
}
