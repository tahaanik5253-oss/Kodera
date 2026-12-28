import { LiveWave, PanelGlow, VoiceCursor, type Wave } from "@/components/marketing/fx";
import { MarketingMotion } from "@/components/marketing/motion";
import { headerFont } from "@/components/marketing/page-hero";
import { Logo } from "@/components/shell/logo";
import { cn } from "@/lib/cn";

// Same ember gradient as the Privacy page's banner.
const EMBER = "radial-gradient(95% 70% at 100% 100%, #e04d1f 0%, #842619 40%, transparent 78%), radial-gradient(80% 60% at 0% 0%, #3d1820 0%, transparent 80%), #1b0e13";

const WAVES: Wave[] = [
  { width: 2.5, opacity: 0.28, d: "M-10 90L120 90C190 90 220 52 268 52C322 52 336 146 392 146C446 146 462 66 516 66C566 66 600 90 670 90L810 90" },
  { width: 2.5, opacity: 0.4, d: "M-10 90L120 90C184 90 210 70 254 70C308 70 322 118 372 118C428 118 438 56 492 56C544 56 566 98 616 98C642 98 654 90 680 90L810 90" },
  { width: 7, d: "M-10 90L120 90C182 90 192 114 250 114C312 114 312 14 338 14C396 14 420 168 456 168C516 168 520 68 570 68C616 68 624 90 680 90L810 90" },
];

export function AuthAside() {
  return (
    <aside data-cursor="#f8ece4" className="dark relative m-3 mr-0 hidden flex-col justify-between overflow-hidden rounded-3xl p-10 text-[#f8ece4] lg:flex xl:p-14" style={{ background: EMBER }}>
      <VoiceCursor />
      <PanelGlow color="rgb(224 77 31 / 0.35)" />
      <Logo className="relative" />
      <MarketingMotion>
      <div className="relative grid gap-12">
        <h2 data-split data-split-now className={cn(headerFont.className, "max-w-xl text-[clamp(38px,3.8vw,58px)] font-semibold leading-[1.2] tracking-[-0.025em] text-balance")}>
          Every call answered, in the <em className="bg-[linear-gradient(95deg,#ffc9a8,#ff8a5e)] bg-clip-text px-[0.08em] pb-[0.12em] text-transparent">voice of your business.</em>
        </h2>
        {/* The logo's voice wave and its two echoes, running off both edges of the panel. */}
        <LiveWave viewBox="0 0 800 180" base={90} waves={WAVES} className="-mx-10 w-[calc(100%+5rem)] max-w-none overflow-visible xl:-mx-14 xl:w-[calc(100%+7rem)]" />
        <p data-reveal className="max-w-lg text-lg leading-relaxed">
          Clinics, agencies and restaurants give their AI receptionist plain instructions. It books,
          takes messages and answers questions, and you see every word of every call here.
        </p>
      </div>
      </MarketingMotion>
      <p className="relative text-base opacity-90">Signed-in sessions are private to you. Every change is recorded.</p>
    </aside>
  );
}
