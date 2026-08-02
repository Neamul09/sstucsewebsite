import Link from "next/link";
import {
  ArrowRight,
  Megaphone,
  CalendarDays,
  Trophy,
  Newspaper,
  GraduationCap,
  Clock,
  MapPin,
  Pin,
  Atom,
  Brain,
  ShieldCheck,
  Database,
  Network,
  Code2,
  Cpu,
  Wrench,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import GalleryCarousel from "@/components/GalleryCarousel";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

type IconProps = { className?: string; style?: React.CSSProperties };
const ICON_MAP: Record<string, React.ComponentType<IconProps>> = {
  Atom,
  Brain,
  ShieldCheck,
  Database,
  Network,
  Code2,
  Cpu,
  Wrench,
  Sparkles,
};

async function loadAll() {
  try {
    const [
      settings,
      programs,
      notices,
      events,
      news,
      achievements,
      research,
      researchAreas,
      gallery,
      facultyCount,
      alumniCount,
    ] = await Promise.all([
      prisma.systemSettings.findUnique({ where: { id: "global" } }),
      prisma.program.findMany({
        where: { published: true },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        take: 4,
      }),
      prisma.notice.findMany({
        orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
        take: 4,
      }),
      prisma.event.findMany({
        orderBy: { date: "asc" },
        take: 4,
      }),
      prisma.news.findMany({
        orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
        take: 3,
        include: { author: { select: { name: true } } },
      }),
      prisma.achievement.findMany({
        orderBy: { date: "desc" },
        take: 3,
      }),
      prisma.research.findMany({
        where: { featured: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.researchArea.findMany({
        where: { published: true },
        orderBy: [{ position: "asc" }, { name: "asc" }],
        take: 6,
      }),
      prisma.gallery.findMany({
        orderBy: [{ position: "asc" }, { createdAt: "desc" }],
        take: 8,
      }),
      prisma.user.count({ where: { role: "TEACHER" } }),
      prisma.alumni.count(),
    ]);
    return {
      settings,
      programs,
      notices,
      events,
      news,
      achievements,
      research,
      researchAreas,
      gallery,
      facultyCount,
      alumniCount,
    };
  } catch (err) {
    console.error("Homepage data load failed:", err);
    return {
      settings: null,
      programs: [],
      notices: [],
      events: [],
      news: [],
      achievements: [],
      research: [],
      researchAreas: [],
      gallery: [],
      facultyCount: 0,
      alumniCount: 0,
    };
  }
}

export default async function HomePage() {
  const {
    programs,
    notices,
    events,
    news,
    achievements,
    research,
    researchAreas,
    gallery,
    facultyCount,
    alumniCount,
  } = await loadAll();

  const now = new Date();
  const upcomingEvents = events.filter((e) => new Date(e.date) >= now).slice(0, 3);
  const ugProgram = programs.find((p) => p.level === "Undergraduate");
  const totalCredits = programs.reduce((sum, p) => sum + (p.credits ?? 0), 0);

  return (
    <main className="min-h-screen">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sst-teal/15 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sst-blue/15 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
        </div>

        <div className="container mx-auto px-6 py-20 md:py-28">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Identity */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
                <BookOpen className="w-3.5 h-3.5 text-sst-gold" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Sunamganj Science & Technology University
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-outfit font-bold tracking-tight mb-5 leading-[1.1]">
                Department of{" "}
                <span className="text-gradient">Computer Science</span>
                <br />
                <span className="text-gradient-warm">&amp; Engineering</span>
              </h1>

              <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 mb-4">
                An OBE-aligned undergraduate and postgraduate program
                delivering rigorous training in computing, algorithmic
                reasoning, software systems, and applied research.
              </p>
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground/70 mb-8">
                Faculty of Engineering &amp; Technology &middot; Established under OBE Curriculum
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <Link
                  href="/programs"
                  className="px-6 py-3 rounded-xl bg-sst-teal text-black font-bold hover:bg-sst-teal/90 transition-all flex items-center justify-center gap-2 glow-teal"
                >
                  Academic Programs <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/about"
                  className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold transition-all flex items-center justify-center gap-2"
                >
                  About the Department <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* At-a-glance panel */}
            <div className="lg:col-span-5">
              <div className="glass-card rounded-2xl p-6 border border-white/5">
                <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/5">
                  <h2 className="text-xs font-bold uppercase tracking-[0.25em] text-sst-teal">
                    At a Glance
                  </h2>
                  <span className="text-[10px] text-muted-foreground">
                    Session 2023–2024
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-y-5 gap-x-4">
                  <Stat label="Programs Offered" value={programs.length || 2} />
                  <Stat label="Faculty Members" value={facultyCount || "—"} />
                  <Stat
                    label="Total Credits"
                    value={
                      ugProgram?.credits ?? (totalCredits || "155")
                    }
                  />
                  <Stat
                    label="Duration (UG)"
                    value={ugProgram?.duration?.split(" ")[0] ?? "4 yrs"}
                  />
                  <Stat
                    label="Research Areas"
                    value={researchAreas.length || 6}
                  />
                  <Stat label="Alumni Network" value={alumniCount || "—"} />
                </dl>
                <div className="mt-6 pt-5 border-t border-white/5 text-xs text-muted-foreground">
                  <span className="text-sst-teal font-semibold">Minimum CGPA for graduation:</span> 2.25 / 4.00
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY — right after Hero */}
      {gallery.length > 0 && (
        <section className="border-b border-white/5 bg-white/[0.01]">
          <div className="container mx-auto px-6 py-16">
            <SectionHeader
              icon={Sparkles}
              label="Department Gallery"
              color="text-sst-blue"
              title="Campus Life"
              subtitle="Selected photographs from academic events, workshops, and student activities."
            />
            <div className="mt-8">
              <GalleryCarousel items={gallery} />
            </div>
          </div>
        </section>
      )}

      {/* PROGRAMS */}
      <section className="container mx-auto px-6 py-20">
        <SectionHeader
          icon={GraduationCap}
          label="Academic Programs"
          color="text-sst-teal"
          title="Programs of Study"
          subtitle="Undergraduate and postgraduate programs structured under the Outcome-Based Education (OBE) framework."
          cta={{ label: "View all programs", href: "/programs" }}
        />
        {programs.length === 0 ? (
          <EmptyState
            title="Program catalogue under preparation"
            subtitle="Detailed program descriptions will be published shortly."
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-6 mt-10">
            {programs.map((p) => (
              <div
                key={p.id}
                className="glass-card rounded-2xl p-8 border border-white/5 hover:border-sst-teal/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4 gap-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-sst-teal font-bold">
                      {p.level}
                    </span>
                    <h3 className="text-xl font-outfit font-bold mt-2 group-hover:text-sst-teal transition-colors">
                      {p.shortName}
                    </h3>
                  </div>
                  <div className="text-right text-xs text-muted-foreground shrink-0">
                    <div className="flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3" />
                      {p.duration}
                    </div>
                    {p.credits && (
                      <div className="mt-1 font-semibold text-white/80">
                        {p.credits} credits
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                  {p.description}
                </p>
                {p.highlights && (
                  <ul className="text-xs text-white/70 space-y-1.5 border-t border-white/5 pt-4">
                    {p.highlights
                      .split("\n")
                      .filter(Boolean)
                      .slice(0, 3)
                      .map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sst-teal mt-0.5 shrink-0">▸</span>
                          <span>{h}</span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* NOTICES + EVENTS */}
      <section className="border-y border-white/5 bg-white/[0.01]">
        <div className="container mx-auto px-6 py-20 grid lg:grid-cols-2 gap-10">
          <div>
            <SectionHeader
              icon={Megaphone}
              label="Notice Board"
              color="text-sst-gold"
              title="Official Notices"
              cta={{ label: "All notices", href: "/notices" }}
              compact
            />
            <div className="space-y-3 mt-6">
              {notices.length === 0 ? (
                <EmptyState title="No notices published" compact />
              ) : (
                notices.map((n) => (
                  <Link
                    key={n.id}
                    href="/notices"
                    className="block glass-card rounded-xl p-4 border border-white/5 hover:border-sst-gold/30 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      {n.pinned && (
                        <Pin className="w-4 h-4 text-sst-gold shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm line-clamp-1">
                          {n.title}
                        </h4>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {n.body}
                        </p>
                        <span className="text-[10px] text-muted-foreground mt-2 block">
                          {format(new Date(n.createdAt), "MMM d, yyyy")} · {n.category}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div>
            <SectionHeader
              icon={CalendarDays}
              label="Events"
              color="text-sst-blue"
              title="Upcoming Events"
              cta={{ label: "All events", href: "/events" }}
              compact
            />
            <div className="space-y-3 mt-6">
              {upcomingEvents.length === 0 ? (
                <EmptyState title="No upcoming events scheduled" compact />
              ) : (
                upcomingEvents.map((e) => (
                  <Link
                    key={e.id}
                    href="/events"
                    className="block glass-card rounded-xl p-4 border border-white/5 hover:border-sst-blue/30 transition-all"
                  >
                    <h4 className="font-bold text-sm line-clamp-1">{e.title}</h4>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" />
                        {format(new Date(e.date), "MMM d, yyyy")}
                      </span>
                      {e.time && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {e.time}
                        </span>
                      )}
                      {e.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {e.location}
                        </span>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* NEWS */}
      {news.length > 0 && (
        <section className="container mx-auto px-6 py-20">
          <SectionHeader
            icon={Newspaper}
            label="Department News"
            color="text-sst-teal"
            title="Recent Announcements"
            cta={{ label: "All news", href: "/news" }}
          />
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {news.map((n) => (
              <Link
                key={n.id}
                href={`/news/${n.slug}`}
                className="glass-card rounded-2xl p-6 border border-white/5 hover:border-sst-teal/30 transition-all group flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-sst-teal">
                    {n.category}
                  </span>
                  {n.pinned && (
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-sst-gold flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold mb-2 group-hover:text-sst-teal transition-colors line-clamp-2">
                  {n.title}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-3 flex-1">
                  {n.summary}
                </p>
                <span className="text-[10px] text-muted-foreground mt-4 block">
                  {n.publishedAt
                    ? format(new Date(n.publishedAt), "MMM d, yyyy")
                    : ""}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ACHIEVEMENTS + RESEARCH */}
      <section className="border-y border-white/5 bg-white/[0.01]">
        <div className="container mx-auto px-6 py-20 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <SectionHeader
              icon={Trophy}
              label="Achievements"
              color="text-sst-gold"
              title="Notable Achievements"
              cta={{ label: "All achievements", href: "/achievements" }}
              compact
            />
            <div className="space-y-3 mt-6">
              {achievements.length === 0 ? (
                <EmptyState title="No achievements recorded" compact />
              ) : (
                achievements.map((a) => (
                  <div
                    key={a.id}
                    className="glass-card rounded-xl p-4 border border-white/5 hover:border-sst-gold/30 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-bold text-sm line-clamp-1">{a.title}</h4>
                      <span className="text-[10px] text-sst-gold font-bold shrink-0">
                        {format(new Date(a.date), "yyyy")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {a.description}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <SectionHeader
              icon={Atom}
              label="Research"
              color="text-sst-blue"
              title="Research Areas"
              cta={{ label: "All areas", href: "/research/areas" }}
              compact
            />
            <div className="grid sm:grid-cols-2 gap-3 mt-6">
              {researchAreas.length === 0 ? (
                <EmptyState title="No research areas listed" compact />
              ) : (
                researchAreas.map((ra) => {
                  const Icon = ICON_MAP[ra.icon] ?? Atom;
                  return (
                    <div
                      key={ra.id}
                      className="glass-card rounded-xl p-4 border border-white/5 hover:border-white/20 transition-all group flex items-start gap-3"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${ra.accentColor}15`,
                          border: `1px solid ${ra.accentColor}30`,
                        }}
                      >
                        <Icon
                          className="w-5 h-5"
                          style={{ color: ra.accentColor }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm group-hover:text-sst-teal transition-colors">
                          {ra.name}
                        </h4>
                        {ra.shortDesc && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                            {ra.shortDesc}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* RESEARCH SHOWCASE */}
      {research.length > 0 && (
        <section className="container mx-auto px-6 py-20">
          <SectionHeader
            icon={Sparkles}
            label="Research"
            color="text-sst-teal"
            title="Featured Research"
            subtitle="Selected projects, theses, and laboratories from the department."
            cta={{ label: "All research", href: "/research" }}
          />
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {research.map((r) => (
              <div
                key={r.id}
                className="glass-card rounded-2xl p-6 border border-white/5 hover:border-sst-teal/30 transition-all"
              >
                {r.category && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-muted-foreground mb-3 inline-block">
                    {r.category}
                  </span>
                )}
                <h3 className="text-lg font-bold mb-2">{r.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {r.description}
                </p>
                {r.supervisor && (
                  <p className="text-xs text-sst-teal mt-3 font-medium">
                    Supervisor: {r.supervisor}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-outfit font-bold mb-4">
          Department{" "}
          <span className="text-gradient">Resources</span>
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-8 text-sm">
          Registered students and faculty may sign in to access course
          materials, assignment submissions, and other departmental services.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl bg-sst-teal text-black font-bold hover:bg-sst-teal/90 transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/contact"
            className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold transition-all"
          >
            Contact the Department
          </Link>
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">
        {label}
      </dt>
      <dd className="text-2xl font-outfit font-bold text-white">{value}</dd>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  label,
  title,
  subtitle,
  color,
  cta,
  compact,
}: {
  icon: React.ComponentType<IconProps>;
  label: string;
  title: string;
  subtitle?: string;
  color: string;
  cta?: { label: string; href: string };
  compact?: boolean;
}) {
  return (
    <div className="flex items-end justify-between mb-2 flex-wrap gap-4">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Icon className={`w-4 h-4 ${color}`} />
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.25em] ${color}`}
          >
            {label}
          </span>
        </div>
        <h2
          className={`font-outfit font-bold ${
            compact ? "text-2xl" : "text-3xl md:text-4xl"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            {subtitle}
          </p>
        )}
      </div>
      {cta && (
        <Link
          href={cta.href}
          className="text-sst-teal text-xs font-semibold uppercase tracking-[0.2em] flex items-center gap-1 hover:gap-2 transition-all"
        >
          {cta.label} <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

function EmptyState({
  title,
  subtitle,
  compact,
}: {
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`glass-card rounded-2xl text-center border-dashed border-2 ${
        compact ? "p-6" : "p-12"
      }`}
    >
      <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-muted-foreground">
        {title}
      </h3>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>
      )}
    </div>
  );
}
