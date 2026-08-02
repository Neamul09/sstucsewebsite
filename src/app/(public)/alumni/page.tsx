import Link from "next/link";
import { Briefcase, Building2, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Alumni Network",
  description:
    "Meet the graduates of SSTU CSE — leaders shaping the global tech industry.",
};

export default async function AlumniPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; batch?: string }>;
}) {
  const { q = "", batch = "" } = await searchParams;

  const alumni = await prisma.alumni.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { company: { contains: q, mode: "insensitive" } },
                { designation: { contains: q, mode: "insensitive" } },
              ],
            }
          : {},
        batch ? { batch: { contains: batch, mode: "insensitive" } } : {},
      ],
    },
    orderBy: [{ batch: "desc" }, { name: "asc" }],
  });

  // Distinct batches for the filter dropdown.
  const batches = Array.from(
    new Set(alumni.map((a) => a.batch).filter(Boolean) as string[]),
  ).sort();

  return (
    <div className="container mx-auto px-4 py-16 relative">
      {/* Glow Effect */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-sst-teal/5 rounded-full blur-[150px] -z-10 pointer-events-none" />

      <div className="mb-20 text-center">
        <h1 className="text-5xl md:text-6xl font-outfit font-black mb-6">
          Our <span className="text-gradient">Alumni</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
          Our graduates are shaping the global tech industry, leading innovations at top companies worldwide.
        </p>
      </div>

      {/* Spotlight: most recent alumni */}
      {alumni.length >= 2 && (
        <div className="mb-16">
          <h2 className="text-2xl font-outfit font-bold mb-8 border-l-4 border-sst-teal pl-4">
            Alumni Spotlight
          </h2>
          <div className="grid lg:grid-cols-2 gap-8">
            {alumni.slice(0, 2).map((a, idx) => (
              <div
                key={a.id}
                className="glass-card rounded-2xl p-8 flex flex-col md:flex-row gap-6 relative overflow-hidden group"
              >
                <div
                  className={`absolute top-0 right-0 w-32 h-32 rounded-bl-[100px] -z-10 transition-colors ${
                    idx === 0
                      ? "bg-sst-teal/5 group-hover:bg-sst-teal/10"
                      : "bg-blue-500/5 group-hover:bg-blue-500/10"
                  }`}
                />
                <div className="w-24 h-24 rounded-full bg-white/10 shrink-0 border border-white/20 flex items-center justify-center text-4xl font-bold text-muted-foreground">
                  {a.name?.[0] ?? "?"}
                </div>
                <div>
                  <h3 className="text-xl font-bold font-outfit mb-1">
                    {a.name}
                  </h3>
                  <p
                    className={`font-medium text-sm mb-3 ${
                      idx === 0 ? "text-sst-teal" : "text-blue-400"
                    }`}
                  >
                    {a.batch ? `Batch ${a.batch}` : "Alumnus"}
                    {a.designation && ` · ${a.designation}`}
                    {a.company && ` at ${a.company}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Directory */}
      <div>
        <h2 className="text-2xl font-outfit font-bold mb-8 border-l-4 border-l-sst-gold pl-4">
          Alumni Directory
        </h2>

        {/* Filter — query string based; navigates without JS. */}
        <form
          className="flex flex-col md:flex-row gap-4 mb-8"
          method="get"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              name="q"
              defaultValue={q}
              type="text"
              placeholder="Search alumni by name or company..."
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-sst-teal"
            />
          </div>
          <select
            name="batch"
            defaultValue={batch}
            className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg focus:outline-none min-w-[160px]"
          >
            <option value="">All Batches</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                Batch {b}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-sst-teal text-black font-semibold hover:bg-sst-teal/90 transition-colors"
          >
            Search
          </button>
        </form>

        {alumni.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center text-muted-foreground">
            No alumni match your filters. Try clearing them.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alumni.map((a) => (
              <Link
                key={a.id}
                href={`/alumni/${a.id}`}
                className="glass-card rounded-xl p-6 group hover:border-white/30 transition-all flex items-center gap-4"
              >
                <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center font-bold text-xl text-white/50 border border-white/10 group-hover:border-sst-teal/50 group-hover:text-sst-teal transition-colors shrink-0">
                  {a.name?.[0] ?? "?"}
                </div>
                <div className="overflow-hidden min-w-0">
                  <h4 className="font-bold truncate">{a.name}</h4>
                  {a.designation && (
                    <div className="flex items-center gap-1.5 text-xs text-sst-teal mt-1 truncate">
                      <Briefcase className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {a.designation}
                        {a.company ? ` @ ${a.company}` : ""}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                    <Building2 className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {a.batch ? `Batch ${a.batch}` : "Alumnus"}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
