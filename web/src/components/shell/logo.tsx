import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/cn";

/** The brand mark with the wordmark. */
export function Logo({ compact, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark className="size-7 shrink-0" />
      {!compact && <span className="text-md font-semibold tracking-tight text-ink">Avaaz</span>}
    </span>
  );
}
