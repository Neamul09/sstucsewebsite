import {
  BookOpen,
  Video,
  Link as LinkIcon,
  Download,
  Search,
  PlayCircle,
  FileText,
  ExternalLink,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string; semester?: string; type?: string };

export default async function MaterialsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const semester = sp.semester ?? "";
  const type = sp.type ?? "";

  const courses = await prisma.course.findMany({
    where: semester ? { semester: Number(semester) } : undefined,
    orderBy: [{ semester: "asc" }, { code: "asc" }],
    select: { id: true, code: true, name: true, semester: true },
  });

  const courseIds = courses.map((c) => c.id);

  const materials = await prisma.material.findMany({
    where: {
      courseId: { in: courseIds.length ? courseIds : ["__none__"] },
      ...(type === "VIDEO" || type === "NOTES" || type === "LINK"
        ? { type: type as "VIDEO" | "NOTES" | "LINK" }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { course: { code: { contains: q, mode: "insensitive" } } },
              { course: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: { course: { select: { code: true, name: true, semester: true } } },
    orderBy: { createdAt: "desc" },
  });

  const videos = materials.filter((m) => m.type === "VIDEO");
  const notes = materials.filter((m) => m.type === "NOTES");
  const links = materials.filter((m) => m.type === "LINK");

  const uniqueSemesters = Array.from(
    new Set(courses.map((c) => c.semester)),
  ).sort((a, b) => a - b);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-outfit font-bold text-white mb-4">
          Study Materials & Video Courses
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Access course syllabus, lecture slides, recorded classes, and special
          reference links curated by our faculty.
        </p>
      </div>

      <form className="flex flex-col md:flex-row gap-4 mb-12 max-w-3xl mx-auto">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by course code (e.g., CSE-301) or topic..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-sst-teal transition-colors"
          />
        </div>
        <select
          name="semester"
          defaultValue={semester}
          className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-sst-teal/50 appearance-none min-w-[150px]"
        >
          <option value="">All Semesters</option>
          {uniqueSemesters.map((s) => (
            <option key={s} value={String(s)}>
              {s}
              {ordinal(s)} Semester
            </option>
          ))}
        </select>
        <select
          name="type"
          defaultValue={type}
          className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-sst-teal/50 appearance-none min-w-[150px]"
        >
          <option value="">All Types</option>
          <option value="VIDEO">Video Lectures</option>
          <option value="NOTES">PDF Notes</option>
          <option value="LINK">Web Links</option>
        </select>
        <button
          type="submit"
          className="px-5 py-2.5 bg-sst-teal text-black font-bold rounded-lg hover:bg-sst-teal/90 transition-colors"
        >
          Filter
        </button>
      </form>

      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
          <Video className="w-5 h-5 text-sst-teal" />
          <h2 className="text-2xl font-outfit font-bold">
            Featured Video Lecture Series
          </h2>
        </div>
        {videos.length === 0 ? (
          <EmptyHint label="No video lectures available yet." />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.slice(0, 6).map((v) => (
              <a
                key={v.id}
                href={v.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card rounded-2xl overflow-hidden group hover:-translate-y-1 transition-transform duration-300 block"
              >
                <div className="h-40 bg-white/5 border-b border-white/10 relative flex items-center justify-center">
                  <PlayCircle className="w-12 h-12 text-white/50 group-hover:text-sst-teal transition-colors group-hover:scale-110 duration-300" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-black/50 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold tracking-wider uppercase text-sst-teal border border-sst-teal/20">
                      {v.course.code}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-1 leading-tight group-hover:text-sst-teal transition-colors">
                    {v.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {v.course.name}
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        <div>
          <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <h2 className="text-xl font-outfit font-bold">Lecture Notes & Slides</h2>
          </div>
          {notes.length === 0 ? (
            <EmptyHint label="No notes uploaded yet." />
          ) : (
            <div className="space-y-4">
              {notes.map((n) => (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 glass-card rounded-xl hover:bg-white/[0.12] transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-blue-500/10 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white group-hover:text-blue-400 transition-colors text-sm sm:text-base">
                        {n.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {n.course.code} · {n.course.name}
                      </p>
                    </div>
                  </div>
                  <span className="w-8 h-8 rounded hover:bg-white/10 flex items-center justify-center shrink-0 border border-white/10 group-hover:border-blue-500/30 transition-colors">
                    <Download className="w-4 h-4 text-white/70 group-hover:text-blue-400" />
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
            <LinkIcon className="w-5 h-5 text-sst-gold" />
            <h2 className="text-xl font-outfit font-bold">Important Reference Links</h2>
          </div>
          {links.length === 0 ? (
            <EmptyHint label="No external links added yet." />
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {links.map((l) => (
                <a
                  key={l.id}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-card rounded-xl p-4 hover:border-sst-gold/50 hover:bg-white/[0.12] transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-white group-hover:text-sst-gold text-sm mb-1">
                      {l.title}
                    </h4>
                    <ExternalLink className="w-4 h-4 text-white/50 shrink-0 group-hover:text-sst-gold" />
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {l.course.code} · {l.course.name}
                  </p>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyHint({ label }: { label: string }) {
  return (
    <div className="glass-card rounded-2xl p-8 text-center border-dashed border border-white/10">
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
