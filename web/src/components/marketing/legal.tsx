// Layouts for the Terms, Refunds and Privacy pages. Their text describes how the product works
// today; it is a starting point for a lawyer's review, not legal advice.
// Each page has its own gradient, drawing and reading layout, chosen by `look`.
import { cn } from "@/lib/cn";

import { SectionIndex, VoiceCursor } from "./fx";
import { MarketingMotion } from "./motion";
import { headerFont, PageHero, type Look } from "./page-hero";
import { Container } from "./sections";

type Section = [string, string[]];
type LegalLook = Exclude<Look, "contact">;

const slug = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function Heading({ className, children }: { className?: string; children: React.ReactNode }) {
  return <h2 className={cn(headerFont.className, "text-[clamp(24px,2.3vw,32px)] font-semibold leading-snug tracking-[-0.01em] text-accent-text", className)}>{children}</h2>;
}

function Paragraphs({ paras }: { paras: string[] }) {
  return <>{paras.map((p) => <p key={p} className="text-[17px] leading-[1.7] text-ink/90 lg:text-[19px]">{p}</p>)}</>;
}

/** Terms: clauses in two columns, name on the left and wording on the right. */
function Clauses({ sections }: { sections: Section[] }) {
  return (
    <div className="border-b border-border">
      {sections.map(([h, paras]) => (
        <section key={h} data-reveal className="group grid gap-3 border-t border-border py-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-11">
          <Heading className="transition-transform duration-500 ease-out group-hover:translate-x-3">{h}</Heading>
          <div className="grid max-w-2xl gap-4"><Paragraphs paras={paras} /></div>
        </section>
      ))}
    </div>
  );
}

/** Refunds: panels; the one with several paragraphs is the answer people came for, so it leads. */
function Panels({ sections }: { sections: Section[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {sections.map(([h, paras], i) => {
        const main = paras.length > 1;
        const wide = main || i === sections.length - 1;
        return (
          <section key={h} data-reveal data-spot className={cn("grid content-start gap-4 rounded-3xl border border-border bg-surface p-7 lg:p-10", wide && "lg:col-span-2",
            main && "border-transparent bg-[linear-gradient(120deg,var(--accent-soft),var(--warn-soft))]")}>
            <Heading>{h}</Heading>
            <div className={cn("grid gap-4", main ? "lg:grid-cols-3 lg:gap-10" : "max-w-2xl")}><Paragraphs paras={paras} /></div>
          </section>
        );
      })}
    </div>
  );
}

/** Privacy: the longest text, so it gets a contents list that stays in view. */
function Reader({ sections }: { sections: Section[] }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[260px_1fr] lg:gap-20">
      <nav aria-label="On this page" className="hidden lg:block">
        <SectionIndex items={sections.map(([h]) => ({ id: slug(h), label: h }))} />
      </nav>
      <div className="grid max-w-2xl gap-14">
        {sections.map(([h, paras]) => (
          <section key={h} id={slug(h)} data-reveal className="grid scroll-mt-28 gap-4">
            <Heading>{h}</Heading>
            <Paragraphs paras={paras} />
          </section>
        ))}
      </div>
    </div>
  );
}

const BODY: Record<LegalLook, typeof Clauses> = { terms: Clauses, refund: Panels, privacy: Reader };

/** `title` is [plain words, coloured words]. `updated` only where the page must show its date. */
export function LegalPage({ look, title, updated, sections }: { look: LegalLook; title: [string, string]; updated?: string; sections: Section[] }) {
  const Body = BODY[look];
  return (
    <MarketingMotion>
      <VoiceCursor />
      <div className="pb-24 pt-24 lg:pb-32">
        <Container className="grid gap-14 lg:gap-20">
          <PageHero look={look} title={title}>
            {updated && <p className="text-base opacity-75">Last updated {updated}</p>}
          </PageHero>
          <Body sections={sections} />
        </Container>
      </div>
    </MarketingMotion>
  );
}
