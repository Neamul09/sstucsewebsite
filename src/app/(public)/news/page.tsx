import Link from "next/link";
import {
  Newspaper,
  ChevronRight,
  Pin,
  CalendarDays,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const CATEGORY_LABEL: Record<string, string> = {
  GENERAL: "General",
  ACHIEVEMENT: "Achievement",
  RESEARCH: "Research",
  ACADEMIC: "Academic",
  EVENT: "Event",
  PARTNERSHIP: "Partnership",
};

async function loadNews() {
  try {
    return await prisma.news.findMany({
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
      take: 60,
      include: { author: { select: { name: true } } },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default async function NewsPage() {
  const news = await loadNews();

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-8">
        <Link href="/" className="hover:text-sst-teal">
          Home
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-white/80">News</span>
      </nav>

      <section className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-teal/10 border border-sst-teal/20 text-xs font-medium text-sst-teal mb-5">
          <Newspaper className="w-3.5 h-3.5" />
          News &amp; Updates
        </div>
        <h1 className="font-outfit text-4xl md:text-5xl font-bold tracking-tight text-gradient">
          What&apos;s Happening at the Department
        </h1>
        <p className="mt-5 text-base md:text-lg text-white/70 leading-relaxed max-w-3xl">
          Awards, partnerships, lab launches, and stories from our community.
        </p>
      </section>

      {news.length === 0 ? (
        <div className="glass-card p-12 text-center border-dashed border-2">
          <Newspaper className="w-12 h-12 mx-auto text-white/30 mb-3" />
          <h3 className="text-xl font-bold">No news published yet</h3>
          <p className="text-sm text-white/60 mt-1">
            Check back soon — stories from the department will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {news.map((n) => (
            <Link
              key={n.id}
              href={`/news/${n.slug}`}
              className="group glass-card p-6 hover:border-sst-teal/40 transition-all flex flex-col"
            >
              <div className="flex items-center gap-2 mb-3">
                {n.pinned && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-sst-gold/15 text-sst-gold border border-sst-gold/30">
                    <Pin className="w-3 h-3" />
                    Pinned
                  </span>
                )}
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/70">
                  {CATEGORY_LABEL[n.category] || n.category}
                </span>
              </div>

              <h3 className="font-outfit text-lg font-semibold mb-2 group-hover:text-sst-teal transition-colors line-clamp-2">
                {n.title}
              </h3>

              <p className="text-sm text-white/65 line-clamp-3 mb-5 flex-1">
                {n.summary}
              </p>

              <div className="flex items-center justify-between text-xs text-white/50">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {formatDate(n.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1 text-sst-teal font-semibold group-hover:gap-2 transition-all">
                  Read <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}