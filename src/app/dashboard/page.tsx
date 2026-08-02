import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  GraduationCap,
  LayoutDashboard,
  Shield,
  Users,
  BookOpen,
  FileText,
} from "lucide-react";
import type { Event, Notice } from "@prisma/client";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type DashboardStat = {
  label: string;
  value: string | number;
  Icon: React.ComponentType<{ className?: string }>;
};

const ROLE_LABELS = {
  STUDENT: "Student",
  TEACHER: "Faculty",
  CR: "Class Representative",
  ADMIN: "Administrator",
} as const;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const { name, email, role, id: userId } = session.user;
  const greeting = name?.split(" ")[0] ?? "there";

  // Pull a few role-relevant numbers / rows in parallel.
  const [
    noticeCount,
    eventCount,
    upcomingEvents,
    pinnedNotices,
    courseCount,
    facultyCount,
  ] = await Promise.all([
    prisma.notice.count(),
    prisma.event.count(),
    prisma.event.findMany({
      where: { date: { gte: new Date() } },
      orderBy: { date: "asc" },
      take: 3,
    }),
    prisma.notice.findMany({
      where: { pinned: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.course.count(),
    prisma.user.count({ where: { role: "TEACHER" } }),
  ]);

  // Pull this user's student profile (if any) for the ID badge in the header.
  const studentProfile = role === "STUDENT" || role === "CR"
    ? await prisma.studentProfile.findUnique({ where: { userId } })
    : null;
  const displayedStudentId = studentProfile?.studentId ?? null;

  const stats: DashboardStat[] =
    role === "ADMIN"
      ? [
          { label: "Users", value: await prisma.user.count(), Icon: Users },
          { label: "Active Notices", value: noticeCount, Icon: FileText },
          { label: "Events Scheduled", value: eventCount, Icon: Calendar },
          { label: "Courses", value: courseCount, Icon: BookOpen },
        ]
      : role === "TEACHER"
        ? [
            { label: "Notices", value: noticeCount, Icon: LayoutDashboard },
            { label: "Upcoming Events", value: upcomingEvents.length, Icon: Calendar },
            { label: "Faculty", value: facultyCount, Icon: GraduationCap },
            { label: "Courses", value: courseCount, Icon: BookOpen },
          ]
        : [
            { label: "Notices", value: noticeCount, Icon: LayoutDashboard },
            { label: "Upcoming Events", value: upcomingEvents.length, Icon: Calendar },
            { label: "Faculty", value: facultyCount, Icon: GraduationCap },
            {
              label: "Student ID",
              value: displayedStudentId ?? "—",
              Icon: Shield,
            },
          ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-white/5 backdrop-blur-md bg-black/20">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to portal
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden md:block text-right">
              <div className="text-sm font-semibold">{name}</div>
              <div className="text-xs text-muted-foreground">{email}</div>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm font-medium transition-colors"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10 space-y-10">
        <section>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="px-3 py-1 rounded-full bg-sst-teal/15 text-sst-teal text-xs font-semibold uppercase tracking-wider">
              {ROLE_LABELS[role]}
            </span>
            {displayedStudentId && (
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-muted-foreground">
                ID: {displayedStudentId}
              </span>
            )}
          </div>
          <h1 className="text-4xl font-outfit font-bold">
            Welcome back, <span className="text-gradient">{greeting}</span>.
          </h1>
          <p className="text-muted-foreground mt-2">
            Here&apos;s what&apos;s happening in the department today.
          </p>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, Icon }) => (
            <div
              key={label}
              className="glass-card rounded-2xl p-5 border border-white/10"
            >
              <Icon className="w-5 h-5 text-sst-teal mb-3" />
              <div className="text-2xl font-outfit font-bold">{value}</div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">
                {label}
              </div>
            </div>
          ))}
        </section>

        <section className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-outfit font-bold">
                Upcoming Events
              </h2>
              <Link
                href="/events"
                className="text-xs text-sst-teal hover:underline"
              >
                View all
              </Link>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No upcoming events scheduled.
              </p>
            ) : (
              <ul className="space-y-3">
                {upcomingEvents.map((event: Event) => (
                  <li
                    key={event.id}
                    className="flex items-start gap-4 p-3 rounded-xl bg-white/5 border border-white/5"
                  >
                    <div className="w-12 h-12 rounded-xl bg-sst-teal/15 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-sst-teal" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">
                        {event.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(event.date)}
                        {event.location ? ` · ${event.location}` : ""}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-outfit font-bold mb-5">
              Pinned Notices
            </h2>
            {pinnedNotices.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing pinned right now.
              </p>
            ) : (
              <ul className="space-y-3">
                {pinnedNotices.map((notice: Notice) => (
                  <li key={notice.id} className="space-y-1">
                    <div className="text-sm font-semibold leading-snug">
                      {notice.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(notice.createdAt)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {role === "ADMIN" && (
          <section className="glass-elevated rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-outfit font-bold mb-2">
              Admin Quick Actions
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Jump straight into the master control panel.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sst-teal text-black font-semibold hover:bg-sst-teal/90 transition-colors"
            >
              Open Admin Panel
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}