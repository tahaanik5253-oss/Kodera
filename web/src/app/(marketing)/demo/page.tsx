import { CalendarCheck2, Mic, Settings2 } from "lucide-react";
import type { Metadata } from "next";

import { CallInstead, DemoBooking } from "@/components/marketing/demo-form";
import { VoiceCursor } from "@/components/marketing/fx";
import { MarketingMotion } from "@/components/marketing/motion";
import { headerFont } from "@/components/marketing/page-hero";
import { Container } from "@/components/marketing/sections";
import { BRAND } from "@/content/brand";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Book a free demo",
  description: `Hear ${BRAND.name} answer a call for your business. Free 20-minute demo.`,
};

const STEPS = [
  { icon: Settings2, title: "Set up with your details", body: "Your services, hours and prices, in the agent." },
  { icon: Mic, title: "Call it live", body: "Ask it what your customers ask." },
  { icon: CalendarCheck2, title: "See the dashboard", body: "Bookings, recordings and summaries as they happen." },
];

export default function DemoPage() {
  return (
    <MarketingMotion>
      <VoiceCursor />
      <div className="pb-24 pt-24 lg:pb-32">
        <Container className="grid gap-16 lg:gap-20">
          <DemoBooking />
          <section className="grid gap-8">
            <h2 data-split className={cn(headerFont.className, "text-[clamp(28px,3.4vw,42px)] font-semibold leading-[1.18] tracking-[-0.02em] text-ink")}>What happens in the 20 minutes</h2>
            <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
              {STEPS.map((s) => (
                <li key={s.title} data-reveal className="grid content-start gap-3 border-t-2 border-accent pt-6">
                  <s.icon className="size-7 text-accent-text" aria-hidden />
                  <h3 className="text-[20px] font-semibold text-ink">{s.title}</h3>
                  <p className="text-[17px] leading-relaxed text-ink-2">{s.body}</p>
                </li>
              ))}
            </ol>
          </section>
          <CallInstead />
        </Container>
      </div>
    </MarketingMotion>
  );
}
