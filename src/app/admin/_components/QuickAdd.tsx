import Link from "next/link";
import { Plus } from "lucide-react";

const QUICK_ADDS = [
  { label: "New Notice", href: "/admin/notices", color: "bg-sst-gold/15 text-sst-gold border-sst-gold/30 hover:bg-sst-gold/25" },
  { label: "New Event", href: "/admin/events", color: "bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30 hover:bg-pink-500/25" },
  { label: "New News", href: "/admin/news", color: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/25" },
  { label: "New Research", href: "/admin/research", color: "bg-sst-teal/15 text-sst-teal border-sst-teal/30 hover:bg-sst-teal/25" },
  { label: "New Gallery", href: "/admin/gallery", color: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/25" },
  { label: "New Achievement", href: "/admin/achievements", color: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/25" },
];

export default function QuickAdd() {
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Plus className="w-4 h-4 text-sst-teal" />
        <h3 className="font-bold text-sm uppercase tracking-widest">Quick Add</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {QUICK_ADDS.map((q) => (
          <Link
            key={q.href}
            href={q.href}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${q.color}`}
          >
            <Plus className="w-3 h-3" />
            {q.label}
          </Link>
        ))}
      </div>
    </div>
  );
}