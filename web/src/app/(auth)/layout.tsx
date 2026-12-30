import { PanelGlow } from "@/components/marketing/fx";

import { AuthAside } from "./aside";
import { Quotes } from "./quotes";

// One background for the whole page, so the message and the form belong together.
const EMBER = "radial-gradient(70% 80% at 100% 100%, #e04d1f 0%, #842619 42%, transparent 82%), radial-gradient(60% 70% at 0% 0%, #4a1c26 0%, transparent 80%), #1b0e13";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-cursor="#f8ece4" className="relative grid min-h-screen overflow-hidden text-[#f8ece4] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" style={{ background: EMBER }}>
      <PanelGlow color="rgb(224 77 31 / 0.35)" />
      <AuthAside />
      <main className="relative flex items-center justify-center px-5 py-10 lg:px-10">
        <div className="grid w-full max-w-[440px] gap-10">
          <div className="rounded-3xl border border-border bg-surface p-7 text-ink shadow-[0_40px_90px_-30px_rgb(0_0_0/0.7)] sm:p-9">{children}</div>
          <Quotes />
        </div>
      </main>
    </div>
  );
}
