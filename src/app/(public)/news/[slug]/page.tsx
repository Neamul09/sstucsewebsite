import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  CalendarDays,
  ArrowLeft,
  Pin,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

export const dynamic = "force-dynamic";

const CATEGORY_LABEL: Record<string, string> = {
  GENERAL: "General",
  ACHIEVEMENT: "Achievement",
  RESEARCH: "Research",
  ACADEMIC: "Academic",
  EVENT: "Event",
  PARTNERSHIP: "Partnership",
};

async function loadNews(slug: string) {
  try {
    // Next.js 16 surfaces the raw URL-encoded segment, so decode first. Then
    // try the slug as-received, then the slugified version. The second lookup
    // fixes legacy rows where an admin entered "VC TEST" as a slug — the raw
    // form won't match the route segment but the slugified form will.
    const decoded = (() => {
      try {
        return decodeURIComponent(slug);
      } catch {
        return slug;
      }
    })();

    const direct = await prisma.news.findUnique({
      where: { slug: decoded },
      include: { author: { select: { name: true } } },
    });
    if (direct) return direct;
    const normalized = slugify(decoded);
    if (normalized && normalized !== decoded) {
      return await prisma.news.findUnique({
        where: { slug: normalized },
        include: { author: { select: { name: true } } },
      });
    }
    return null;
  } catch {
    return null;
  }
}

function formatDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await loadNews(slug);
  if (!item) notFound();

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 max-w-3xl">
      <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-8">
        <Link href="/" className="hover:text-sst-teal">
          Home
        </Link>
        <ChevronRight className="w-3 h-3" />
        <Link href="/news" className="hover:text-sst-teal">
          News
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-white/80 truncate max-w-[40ch]">{item.title}</span>
      </nav>

      <Link
        href="/news"
        className="inline-flex items-center gap-1 text-xs text-white/60 hover:text-sst-teal mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to news
      </Link>

      <div className="flex items-center gap-2 mb-4">
        {item.pinned && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-sst-gold/15 text-sst-gold border border-sst-gold/30">
            <Pin className="w-3 h-3" />
            Pinned
          </span>
        )}
        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/70">
          {CATEGORY_LABEL[item.category] || item.category}
        </span>
      </div>

      <h1 className="font-outfit text-3xl md:text-4xl font-bold tracking-tight leading-tight">
        {item.title}
      </h1>

      <div className="flex items-center gap-4 mt-4 text-xs text-white/50">
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="w-3.5 h-3.5" />
          {formatDate(item.publishedAt)}
        </span>
        {item.author?.name && (
          <span className="inline-flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            {item.author.name}
          </span>
        )}
      </div>

      {item.imageUrl && (
        <div className="mt-8 rounded-2xl overflow-hidden border border-white/5 aspect-video bg-black/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <p className="mt-8 text-lg text-white/75 leading-relaxed">{item.summary}</p>

      <article className="prose prose-invert mt-6 max-w-none">
        {item.body.split("\n\n").map((p, i) => (
          <p key={i} className="text-white/80 leading-relaxed mb-4">
            {p}
          </p>
        ))}
      </article>
    </div>
  );
}