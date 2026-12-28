import type { Metadata } from "next";
import Link from "next/link";

import { VoiceCursor } from "@/components/marketing/fx";
import { MarketingMotion } from "@/components/marketing/motion";
import { PageHero } from "@/components/marketing/page-hero";
import { Container } from "@/components/marketing/sections";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/content/brand";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Contact" };

const PANEL = "grid content-start gap-3 rounded-3xl border border-border bg-surface p-7 lg:p-10";
const VALUE = "w-fit text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-tight tracking-tight tabular-nums text-accent-text";
const LINK = "underline-offset-8 hover:underline hover:decoration-1";

export default function ContactPage() {
  return (
    <MarketingMotion>
      <VoiceCursor />
      <div className="pb-24 pt-24 lg:pb-32">
        <Container className="grid gap-14 lg:gap-20">
          <PageHero look="contact" title={["Talk", "to us."]}>
            <p className="max-w-md text-lg">Questions about plans, setup or your account. We reply within one working day.</p>
          </PageHero>
          <div className="grid gap-5 lg:grid-cols-2">
            <p data-reveal className="text-lg text-ink-2 lg:col-span-2">For more information, call us.</p>
            {BRAND.phones.map((p) => (
              <section key={p.country} data-reveal data-spot className={PANEL}>
                <h2 className="text-md text-ink-2">{p.country}</h2>
                <a href={`tel:${p.number.replace(/\s/g, "")}`} className={cn(VALUE, LINK, "whitespace-nowrap")}>{p.number}</a>
              </section>
            ))}
            <section data-reveal data-spot className={cn(PANEL, "border-transparent bg-[linear-gradient(120deg,var(--accent-soft),var(--warn-soft))] lg:col-span-2")}>
              <h2 className="text-md text-ink-2">E-mail</h2>
              <a href={`mailto:${BRAND.salesEmail}`} className={cn(VALUE, LINK)}>{BRAND.salesEmail}</a>
            </section>
            {BRAND.address && (
              <section data-reveal data-spot className={cn(PANEL, "lg:col-span-2")}>
                <h2 className="text-md text-ink-2">Address</h2>
                <p className="text-lg text-ink">{BRAND.address}</p>
              </section>
            )}
          </div>
          {BRAND.legalName && <p data-reveal className="text-base text-ink-3">{BRAND.name} is a service of {BRAND.legalName}.</p>}
          <div data-reveal className="flex flex-wrap gap-3">
            <Button asChild variant="primary" size="lg"><Link href="/demo">Book a free demo</Link></Button>
            <Button asChild size="lg"><Link href="/pricing">See pricing</Link></Button>
          </div>
        </Container>
      </div>
    </MarketingMotion>
  );
}
