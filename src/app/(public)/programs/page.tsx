import Link from "next/link";
import {
  GraduationCap,
  Clock,
  BookOpen,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function loadPrograms() {
  try {
    return await prisma.program.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    });
  } catch {
    return [];
  }
}

export default async function ProgramsPage() {
  const programs = await loadPrograms();
  const ug = programs.filter((p) => p.level === "Undergraduate");
  const pg = programs.filter((p) => p.level === "Postgraduate");

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-8">
        <Link href="/" className="hover:text-sst-teal">
          Home
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-white/80">Programs</span>
      </nav>

      <section className="mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-teal/10 border border-sst-teal/20 text-xs font-medium text-sst-teal mb-5">
          <GraduationCap className="w-3.5 h-3.5" />
          Academic Programs
        </div>
        <h1 className="font-outfit text-4xl md:text-5xl font-bold tracking-tight text-gradient">
          Programs We Offer
        </h1>
        <p className="mt-5 text-base md:text-lg text-white/70 leading-relaxed max-w-3xl">
          The Department of CSE offers a rigorous undergraduate degree and a
          research-oriented postgraduate degree. Our curriculum is reviewed
          regularly to stay aligned with industry needs and global standards.
        </p>
      </section>

      {/* UG */}
      <ProgramSection
        title="Undergraduate"
        accent="from-sst-teal/30 to-sst-blue/30"
        programs={ug}
        emptyMsg="No undergraduate program published yet."
      />

      {/* PG */}
      <ProgramSection
        title="Postgraduate"
        accent="from-sst-blue/30 to-sst-purple/30"
        programs={pg}
        emptyMsg="No postgraduate program published yet."
      />

      {/* CTA */}
      <section className="mt-20 glass-card p-10 text-center">
        <h2 className="font-outfit text-2xl md:text-3xl font-semibold mb-3">
          Interested in joining us?
        </h2>
        <p className="text-white/70 max-w-xl mx-auto mb-6">
          Talk to current students, attend an open day, or reach out to our
          admission cell for the next intake.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sst-teal text-black font-semibold hover:bg-sst-teal/90 transition-all glow-teal"
        >
          Contact the Department <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}

function ProgramSection({
  title,
  accent,
  programs,
  emptyMsg,
}: {
  title: string;
  accent: string;
  programs: {
    id: string;
    name: string;
    shortName: string;
    duration: string;
    credits: number | null;
    description: string;
    highlights: string | null;
    imageUrl: string | null;
  }[];
  emptyMsg: string;
}) {
  return (
    <section className="mb-16">
      <h2 className="font-outfit text-2xl md:text-3xl font-semibold mb-6 flex items-center gap-3">
        <span
          className={`w-2 h-8 rounded-full bg-gradient-to-b ${accent}`}
          aria-hidden
        />
        {title} Programs
      </h2>

      {programs.length === 0 ? (
        <div className="glass-card p-10 text-center border-dashed border-2">
          <BookOpen className="w-10 h-10 mx-auto text-white/30 mb-3" />
          <p className="text-white/60">{emptyMsg}</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {programs.map((p) => {
            const bullets = (p.highlights || "")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);
            return (
              <article
                key={p.id}
                className="glass-card p-7 md:p-8 relative overflow-hidden group"
              >
                <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl bg-gradient-to-br ${accent} opacity-30 pointer-events-none`} />
                <div className="relative">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-sst-teal font-bold mb-1">
                        {title}
                      </p>
                      <h3 className="font-outfit text-xl md:text-2xl font-semibold leading-tight">
                        {p.shortName}
                      </h3>
                    </div>
                    <div className="text-right text-xs text-white/60 shrink-0 space-y-1">
                      <p className="flex items-center gap-1 justify-end">
                        <Clock className="w-3.5 h-3.5" />
                        {p.duration}
                      </p>
                      {p.credits != null && (
                        <p className="flex items-center gap-1 justify-end">
                          <BookOpen className="w-3.5 h-3.5" />
                          {p.credits} credits
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-white/70 leading-relaxed mb-5">
                    {p.description}
                  </p>

                  {bullets.length > 0 && (
                    <ul className="space-y-2 mb-5">
                      {bullets.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-white/75"
                        >
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sst-teal shrink-0" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}

                  <Link
                    href="/contact"
                    className="text-sm font-semibold text-sst-teal inline-flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    Learn more <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}