import Link from "next/link";
import { Megaphone, ChevronRight, Pin } from "lucide-react";
import { prisma } from "@/lib/prisma";

/**
 * University-style notice marquee.
 *
 * Renders a fixed-height strip directly below the navbar showing the
 * pinned notices (always) followed by the most recent ones. The track
 * scrolls horizontally forever; CSS handles the seamless loop and pauses
 * on hover. A masked gradient softens both edges.
 *
 * The component is a Server Component: notices are fetched once per
 * request. If the DB is unreachable we silently render nothing rather
 * than break the whole site shell.
 */
export async function NoticeMarquee() {
  let notices: Array<{
    id: string;
    title: string;
    category: string;
    pinned: boolean;
    createdAt: Date;
  }> = [];

  try {
    notices = await prisma.notice.findMany({
      where: { pinned: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: {
        id: true,
        title: true,
        category: true,
        pinned: true,
        createdAt: true,
      },
    });

    // If we don't have enough pinned notices, top up with the newest ones.
    if (notices.length < 6) {
      const fillCount = 6 - notices.length;
      const pinnedIds = notices.map((n) => n.id);
      const fillers = await prisma.notice.findMany({
        where: pinnedIds.length > 0 ? { id: { notIn: pinnedIds } } : undefined,
        orderBy: { createdAt: "desc" },
        take: fillCount,
        select: {
          id: true,
          title: true,
          category: true,
          pinned: true,
          createdAt: true,
        },
      });
      notices = [...notices, ...fillers];
    }
  } catch {
    // DB hiccup → render nothing. Layout stays intact.
    return null;
  }

  if (notices.length === 0) return null;

  // Build the rendered items list once and duplicate it so the CSS
  // `translateX(-50%)` animation loops seamlessly without a visible jump.
  const items = notices.map((n, i) => ({
    key: `${n.id}-${i}`,
    title: n.title,
    pinned: n.pinned,
    category: n.category,
  }));
  const loop = [...items, ...items];

  // Roughly ~14px per character; we use this to scale the duration so that
  // faster devices don't feel hectic and slow tracks don't crawl.
  const approxChars = items.reduce((acc, it) => acc + it.title.length + 4, 0);
  const durationSec = Math.min(80, Math.max(24, approxChars * 0.35));

  return (
    <div
      className="marquee-mask relative w-full border-b border-[var(--color-surface-border)] bg-[var(--color-surface)]/85 backdrop-blur-sm"
      style={{
        // CSS variables consumed by .marquee-track
        ["--marquee-duration" as string]: `${durationSec}s`,
        ["--marquee-distance" as string]: "50%",
      }}
    >
      <div className="flex items-stretch">
        {/* Left label badge */}
        <Link
          href="/notices"
          className="group relative z-10 flex shrink-0 items-center gap-2 border-r border-[var(--color-surface-border)] bg-[var(--color-brand)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-[var(--shadow-glow-teal)] transition hover:brightness-110 sm:px-5"
          aria-label="View all notices"
        >
          <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Notices</span>
        </Link>

        {/* Scrolling track */}
        <div
          className="relative flex-1 overflow-hidden"
          aria-label="Latest notices"
          role="region"
        >
          <div className="marquee-track py-2">
            {loop.map((item, i) => (
              <Link
                key={item.key}
                href={`/notices#notice-${item.key.split("-")[0]}`}
                className="group flex shrink-0 items-center gap-2 px-5 text-sm text-[var(--color-text-primary)] transition hover:text-[var(--color-brand)]"
              >
                {item.pinned ? (
                  <Pin className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-brand)]/70"
                  />
                )}
                <span
                  className={`shrink-0 rounded-full border border-[var(--color-surface-border)] bg-[var(--color-surface-2)]/60 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[var(--color-text-secondary)] ${
                    item.pinned ? "" : "opacity-80"
                  }`}
                >
                  {item.category.toLowerCase()}
                </span>
                <span className="whitespace-nowrap font-medium">
                  {item.title}
                </span>
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-secondary)]/60 transition group-hover:translate-x-0.5 group-hover:text-[var(--color-brand)]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>

        {/* Right "All notices" link */}
        <Link
          href="/notices"
          className="relative z-10 hidden shrink-0 items-center gap-1 border-l border-[var(--color-surface-border)] bg-[var(--color-surface)]/80 px-4 py-2 text-xs font-medium text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface)] hover:text-[var(--color-brand)] sm:flex"
        >
          View all
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
