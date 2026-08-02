import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = {
  label: string;
  val: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  border: string;
  href?: string;
};

export default function DashboardStat({ label, val, icon: Icon, color, border, href }: Props) {
  const inner = (
    <div
      className={`glass-card rounded-2xl p-5 border ${border} hover:bg-[var(--color-surface-strong)] transition-all h-full group`}
    >
      <div className="flex justify-between items-start mb-3">
        <div className={`p-2 rounded-xl bg-[var(--color-surface-strong)] ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        {href && (
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--color-text-muted)]/60 group-hover:text-sst-teal transition-colors" />
        )}
      </div>
      <p className="text-2xl font-outfit font-bold tracking-tight">
        {val.toLocaleString()}
      </p>
      <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-widest mt-1 font-bold">
        {label}
      </p>
    </div>
  );
  if (!href) return inner;
  return (
    <Link href={href} className="block focus:outline-none">
      {inner}
    </Link>
  );
}