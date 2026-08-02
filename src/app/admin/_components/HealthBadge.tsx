import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

type Props = {
  label: string;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  tone: "ok" | "warn";
};

export default function HealthBadge({ label, count, icon: Icon, href, tone }: Props) {
  const toneClasses =
    tone === "warn"
      ? "border-sst-gold/30 bg-sst-gold/5 hover:bg-sst-gold/10"
      : "border-green-500/20 bg-green-500/5 hover:bg-green-500/10";
  const numColor = tone === "warn" ? "text-sst-gold" : "text-green-600 dark:text-green-400";
  return (
    <Link
      href={href}
      className={`block rounded-2xl p-4 border ${toneClasses} transition-all focus:outline-none`}
    >
      <div className="flex items-start justify-between mb-2">
        <Icon className={`w-4 h-4 ${tone === "warn" ? "text-sst-gold" : "text-green-600 dark:text-green-400"}`} />
        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--color-text-muted)]/60" />
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-2xl font-outfit font-bold ${numColor}`}>{count}</span>
        {tone === "ok" && count === 0 && (
          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 dark:text-green-400 mb-0.5" />
        )}
      </div>
      <p className="text-[11px] text-[var(--color-text-muted)] leading-tight mt-1">{label}</p>
    </Link>
  );
}