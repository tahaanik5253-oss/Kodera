// The gradient banner that opens the Terms, Refunds, Privacy and Contact pages.
import { Source_Serif_4 } from "next/font/google";

import { cn } from "@/lib/cn";

import { LiveWave, MonthArt, PanelGlow, RedactedArt, SignatureArt, type Wave } from "./fx";

/** The header font of the website's inner pages and the sign-in page. */
export const headerFont = Source_Serif_4({ subsets: ["latin"], style: ["normal", "italic"] });

export type Look = "terms" | "refund" | "privacy" | "contact";

// The hero gradients are the same in both themes, so each one carries its own text colours.
const HERO: Record<Look, { background: string; ink: string; title: string; glow: string }> = {
  terms: {
    background: "radial-gradient(75% 120% at 100% 100%, #ee6338 0%, #f59a78 34%, transparent 72%), radial-gradient(60% 90% at 0% 0%, #f8f1e8 0%, transparent 80%), #f3d9cb",
    ink: "#1c1210", title: "linear-gradient(95deg, #8c1f06, #c23a12)", glow: "rgb(255 246 236 / 0.75)",
  },
  refund: {
    background: "radial-gradient(70% 120% at 100% 0%, #f0874c 0%, #f6b468 38%, transparent 76%), radial-gradient(60% 100% at 0% 100%, #fbe3b4 0%, transparent 80%), #f9e6c6",
    ink: "#21140a", title: "linear-gradient(95deg, #7a3204, #ab4508)", glow: "rgb(255 244 214 / 0.8)",
  },
  privacy: {
    background: "radial-gradient(70% 110% at 100% 100%, #d9481d 0%, #7d2418 38%, transparent 76%), radial-gradient(70% 100% at 0% 0%, #35151c 0%, transparent 80%), #1b0e13",
    ink: "#f8ece4", title: "linear-gradient(95deg, #ffc9a8, #ff8a5e)", glow: "rgb(224 77 31 / 0.38)",
  },
  contact: {
    background: "radial-gradient(48% 85% at 100% 100%, #ffc93c 0%, #ff8f1f 42%, transparent 100%), radial-gradient(75% 130% at 88% 60%, #ea4a1c 0%, transparent 85%), radial-gradient(70% 120% at 0% 0%, #6d0f22 0%, transparent 85%), #a81a26",
    ink: "#fff5e6", title: "linear-gradient(95deg, #ffd84d, #ffb03a)", glow: "rgb(255 122 48 / 0.32)",
  },
};

/** Contact: two phones, one conversation between them. */
const LINE: Wave[] = [
  { width: 2.5, opacity: 0.3, d: "M40 100C84 100 96 66 128 66C166 66 170 142 208 142C246 142 250 78 284 78C314 78 324 100 360 100" },
  { width: 2.5, opacity: 0.3, d: "M40 100C80 100 92 82 122 82C158 82 164 122 198 122C234 122 240 70 274 70C306 70 322 100 360 100" },
  { width: 6, d: "M40 100C80 100 86 124 116 124C152 124 150 32 172 32C206 32 208 168 236 168C268 168 266 82 296 82C324 82 328 100 360 100" },
];
function LineArt() {
  return (
    <LiveWave viewBox="0 0 400 200" base={100} waves={LINE} className="w-full overflow-visible">
      <circle cx="34" cy="100" r="13" fill="currentColor" stroke="none" />
      <circle cx="366" cy="100" r="13" fill="currentColor" stroke="none" />
    </LiveWave>
  );
}

const ART = { terms: SignatureArt, refund: MonthArt, privacy: RedactedArt, contact: LineArt };

/** `title` is [plain words, coloured words]; the children go under it. */
export function PageHero({ look, title, children }: { look: Look; title: [string, string]; children?: React.ReactNode }) {
  const hero = HERO[look];
  const Art = ART[look];
  return (
    <header data-cursor={hero.ink} className="relative grid items-center gap-10 overflow-hidden rounded-3xl px-7 py-12 lg:min-h-[420px] lg:grid-cols-[1.5fr_1fr] lg:gap-16 lg:px-16 lg:py-16"
      style={{ background: hero.background, color: hero.ink }}>
      <PanelGlow color={hero.glow} />
      <div className="relative grid gap-5">
        <h1 data-split data-split-now className={cn(headerFont.className, "text-[clamp(40px,6vw,80px)] font-semibold leading-[1.2] tracking-[-0.025em]")}>
          {title[0]} <em className="bg-clip-text px-[0.08em] pb-[0.12em] text-transparent" style={{ backgroundImage: hero.title }}>{title[1]}</em>
        </h1>
        {children}
      </div>
      <div data-reveal className="relative" aria-hidden><Art /></div>
    </header>
  );
}
