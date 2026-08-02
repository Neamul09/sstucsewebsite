import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ShieldAlert,
  Users,
  Settings,
  Bell,
  BookText,
  LayoutDashboard,
  Calendar,
  Award,
  GraduationCap,
  Briefcase,
  Database,
  ExternalLink,
  FlaskConical,
  ImageIcon,
  Users2,
  Newspaper,
  Atom,
  ListChecks,
  ArrowUpRight,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ImageOff,
  Layers,
  Megaphone,
  Wrench,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import UserRoleManager from "./UserRoleManager";
import DashboardStat from "./_components/DashboardStat";
import RecentItem from "./_components/RecentItem";
import QuickAdd from "./_components/QuickAdd";
import HealthBadge from "./_components/HealthBadge";

export const dynamic = "force-dynamic";

async function getAdminStats() {
  const [
    users,
    courses,
    notices,
    alumni,
    teachers,
    events,
    achievements,
    news,
    gallery,
    research,
    researchAreas,
    programs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.notice.count(),
    prisma.alumni.count(),
    prisma.user.count({ where: { role: "TEACHER" } }),
    prisma.event.count(),
    prisma.achievement.count(),
    prisma.news.count(),
    prisma.gallery.count(),
    prisma.research.count(),
    prisma.researchArea.count(),
    prisma.program.count(),
  ]);

  return {
    users,
    courses,
    notices,
    alumni,
    teachers,
    events,
    achievements,
    news,
    gallery,
    research,
    researchAreas,
    programs,
  };
}

async function getRecentActivity() {
  const [notices, events, news, research, gallery] = await Promise.all([
    prisma.notice.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, title: true, createdAt: true, pinned: true, category: true },
    }),
    prisma.event.findMany({
      orderBy: { date: "desc" },
      take: 3,
      select: { id: true, title: true, date: true },
    }),
    prisma.news.findMany({
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: { id: true, title: true, publishedAt: true, pinned: true },
    }),
    prisma.research.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, title: true, createdAt: true, featured: true },
    }),
    prisma.gallery.findMany({
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, title: true, createdAt: true, imageUrl: true },
    }),
  ]);
  return { notices, events, news, research, gallery };
}

async function getHealthIssues() {
  const [teachersWithoutPhoto, coursesWithoutSyllabus, draftPrograms, unpublishedAreas] =
    await Promise.all([
      prisma.user.findMany({
        where: { role: "TEACHER", image: null, teacherProfile: { imageUrl: null } },
        select: { id: true, name: true, email: true },
        take: 5,
      }),
      prisma.course.count({ where: { OR: [{ syllabusUrl: null }, { syllabusUrl: "" }] } }),
      prisma.program.count({ where: { published: false } }),
      prisma.researchArea.count({ where: { published: false } }),
    ]);
  return { teachersWithoutPhoto, coursesWithoutSyllabus, draftPrograms, unpublishedAreas };
}

export default async function AdminDashboard() {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [stats, activity, health] = await Promise.all([
    getAdminStats(),
    getRecentActivity(),
    getHealthIssues(),
  ]);

  const cards: Array<{
    label: string;
    val: number;
    icon: typeof Users;
    color: string;
    border: string;
    href?: string;
  }> = [
    { label: "Total Users", val: stats.users, icon: Users, color: "text-sst-teal", border: "border-sst-teal/30", href: "/admin/users" },
    { label: "Faculty", val: stats.teachers, icon: Briefcase, color: "text-purple-400", border: "border-purple-400/30", href: "/admin/faculty" },
    { label: "Courses", val: stats.courses, icon: BookText, color: "text-blue-500", border: "border-blue-500/30", href: "/admin/academics" },
    { label: "Programs", val: stats.programs, icon: ListChecks, color: "text-emerald-400", border: "border-emerald-400/30", href: "/admin/programs" },
    { label: "Notices", val: stats.notices, icon: Bell, color: "text-sst-gold", border: "border-sst-gold/30", href: "/admin/notices" },
    { label: "Events", val: stats.events, icon: Calendar, color: "text-pink-400", border: "border-pink-400/30", href: "/admin/events" },
    { label: "News", val: stats.news, icon: Newspaper, color: "text-cyan-400", border: "border-cyan-400/30", href: "/admin/news" },
    { label: "Achievements", val: stats.achievements, icon: Award, color: "text-amber-400", border: "border-amber-400/30", href: "/admin/achievements" },
    { label: "Research Papers", val: stats.research, icon: FlaskConical, color: "text-sst-teal", border: "border-sst-teal/30", href: "/admin/research" },
    { label: "Research Areas", val: stats.researchAreas, icon: Atom, color: "text-purple-400", border: "border-purple-400/30", href: "/admin/research-areas" },
    { label: "Gallery", val: stats.gallery, icon: ImageIcon, color: "text-rose-400", border: "border-rose-400/30", href: "/admin/gallery" },
    { label: "Alumni", val: stats.alumni, icon: Users2, color: "text-green-500", border: "border-green-500/30", href: "/admin/alumni" },
  ];

  const tools = [
    { name: "Faculty Roster", icon: Briefcase, href: "/admin/faculty", desc: "Edit lecturer profiles & photos" },
    { name: "Notice Board", icon: Megaphone, href: "/admin/notices", desc: "Publish pinned announcements" },
    { name: "Event Calendar", icon: Calendar, href: "/admin/events", desc: "Workshops, contests, seminars" },
    { name: "Student Records", icon: GraduationCap, href: "/admin/students", desc: "Batches, CRs & CGPA" },
    { name: "Academic Syllabi", icon: BookText, href: "/admin/academics", desc: "Course catalog & syllabus URLs" },
    { name: "Programs Manager", icon: ListChecks, href: "/admin/programs", desc: "UG / PG program copy" },
    { name: "Research Areas", icon: Atom, href: "/admin/research-areas", desc: "6 thematic research buckets" },
    { name: "Department News", icon: Newspaper, href: "/admin/news", desc: "Featured articles & blogs" },
    { name: "Hall of Fame", icon: Award, href: "/admin/achievements", desc: "Hackathons, ICPC wins" },
    { name: "Alumni Network", icon: Users2, href: "/admin/alumni", desc: "Success stories & careers" },
    { name: "Research Showcase", icon: FlaskConical, href: "/admin/research", desc: "Papers, supervisors, links" },
    { name: "Gallery Manager", icon: ImageIcon, href: "/admin/gallery", desc: "Campus life photos" },
  ];

  const healthTotal =
    health.teachersWithoutPhoto.length +
    health.coursesWithoutSyllabus +
    health.draftPrograms +
    health.unpublishedAreas;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Banner */}
      <div className="relative border-b border-[var(--color-surface-border)] bg-[var(--color-surface)] backdrop-blur-sm overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-sst-teal/5 blur-3xl -z-10" />
        <div className="container mx-auto px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-sst-teal/20 rounded-lg border border-sst-teal/30">
                <ShieldAlert className="w-5 h-5 text-sst-teal" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-sst-teal">
                Administration Control
              </span>
            </div>
            <h1 className="text-4xl font-outfit font-bold tracking-tight">
              System Master Panel
            </h1>
            <p className="text-[var(--color-text-muted)] mt-2 max-w-lg">
              Authorized personnel only. Oversee campus operations, manage user
              roles, and update portal configurations from this central hub.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/settings"
              className="px-5 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-surface-border)] hover:bg-[var(--color-surface-strong)] transition-colors text-sm font-medium flex items-center gap-2"
            >
              <Settings className="w-4 h-4" /> Portal Settings
            </Link>
            <Link
              href="/"
              target="_blank"
              className="px-5 py-2.5 rounded-xl bg-sst-teal/15 border border-sst-teal/40 hover:bg-sst-teal/25 transition-colors text-sm font-medium flex items-center gap-2"
            >
              <ArrowUpRight className="w-4 h-4" /> View Live Site
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {/* Core Stats */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-outfit font-bold flex items-center gap-2">
              <Layers className="w-5 h-5 text-sst-teal" /> Portal Snapshot
            </h2>
            <span className="text-xs text-[var(--color-text-muted)]">All counts are live</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {cards.map((stat, i) => (
              <DashboardStat key={i} {...stat} />
            ))}
          </div>
        </div>

        {/* Health Warnings */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-outfit font-bold flex items-center gap-2">
              {healthTotal === 0 ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-sst-gold" />
              )}
              Content Health
            </h2>
            <span className="text-xs text-[var(--color-text-muted)]">
              {healthTotal === 0
                ? "Everything looks great"
                : `${healthTotal} item${healthTotal === 1 ? "" : "s"} need attention`}
            </span>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <HealthBadge
              label="Faculty without photos"
              count={health.teachersWithoutPhoto.length}
              icon={ImageOff}
              href="/admin/faculty"
              tone={health.teachersWithoutPhoto.length > 0 ? "warn" : "ok"}
            />
            <HealthBadge
              label="Courses missing syllabus"
              count={health.coursesWithoutSyllabus}
              icon={BookText}
              href="/admin/academics"
              tone={health.coursesWithoutSyllabus > 0 ? "warn" : "ok"}
            />
            <HealthBadge
              label="Draft programs"
              count={health.draftPrograms}
              icon={ListChecks}
              href="/admin/programs"
              tone={health.draftPrograms > 0 ? "warn" : "ok"}
            />
            <HealthBadge
              label="Unpublished research areas"
              count={health.unpublishedAreas}
              icon={Atom}
              href="/admin/research-areas"
              tone={health.unpublishedAreas > 0 ? "warn" : "ok"}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Main User Manager */}
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-card rounded-3xl p-8">
              <div className="mb-10">
                <h2 className="text-2xl font-outfit font-bold flex items-center gap-2">
                  <Wrench className="w-6 h-6 text-sst-teal" /> User Access Control
                </h2>
                <p className="text-sm text-[var(--color-text-muted)] mt-1">
                Manage global permissions and department hierarchies.
              </p>
              </div>

              <UserRoleManager />
            </div>

            {/* Recent Activity */}
            <div className="glass-card rounded-3xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-outfit font-bold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sst-teal" /> Recent Activity
                </h2>
                <span className="text-xs text-[var(--color-text-muted)]">Last updated across the portal</span>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <RecentItem
                  title="Latest Notices"
                  icon={Bell}
                  href="/admin/notices"
                  empty="No notices yet"
                  items={activity.notices.map((n) => ({
                    id: n.id,
                    label: n.title,
                    sub: `${n.category} · ${new Date(n.createdAt).toLocaleDateString()}`,
                    badge: n.pinned ? "PINNED" : null,
                  }))}
                />
                <RecentItem
                  title="Upcoming Events"
                  icon={Calendar}
                  href="/admin/events"
                  empty="No events scheduled"
                  items={activity.events.map((e) => ({
                    id: e.id,
                    label: e.title,
                    sub: new Date(e.date).toLocaleDateString(),
                  }))}
                />
                <RecentItem
                  title="Latest News"
                  icon={Newspaper}
                  href="/admin/news"
                  empty="No news published"
                  items={activity.news.map((n) => ({
                    id: n.id,
                    label: n.title,
                    sub: new Date(n.publishedAt).toLocaleDateString(),
                    badge: n.pinned ? "PINNED" : null,
                  }))}
                />
                <RecentItem
                  title="Recent Research"
                  icon={FlaskConical}
                  href="/admin/research"
                  empty="No research publications"
                  items={activity.research.map((r) => ({
                    id: r.id,
                    label: r.title,
                    sub: new Date(r.createdAt).toLocaleDateString(),
                    badge: r.featured ? "FEATURED" : null,
                  }))}
                />
              </div>
            </div>
          </div>

          {/* Sidebar Tools */}
          <div className="space-y-8">
            <QuickAdd />

            <div className="glass-card rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <LayoutDashboard className="w-5 h-5 text-sst-teal" />
                <h2 className="text-xl font-outfit font-bold">
                  Quick Management
                </h2>
              </div>
              <div className="grid gap-2.5">
                {tools.map((tool) => (
                  <Link
                    key={tool.name}
                    href={tool.href}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[var(--color-surface)] hover:bg-[var(--color-surface-strong)] border border-transparent hover:border-[var(--color-surface-border)] transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[var(--color-surface-strong)] text-[var(--color-text-muted)] group-hover:text-sst-teal transition-colors">
                        <tool.icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{tool.name}</div>
                        <div className="text-[11px] text-[var(--color-text-muted)] leading-tight">{tool.desc}</div>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--color-text-muted)]/50 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-sst-teal/10 to-transparent border border-sst-teal/20">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Database className="w-4 h-4 text-sst-teal" /> Portal Status
              </h3>
              <div className="flex items-center gap-3 text-sm text-green-600 dark:text-green-400 mb-4">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>All systems operational</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <Status label="Faculty" v={stats.teachers} />
                <Status label="Events" v={stats.events} />
                <Status label="Achievements" v={stats.achievements} />
                <Status label="Alumni" v={stats.alumni} />
                <Status label="Research" v={stats.research} />
                <Status label="Gallery" v={stats.gallery} />
              </div>
              <p className="text-xs text-[var(--color-text-muted)] leading-relaxed mt-4 pt-4 border-t border-sst-teal/10">
                Connected to <span className="text-[var(--color-text-strong)] font-semibold">Neon PostgreSQL</span> via Prisma. Updates are real-time.
              </p>
              <div className="mt-4 pt-4 border-t border-sst-teal/10 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                <Clock className="w-3 h-3" />
                Last refreshed {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Status({ label, v }: { label: string; v: number }) {
  return (
    <div className="bg-[var(--color-surface-strong)] rounded-lg p-2 border border-[var(--color-surface-border)]">
      <div className="text-foreground font-bold">{v}</div>
      <div className="text-[var(--color-text-muted)]">{label}</div>
    </div>
  );
}
