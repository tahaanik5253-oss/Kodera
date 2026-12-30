import type { Metadata } from "next";

import { VoiceCursor } from "@/components/marketing/fx";
import { MarketingMotion } from "@/components/marketing/motion";
import { headerFont } from "@/components/marketing/page-hero";
import { Container, CtaBand, Faq, SectionHead } from "@/components/marketing/sections";
import { UsPricing } from "@/components/marketing/us-pricing";
import { BRAND } from "@/content/brand";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Pricing",
  description: `${BRAND.name} plans from $199 a month. Every feature included, start with a free trial of 100 minutes.`,
};

const INCLUDED = [
  "Answers 24/7 in English, Hindi and Gujarati", "Appointment booking and reminder calls", "Messages, leads and callbacks",
  "Urgent calls to your phone", "Recordings, transcripts and AI summaries", "Analytics and busy-hour reports",
  "E-mail alerts and webhooks", "Team roles, two-step sign-in, access log", "Encryption and automatic data deletion",
];

// The answers repeat the Terms and Refunds pages: change them together.
const PLAN_FAQS = [
  { q: "What do I pay in the first month?", a: "Your plan's monthly price plus the one-time setup fee. On Growth that is $499 + $499 = $998. From the second month you pay only the monthly price and any extra minutes." },
  { q: "What happens if I use all my minutes?", a: "Extra minutes are charged at your plan's rate: $0.20 on Starter, $0.15 on Growth and $0.12 on Enterprise." },
  { q: "Can I change or cancel my plan?", a: "Yes, any time. If you cancel, your plan stays active until the end of the month you have paid for, and you are not charged again." },
  { q: "Can I get my money back?", a: "If you are not happy within 7 days of your first payment, write to us and we refund that first month in full." },
  { q: "Can I try it before I pay?", a: "Yes. Start with a free trial of 100 minutes, then pick the plan that fits your calls." },
  { q: "Which plan should I pick?", a: "Use the plan finder at the top of this page. It works out your monthly minutes and shows the plan that costs you least." },
];

export default function PricingPage() {
  return (
    <MarketingMotion>
      <VoiceCursor />
      <section className="relative pb-16 pt-32 lg:pt-36">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(45%_60%_at_22%_18%,rgb(214_28_88/0.26),transparent),radial-gradient(45%_60%_at_80%_22%,rgb(255_150_50/0.24),transparent)]" aria-hidden />
        <Container className="relative grid gap-14">
          <div className="mx-auto grid max-w-3xl justify-items-center gap-5 text-center">
            <h1 data-split data-split-now className={cn(headerFont.className, "text-[clamp(38px,5.6vw,70px)] font-semibold leading-[1.15] tracking-[-0.025em] text-ink")}>
              Pay for minutes, <em className="bg-[linear-gradient(95deg,#b3123f,#c2410c)] bg-clip-text pb-[0.12em] pr-[0.08em] text-transparent dark:bg-[linear-gradient(95deg,#ff7a9a,#ffb43c)]">not for people.</em>
            </h1>
            <p data-reveal className="max-w-2xl text-[18px] leading-relaxed text-ink-2 lg:text-[20px]">Every plan has every feature. Start with a free trial of 100 minutes, then pick the plan that fits your calls.</p>
          </div>
          <UsPricing />
          <div data-reveal className="grid gap-6 rounded-2xl border border-border bg-surface p-8">
            <h2 className="text-lg font-semibold text-ink">Included in every plan</h2>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {INCLUDED.map((x) => <li key={x} className="flex gap-2.5 text-base text-ink-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />{x}</li>)}
            </ul>
          </div>
        </Container>
      </section>
      <section className="border-t border-border bg-surface-2 py-20">
        <Container className="grid gap-12"><SectionHead center title="Questions about plans" /><Faq items={PLAN_FAQS} /></Container>
      </section>
      <CtaBand />
    </MarketingMotion>
  );
}
