import Link from "next/link";

import { BRAND } from "@/content/brand";
import { INDUSTRIES } from "@/content/industries";
import { cn } from "@/lib/cn";

import { FooterWave } from "./footer-wave";
import { Logo } from "./nav";
import { headerFont } from "./page-hero";

// The underline draws itself from the left.
const LINK = "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat pb-0.5 text-ink-2 transition-[background-size,color] duration-300 ease-out hover:bg-[length:100%_1px] hover:text-ink focus-visible:text-ink";

export function MarketingFooter() {
  const cols = [
    { title: "Product", links: [["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/pricing"], ["Book a demo", "/demo"]] },
    { title: "Industries", links: INDUSTRIES.map((i) => [i.name, `/industries/${i.slug}`]) },
    { title: "Company", links: [["Contact", "/contact"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds & cancellation", "/refund"], ["Sign in", "/login"]] },
  ];
  return (
    <footer className="overflow-hidden border-t border-border bg-surface">
      <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-16 lg:grid-cols-[1.5fr_0.8fr_2fr_1.1fr] lg:gap-x-12 lg:py-20">
          <div className="col-span-2 grid content-start gap-5 lg:col-span-1">
            <Logo />
            <p className={cn(headerFont.className, "max-w-60 text-[20px] font-semibold leading-snug text-ink")}>{BRAND.tagline}</p>
            <a href={`mailto:${BRAND.salesEmail}`} className={cn(LINK, "w-fit text-[16px]")}>{BRAND.salesEmail}</a>
          </div>
          {cols.map((c) => {
            const wide = c.links.length > 6;
            return (
              <nav key={c.title} aria-label={c.title} className={cn("grid content-start gap-5", wide && "order-last col-span-2 lg:order-none lg:col-span-1")}>
                <h2 className={cn(headerFont.className, "text-[18px] font-semibold text-ink")}>{c.title}</h2>
                <ul className={cn("grid content-start gap-y-3 text-[16px] leading-snug", wide && "grid-flow-col grid-cols-2 grid-rows-[repeat(5,auto)] gap-x-6")}>
                  {c.links.map(([label, href]) => <li key={href}><Link href={href} className={LINK}>{label}</Link></li>)}
                </ul>
              </nav>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-10 text-[14px] text-ink-3">
          <span>© {BRAND.year} {BRAND.name}. All rights reserved.</span>
          <span>Encrypted recordings · two-step sign-in · access log</span>
        </div>
      </div>
      <FooterWave />
    </footer>
  );
}
