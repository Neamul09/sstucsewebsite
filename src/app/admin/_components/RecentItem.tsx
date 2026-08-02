import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Item = {
  id: string;
  label: string;
  sub: string;
  badge?: string | null;
};

type Props = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  empty: string;
  items: Item[];
};

export default function RecentItem({ title, icon: Icon, href, empty, items }: Props) {
  return (
    <div className="rounded-2xl border border-[var(--color-surface-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-sst-teal" />
          <h3 className="font-bold text-sm">{title}</h3>
        </div>
        <Link
          href={href}
          className="text-xs text-[var(--color-text-muted)] hover:text-sst-teal transition-colors flex items-center gap-1"
        >
          Manage <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-xs text-[var(--color-text-muted)] italic py-2">{empty}</p>
        ) : (
          items.map((it) => (
            <div
              key={it.id}
              className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[var(--color-surface)] hover:bg-[var(--color-surface-strong)] border border-transparent hover:border-[var(--color-surface-border)] transition-all"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium truncate">{it.label}</p>
                <p className="text-[10px] text-[var(--color-text-muted)]">{it.sub}</p>
              </div>
              {it.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-sst-gold/15 text-sst-gold border border-sst-gold/30 tracking-widest">
                  {it.badge}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}