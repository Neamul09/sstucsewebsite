import Link from "next/link";
import {
  Microscope,
  ChevronRight,
  Atom,
  Brain,
  ShieldCheck,
  Database,
  Network,
  Wrench,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Map icon name -> component (server-safe, no dynamic require)
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Atom,
  Brain,
  ShieldCheck,
  Database,
  Network,
  Wrench,
  Sparkles,
  Cpu: Atom,
};

async function loadAreas() {
  try {
    return await prisma.researchArea.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
    });
  } catch {
    return [];
  }
}

export default async function ResearchAreasPage() {
  const areas = await loadAreas();

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
      <nav className="flex items-center gap-1.5 text-xs text-white/50 mb-8">
        <Link href="/" className="hover:text-sst-teal">
          Home
        </Link>
        <ChevronRight className="w-3 h-3" />
        <Link href="/research" className="hover:text-sst-teal">
          Research
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-white/80">Areas</span>
      </nav>

      <section className="mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sst-teal/10 border border-sst-teal/20 text-xs font-medium text-sst-teal mb-5">
          <Microscope className="w-3.5 h-3.5" />
          Research Areas
        </div>
        <h1 className="font-outfit text-4xl md:text-5xl font-bold tracking-tight text-gradient">
          Where We Push the Frontier
        </h1>
        <p className="mt-5 text-base md:text-lg text-white/70 leading-relaxed max-w-3xl">
          Our faculty and students investigate a broad spectrum of computing
          research — from theory and algorithms to applied AI, security, and
          systems. Explore the themes that define our department.
        </p>
      </section>

      {areas.length === 0 ? (
        <div className="glass-card p-12 text-center border-dashed border-2">
          <Microscope className="w-12 h-12 mx-auto text-white/30 mb-3" />
          <h3 className="text-xl font-bold">No research areas published yet</h3>
          <p className="text-sm text-white/60 mt-1">
            Once the admin publishes research areas, they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {areas.map((a) => {
            const Icon = ICON_MAP[a.icon] || Atom;
            return (
              <article
                key={a.id}
                className="glass-card p-7 relative overflow-hidden group hover:border-sst-teal/40 transition-all"
              >
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-sst-teal/10 rounded-full blur-3xl group-hover:bg-sst-teal/20 transition-colors pointer-events-none" />
                <div className="relative">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-5 ${a.accentColor || "text-sst-teal"}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-outfit text-xl font-semibold mb-2">
                    {a.name}
                  </h3>
                  <p className="text-sm text-white/65 leading-relaxed">
                    {a.shortDesc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}