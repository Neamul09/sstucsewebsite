import Link from "next/link";
import {
  BookOpen,
  Sparkles,
  Target,
  History as HistoryIcon,
  ArrowRight,
  ChevronRight,
  Award,
  GraduationCap,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function loadSettings() {
  try {
    return await prisma.systemSettings.findUnique({ where: { id: "global" } });
  } catch {
    return null;
  }
}

export default async function AboutPage() {
  const s = await loadSettings();

  const aboutIntro =
    s?.aboutIntro ||
    "The Department of Computer Science & Engineering at Sunamganj Science and Technology University is committed to producing technically sound, ethically grounded engineers who can contribute to the digital transformation of Bangladesh and beyond.";
  const vision =
    s?.visionText ||
    "To be a nationally recognized center of excellence in computing education and research, producing innovators and leaders for the knowledge economy.";
  const mission =
    s?.missionText ||
    "Deliver a modern, industry-aligned curriculum;\nFoster ethical leadership and lifelong learning;\nAdvance impactful research in core and emerging areas of computing;\nBuild strong partnerships with industry, academia, and government;\nContribute to the digital transformation of the Sylhet region and Bangladesh.";
  const history =
    s?.historyText ||
    "Established as part of SSTU's charter to expand science and technology higher education in the Sylhet division, the Department of CSE has grown from a modest intake to a vibrant community of students, faculty, and researchers. Today it offers both undergraduate and postgraduate programs, supports active research groups, and partners with industry to keep its curriculum aligned with global standards.";
  const headName = s?.headName || "Dr. M. A. Hashem";
  const headDesignation =
    s?.headDesignation || "Head of Department, Computer Science & Engineering";
  const headMessage =
    s?.headMessage ||
    "Welcome to the Department of Computer Science & Engineering at SSTU. Our department is a community of curious learners, dedicated teachers, and active researchers. We invite you to explore our programs, connect with our faculty, and join us in shaping the future of computing.";
  const headImage = s?.headImageUrl;

  const missionLines = mission.split("\n").filter((l) => l.trim());

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-8">
        <Link href="/" className="hover:text-sst-teal">
          Home
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-white/80">About</span>
      </nav>

      {/* Hero */}
      <section className="mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-teal/10 border border-sst-teal/20 text-xs font-medium text-sst-teal mb-5">
          <BookOpen className="w-3.5 h-3.5" />
          About the Department
        </div>
        <h1 className="font-outfit text-4xl md:text-5xl font-bold tracking-tight text-gradient">
          Department of Computer Science &amp; Engineering
        </h1>
        <p className="mt-5 text-base md:text-lg text-white/70 leading-relaxed max-w-3xl">
          {aboutIntro}
        </p>
      </section>

      {/* Vision & Mission */}
      <section id="vision" className="grid gap-6 md:grid-cols-2 mb-16">
        <div className="glass-card p-7 md:p-8 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-sst-teal/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-teal/10 text-xs font-medium text-sst-teal mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Our Vision
            </div>
            <h2 className="font-outfit text-2xl font-semibold mb-3">Where we&apos;re headed</h2>
            <p className="text-white/70 leading-relaxed">{vision}</p>
          </div>
        </div>

        <div className="glass-card p-7 md:p-8 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-sst-blue/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-blue/10 text-xs font-medium text-sst-blue mb-4">
              <Target className="w-3.5 h-3.5" />
              Our Mission
            </div>
            <h2 className="font-outfit text-2xl font-semibold mb-3">What we do every day</h2>
            <ul className="space-y-2">
              {missionLines.map((line, i) => (
                <li key={i} className="flex items-start gap-3 text-white/75">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-sst-teal shrink-0" />
                  <span className="leading-relaxed">{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Chairman's message */}
      <section id="chairman" className="mb-16">
        <div className="glass-card p-7 md:p-10 relative overflow-hidden">
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-sst-teal/5 rounded-full blur-3xl pointer-events-none" />
          <div className="grid gap-8 md:grid-cols-[auto_1fr] items-start relative">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-gradient-to-br from-sst-teal/30 to-sst-blue/30 border border-white/10 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-sst-teal/20 overflow-hidden">
              {headImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={headImage} alt={headName} className="w-full h-full object-cover" />
              ) : (
                headName
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-teal/10 text-xs font-medium text-sst-teal mb-3">
                <Award className="w-3.5 h-3.5" />
                Chairman&apos;s Message
              </div>
              <h3 className="font-outfit text-2xl md:text-3xl font-semibold">{headName}</h3>
              <p className="text-sm text-white/60 mt-1">{headDesignation}</p>
              <p className="mt-5 text-white/75 leading-relaxed">{headMessage}</p>
            </div>
          </div>
        </div>
      </section>

      {/* History */}
      <section id="history" className="mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-blue/10 border border-sst-blue/20 text-xs font-medium text-sst-blue mb-5">
          <HistoryIcon className="w-3.5 h-3.5" />
          Our History
        </div>
        <h2 className="font-outfit text-3xl md:text-4xl font-semibold mb-5">
          How we got here
        </h2>
        <div className="prose prose-invert max-w-none">
          {history.split("\n\n").map((para, i) => (
            <p key={i} className="text-white/75 leading-relaxed mb-4">
              {para}
            </p>
          ))}
        </div>
      </section>

      {/* Quick links */}
      <section className="grid gap-4 md:grid-cols-3">
        <QuickLink
          href="/programs"
          icon={GraduationCap}
          title="Explore Programs"
          desc="Undergraduate & postgraduate degrees"
        />
        <QuickLink
          href="/faculty"
          icon={Award}
          title="Meet our Faculty"
          desc="Researchers, teachers, mentors"
        />
        <QuickLink
          href="/research/areas"
          icon={Sparkles}
          title="Research Areas"
          desc="From AI to networking & beyond"
        />
      </section>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  title,
  desc,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group glass-card p-6 flex items-center gap-4 hover:border-sst-teal/40 transition-all"
    >
      <div className="w-12 h-12 rounded-xl bg-sst-teal/10 border border-sst-teal/20 flex items-center justify-center text-sst-teal group-hover:bg-sst-teal/20 transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-white">{title}</h3>
        <p className="text-xs text-white/60 mt-0.5">{desc}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-sst-teal group-hover:translate-x-1 transition-all" />
    </Link>
  );
}